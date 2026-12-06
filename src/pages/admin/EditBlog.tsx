// src/pages/admin/EditBlog.tsx
import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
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

interface MeResponse {
    user: {
        username: string;
        isAdmin: boolean;
    };
}

// ПРЕМАХНАТО: Твърдо кодираният мап е премахнат
// const usernameToAuthorMap: Record<string, string> = {
//   admin1: "Petar Petrov",
//   admin2: "Ivan Ivanov",
// };

const categories = [
    "Корпоративни събития",
    "Тиймбилдинг",
    "Сватби",
    "Декорация",
    "Технологии",
    "Устойчивост",
];

const EditBlog: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [form, setForm] = useState<BlogPayload>({
        title: "",
        content: "",
        author: "",
        category: categories[0],
        image: "",
        readTime: "",
        date: "",
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    // ⭐ НОВО СЪСТОЯНИЕ: За съхранение на динамично заредения мап
    const [usernameToAuthorMap, setUsernameToAuthorMap] = useState<Record<string, string>>({});

    const quillRef = useRef<ReactQuill | null>(null);
    const emojiPickerRef = useRef<HTMLDivElement>(null);
    const emojiButtonRef = useRef<HTMLButtonElement>(null);

    const handleChange = (key: keyof BlogPayload, value: string) => {
        setForm((prev) => {
            const updated = { ...prev, [key]: value };
            if (key === "content") {
                updated.readTime = calculateReadTime(value);
            }
            return updated;
        });
    };

    const calculateReadTime = (content: string) => {
        if (!content) return "1 мин четене";
        const plainText = content.replace(/<[^>]+>/g, " ");
        const wordCount = plainText.trim().split(/\s+/).length;
        const wordsPerMinute = 200;
        const minutes = Math.ceil(wordCount / wordsPerMinute);
        return `${minutes} мин четене`;
    };

    useEffect(() => {
        if (!id) {
            navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/blogs");
            return;
        }

        const initialFetch = async () => {
            setLoading(true);
            let blogData: BlogPayload = { title: "" };
            let authorMapData: Record<string, string> = {};

            try {
                // 1. Взимаме мапа с автори
                const mapRes = await api.get<Record<string, string>>("/dashboard/authors");
                authorMapData = mapRes.data;
                setUsernameToAuthorMap(authorMapData); // Обновяваме state

                // 2. Взимаме текущия блог
                const blogRes = await api.get<BlogPayload>(`/posts/${id}`);
                blogData = blogRes.data;

                // 3. Взимаме текущия потребител
                const meRes = await api.get<MeResponse>("/auth/me");
                const currentUsername = meRes.data.user.username;
                
                // ⭐ АВТОР: Задаваме автора, като използваме:
                // a) автора от заредения блог (ако го има)
                // б) пълното име от мапа (ако потребителят е автор в мапа)
                // в) или оставяме празно, ако няма съвпадение.

                const blogAuthor = blogData.author;
                const loggedInAuthor = authorMapData[currentUsername];
                
                // Запазваме автора от блога, освен ако логнатият автор е различен и трябва да го презапишем.
                let finalAuthor = blogAuthor || loggedInAuthor || "";


                setForm({
                    title: blogData.title || "",
                    content: blogData.content || "",
                    excerpt: blogData.excerpt || blogData.content?.slice(0, 150) || "",
                    author: finalAuthor,
                    category: blogData.category || categories[0],
                    image: blogData.image || "",
                    readTime: blogData.readTime || calculateReadTime(blogData.content || ""),
                    date: blogData.date || "",
                });
            } catch (err: any) {
                console.error("Initial fetch failed:", err);
                setError("Неуспешно зареждане на данните (блог, автор или мап).");
            } finally {
                setLoading(false);
            }
        };

        initialFetch();
    }, [id, navigate]); // Зависимостите са [id, navigate]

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
        } catch (err: any) {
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

        const excerpt = form.content
            ? form.content.replace(/<[^>]+>/g, " ").slice(0, 150)
            : "";

        setSaving(true);
        try {
            await api.put(`/posts/${id}`, {
                ...form,
                excerpt,
                readTime: form.readTime || calculateReadTime(form.content || ""),
            });
            navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/blogs");
        } catch (err: any) {
            console.error("PUT /posts/:id failed:", err);
            setError(err?.response?.data?.message || "Неуспешно обновяване на блога");
        } finally {
            setSaving(false);
        }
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

    const addEmoji = (emoji: any) => {
        const quill = quillRef.current?.getEditor();
        if (!quill) return;
        const range = quill.getSelection();
        const cursorPosition = range ? range.index : quill.getLength();
        quill.insertText(cursorPosition, emoji.native);
        quill.setSelection(cursorPosition + emoji.native.length);
        setShowEmojiPicker(false);
    };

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

    if (loading)
        return <div className="p-8">Зареждане на блога...</div>;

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

                {/* ПРОМЯНА: Заглавието е по-малко на мобилен */}
                <h1 className="text-2xl md:text-3xl font-bold mb-6">Редактирай блог</h1>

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
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Качи изображение *</label>
                        {/* ПРОМЯНА: Добавено w-full text-sm за правилно изобразяване на мобилен */}
                        <input type="file" onChange={handleFileUpload} accept="image/*" className="w-full text-sm" />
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
                            value={form.readTime}
                            readOnly
                        />
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={saving || uploading}
                            className="w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700"
                        >
                            {saving ? "Запазване..." : "Запази промените"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditBlog;