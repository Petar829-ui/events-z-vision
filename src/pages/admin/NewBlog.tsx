import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../axiosConfig";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import "../../textbox.css";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";

interface BlogPayload {
    title: string;
    excerpt?: string;
    content?: string;
    author?: string;
    category?: string;
    image?: string;
    readTime?: string;
    date?: string;
}

// ⭐ АКТУАЛИЗИРАН ИНТЕРФЕЙС: Вече очакваме fullName
interface MeResponse {
    user: {
        username: string;
        isAdmin: boolean;
        fullName?: string; // ⭐ ДОБАВЕНО
    };
}

const categories = [
    "Корпоративни събития",
    "Тиймбилдинг",
    "Сватби",
    "Декорация",
    "Технологии",
    "Устойчивост",
];

const NewBlog: React.FC = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState<BlogPayload>({
        title: "",
        content: "",
        author: "",
        category: "",
        image: "",
        readTime: "",
        date: "",
    });
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    
    // ⭐ ПРЕМАХНАТО: usernameToAuthorMap вече не е нужно
    // const [usernameToAuthorMap, setUsernameToAuthorMap] = useState<Record<string, string>>({});
    const [currentUserUsername, setCurrentUserUsername] = useState<string>(""); 

    const quillRef = useRef<ReactQuill | null>(null);
    const emojiPickerRef = useRef<HTMLDivElement>(null);
    const emojiButtonRef = useRef<HTMLButtonElement>(null);

    const handleChange = (key: keyof BlogPayload, value: string) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const calculateReadTime = (content: string) => {
        if (!content) return "1 мин четене";
        const plainText = content.replace(/<[^>]+>/g, " ");
        const wordCount = plainText.trim().split(/\s+/).length;
        const wordsPerMinute = 200;
        const minutes = Math.ceil(wordCount / wordsPerMinute);
        return `${minutes} мин четене`;
    };

    // ⭐ АКТУАЛИЗИРАН useEffect: Само един fetch към /auth/me
    useEffect(() => {
        const initialFetch = async () => {
            try {
                // ⭐ САМО ЕДНА ЗАЯВКА, която връща fullName от DB
                const meRes = await api.get<MeResponse>("/auth/me");
                const { username, fullName } = meRes.data.user;
                
                // Актуализация на стейтовете
                setCurrentUserUsername(username); 
                
                // ⭐ Попълваме формата с fullName, ако е налично, иначе с username
                const calculatedAuthor = fullName || username;
                
                setForm((prev) => ({
                    ...prev,
                    author: calculatedAuthor, 
                }));

            } catch (err) {
                console.error("Грешка при зареждане на потребителското име:", err);
                // Резервен вариант при провал на /auth/me
                setForm((prev) => ({ ...prev, author: "Unknown" })); 
            }
        };
        
        initialFetch();
    }, []); 

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append("image", file);

        setUploading(true);
        setError("");
        try {
            const res = await api.post<{ imageUrl: string }>(
                "/uploads/blog-image",
                formData,
                { headers: { "Content-Type": "multipart/form-data" } }
            );
            setForm((prev) => ({ ...prev, image: res.data.imageUrl }));
        } catch (err) {
            console.error("Upload error:", err);
            setError("Грешка при качване на изображението");
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!form.title) {
            setError("Заглавието е задължително");
            return;
        }
        if (!form.image) {
            setError("Изображението е задължително");
            return;
        }
        if (!form.category) {
            setError("Моля, изберете категория");
            return;
        }

        const readTime = calculateReadTime(form.content || "");
        const excerpt = form.content
            ? form.content.replace(/<[^>]+>/g, " ").slice(0, 150)
            : "";

        // ГАРАНТИРАНО ИЗЧИСЛЕНИЕ НА АВТОРА: Използваме директно form.author, който е попълнен от useEffect
        const guaranteedAuthor = form.author;
        
        // Коригирана проверка: Трябва да е попълнено ПЪЛНОТО ИМЕ
        if (!guaranteedAuthor || guaranteedAuthor === "Unknown" || guaranteedAuthor.length < 3 || guaranteedAuthor === currentUserUsername) {
             setError("Не успяхме да определим пълното име на автора. Моля, презаредете страницата.");
             return;
        }

        setLoading(true);
        try {
            await api.post("/posts", {
                ...form,
                excerpt,
                readTime,
                date: new Date(),
                author: guaranteedAuthor, // ИЗПРАЩАМЕ ГАРАНТИРАНОТО ПЪЛНО ИМЕ
            });
            navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/blogs");
        } catch (err: any) {
            console.error("Грешка при създаване на блог:", err);
            setError(err?.response?.data?.message || "Грешка при създаване на блога");
        } finally {
            setLoading(false);
        }
    };

    const addEmoji = (emoji: any) => {
        const quill = quillRef.current?.getEditor();
        if (!quill) return;
        const range = quill.getSelection();
        const cursorPosition = range ? range.index : quill.getLength();
        quill.insertText(cursorPosition, emoji.native);
        quill.setSelection(cursorPosition + emoji.native.length);
        setShowEmojiPicker(false);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                emojiPickerRef.current &&
                !emojiPickerRef.current.contains(event.target as Node) &&
                emojiButtonRef.current &&
                !emojiButtonRef.current.contains(event.target as Node)
            ) {
                setShowEmojiPicker(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const modules = {
        toolbar: {
            container: [
                [{ header: [1, 2, 3, false] }],
                ["bold", "italic", "underline", "strike"],
                [{ list: "ordered" }, { list: "bullet" }],
                [{ indent: "-1" }, { indent: "+1" }],
                [{ align: [] }],
                ["clean"],
                ["emoji"],
            ],
        },
    };

    return (
        // ПРОМЯНА: Padding-ът е по-малък на мобилен
        <div className="min-h-screen p-4 md:p-8 bg-gray-50">
            {/* ПРОМЯНА: Padding-ът на кутията е по-малък на мобилен */}
            <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md p-4 md:p-8 relative">
                <button
                    type="button"
                    onClick={() => navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/blogs")}
                    className="mb-6 inline-block bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition-colors"
                >
                    ← Назад
                </button>

                {/* ПРОМЯНА: Заглавието е малко по-малко на мобилен */}
                <h1 className="text-2xl md:text-3xl font-bold mb-6">Създай нов блог</h1>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-700 rounded">{error}</div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Заглавие *</label>
                        <input
                            className="w-full p-3 border rounded"
                            value={form.title}
                            onChange={(e) => handleChange("title", e.target.value)}
                        />
                    </div>

                    {/* Съдържание с emoji бутон */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-1">Съдържание</label>
                        <div className="border rounded relative">
                            <ReactQuill
                                ref={quillRef}
                                theme="snow"
                                value={form.content}
                                onChange={(content: string) => handleChange("content", content)}
                                modules={modules}
                                style={{ minHeight: "200px" }}
                            />
                            {/* ПРОМЯНА: Добавен hidden lg:block за скриване на мобилен и таблет */}
                            <button
                                type="button"
                                ref={emojiButtonRef}
                                onClick={() => setShowEmojiPicker((prev) => !prev)}
                                className="hidden lg:block absolute top-2 right-2 z-20 px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                            >
                                😊
                            </button>
                            {showEmojiPicker && (
                                <div
                                    ref={emojiPickerRef}
                                    className="absolute top-0 left-full ml-2 z-50"
                                    style={{ minWidth: "300px" }}
                                >
                                    <Picker data={data} onEmojiSelect={addEmoji} />
                                </div>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Автор</label>
                        <input
                            className="w-full p-3 border rounded bg-gray-100 cursor-not-allowed pointer-events-none"
                            value={form.author} 
                            readOnly
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Категория</label>
                        <select
                            className="w-full p-3 border rounded"
                            value={form.category}
                            onChange={(e) => handleChange("category", e.target.value)}
                        >
                            <option value="" disabled hidden>
                                Изберете категория
                            </option>
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Качи изображение *</label>
                        {/* Импътът за файл по подразбиране е responsive, но може да излезе от екрана ако е прекалено малък - затова добавяме w-full и text-sm */}
                        <input 
                            type="file" 
                            onChange={handleFileUpload} 
                            accept="image/*" 
                            className="w-full text-sm"
                        />
                        {uploading && <p className="text-sm text-gray-500">Качване...</p>}
                        {form.image && (
                            <img
                                src={form.image}
                                alt="preview"
                                className="mt-2 max-h-40 object-cover"
                            />
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Време за четене</label>
                        <input
                            className="w-full p-3 border rounded bg-gray-100 cursor-not-allowed"
                            value={calculateReadTime(form.content || "")}
                            readOnly
                        />
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading || uploading}
                            className="w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700"
                        >
                            {loading ? "Създаване..." : "Създай блог"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NewBlog;