import React, { useState, FormEvent, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../axiosConfig'; // Провери пътя
import { Check, X, ArrowLeft, Loader, Edit } from 'lucide-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import Picker from '@emoji-mart/react';
import data from '@emoji-mart/data';

// ===== Типове =====
interface IBackendEvent {
    _id: string;
    title: string;
    slug: string;
    long: string;
    priceCents?: number | null;
    category: string;
    date: string;
    time: string;
    venue: string;
    googleMapsLink?: string; // 🔥 ДОБАВЕНО
    isActive: boolean; // ⭐ Сменено от isPublic на isActive
    seats: number | null; // null означава неограничени
    organizer?: string | null;
    image?: string | null;
}

interface IFormData {
    _id?: string;
    title: string;
    slug: string;
    long: string;
    price: number | null;
    category: string;
    date: string;
    time: string;
    venue: string;
    googleMapsLink: string; // 🔥 ДОБАВЕНО
    isActive: boolean; // ⭐ Сменено от isPublic на isActive
    seats: number | null;
    organizer: string;
    image?: string;
}

interface IApiError {
    response?: { data?: { message?: string } };
    message?: string;
}

// ===== Помощни =====
// ✅ ЕДИНСТВЕНАТА ПРОМЯНА: slugify с транслитерация на кирилица
const slugify = (text: string): string => {
    const cyrillicMap: Record<string, string> = {
        'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ж':'zh','з':'z',
        'и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p',
        'р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'ts','ч':'ch',
        'ш':'sh','щ':'sht','ъ':'a','ь':'','ю':'yu','я':'ya',
        'А':'a','Б':'b','В':'v','Г':'g','Д':'d','Е':'e','Ж':'zh','З':'z',
        'И':'i','Й':'y','К':'k','Л':'l','М':'m','Н':'n','О':'o','П':'p',
        'Р':'r','С':'s','Т':'t','У':'u','Ф':'f','Х':'h','Ц':'ts','Ч':'ch',
        'Ш':'sh','Щ':'sht','Ъ':'a','Ь':'','Ю':'yu','Я':'ya',
    };

    return text
        .split('')
        .map(char => cyrillicMap[char] ?? char)
        .join('')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
};

const decodeHTML = (html: string): string => {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
};

// НОВА ПОМОЩНА ФУНКЦИЯ: Премахва HTML тагове за валидация
const getPlainText = (html: string): string => {
    return html.replace(/<[^>]*>/g, '').replace(/(\r\n|\n|\r|\t)/gm, '').replace(/&nbsp;/g, ' ').trim();
};

// ===== Компонент =====
const EditEvent: React.FC = () => {
    const navigate = useNavigate();
    const { slug: eventSlug } = useParams<{ slug: string }>();
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Emoji и редактор
    const quillRef = useRef<ReactQuill | null>(null);
    const emojiPickerRef = useRef<HTMLDivElement>(null);
    const emojiButtonRef = useRef<HTMLButtonElement>(null);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    const [formData, setFormData] = useState<IFormData>({
        title: '',
        slug: '',
        long: '',
        price: null,
        category: '',
        date: '',
        time: '',
        venue: '',
        googleMapsLink: '', // 🔥 ДОБАВЕНО
        isActive: true, // ⭐ Default
        seats: null,
        organizer: 'Events Z Vision',
        image: '',
    });

    const [loading, setLoading] = useState<boolean>(true);
    const [saving, setSaving] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    // ===== Зареждане на събитието =====
    useEffect(() => {
        const fetchEvent = async () => {
            if (!eventSlug) {
                setError('Грешка: липсва slug на събитието.');
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                const response = await api.get<IBackendEvent>(`/events/${eventSlug}`);
                const eventData = response.data;

                let formattedDate = '';
                if (eventData.date) {
                    const d = new Date(eventData.date);
                    if (!isNaN(d.getTime())) formattedDate = d.toISOString().split('T')[0];
                }

                let formattedTime = '';
                if (eventData.time) {
                    const [hours, minutes] = eventData.time.split(':');
                    formattedTime = `${hours}:${minutes}`;
                }

                // ⭐ КОРЕКЦИЯ: Вече не проверяваме за 10000. Ако е null, си е null.
                // Ако идва undefined от базата, го правим null.
                const normalizedSeats = (eventData.seats === undefined) ? null : eventData.seats;

                setFormData({
                    _id: eventData._id,
                    title: eventData.title ?? '',
                    slug: eventData.slug ?? '',
                    long: eventData.long ? decodeHTML(eventData.long) : '',
                    price:
                        typeof eventData.priceCents === 'number'
                            ? Math.max(0, eventData.priceCents) / 100
                            : null,
                    category: eventData.category ?? '',
                    date: formattedDate,
                    time: formattedTime,
                    venue: eventData.venue ?? '',
                    googleMapsLink: eventData.googleMapsLink ?? '', // 🔥 ДОБАВЕНО
                    isActive: eventData.isActive ?? true, // ⭐ Map isActive
                    seats: normalizedSeats,
                    organizer: 'Events Z Vision',
                    image: eventData.image ?? '',
                });

                setPreviewImage(eventData.image ?? null);
            } catch (err) {
                const apiErr = err as IApiError;
                setError(apiErr.response?.data?.message || apiErr.message || 'Неуспешно зареждане на събитието.');
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [eventSlug]);

    // ===== Авто-генериране на slug =====
    useEffect(() => {
        setFormData(prev => ({ ...prev, slug: slugify(prev.title) }));
    }, [formData.title]);

    // ===== Обработчици =====
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        if (name === 'price') {
            if (value === '') {
                setFormData(prev => ({ ...prev, price: null }));
                return;
            }
            const numValue = parseFloat(value.replace(',', '.'));
            setFormData(prev => ({
                ...prev,
                price: isNaN(numValue) || numValue < 0 ? 0 : numValue,
            }));
            return;
        }

        if (name === 'seats') {
            if (value === '') {
                setFormData(prev => ({ ...prev, seats: null }));
                return;
            }
            const numValue = parseInt(value, 10);
            setFormData(prev => ({
                ...prev,
                seats: isNaN(numValue) || numValue < 0 ? 0 : numValue,
            }));
            return;
        }

        if (type === 'checkbox') {
            setFormData(prev => ({
                ...prev,
                [name]: (e.target as HTMLInputElement).checked,
            }));
            return;
        }

        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) setPreviewImage(URL.createObjectURL(file));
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
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const modules = {
        toolbar: {
            container: [
                [{ header: [1, 2, 3, false] }],
                ['bold', 'italic', 'underline', 'strike'],
                [{ list: 'ordered' }, { list: 'bullet' }],
                [{ indent: '-1' }, { indent: '+1' }],
                [{ align: [] }],
                ['clean'],
            ],
        },
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        // КОРЕКЦИЯ 2: Валидация за празно описание (long)
        const plainTextLong = getPlainText(formData.long);
        if (plainTextLong.length < 5) {
            setError('Пълното описание не може да бъде празно или да съдържа само форматиране.');
            return;
        }

        // 🔥 ПРОМЯНА: ДОБАВЕНА ВАЛИДАЦИЯ ДА НЕ ПУСКА БЕЗ ЛОКАЦИЯ И ЛИНК КЪМ GOOGLE MAPS
        if (!formData.title || !formData.date || !formData.category || !formData.venue || !formData.googleMapsLink) {
            setError('Моля, попълнете всички задължителни полета (Заглавие, Дата, Категория, Място, Линк към Google Maps).');
            return;
        }

        setSaving(true);
        try {
            const data = new FormData();
            const imageFile = fileInputRef.current?.files?.[0] ?? null;

            data.append('title', formData.title);
            data.append('slug', formData.slug);
            data.append('long', formData.long);
            data.append('category', formData.category);
            data.append('date', formData.date);
            data.append('time', formData.time);
            data.append('venue', formData.venue);
            data.append('googleMapsLink', formData.googleMapsLink); // 🔥 ДОБАВЕНО
            data.append('organizer', formData.organizer);
            data.append('isActive', String(formData.isActive)); // ⭐ Send isActive

            // ⭐ КОРЕКЦИЯ: Ако seats е null (неограничени), не пращаме нищо или пращаме празен стринг,
            // а бекендът трябва да знае как да го запише (като null).
            // В случая с FormData, най-сигурно е да пратим 'null' стринг или да не го пращаме,
            // но тъй като бекендът очаква полето, пращаме стойността само ако не е null.
            if (formData.seats !== null) {
                data.append('seats', String(formData.seats));
            } else {
                // Ако искаме да изтрием местата (да станат неограничени), трябва бекендът да го разбере.
                // Вариант 1: Пращаме -1 или специален флаг.
                // Вариант 2 (по-чист): Пращаме празен стринг и бекендът го прави null.
                data.append('seats', ''); 
            }

            const priceCents = Math.round((formData.price || 0) * 100);
            data.append('priceCents', String(priceCents));

            if (imageFile) data.append('image', imageFile);

            await api.put(`/events/${eventSlug}`, data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            setSuccess(`Събитието "${formData.title}" беше успешно обновено!`);
            setTimeout(() => navigate('/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events'), 1500);
        } catch (err) {
            const apiErr = err as IApiError;
            setError(apiErr.response?.data?.message || apiErr.message || 'Неуспешно обновяване на събитието.');
        } finally {
            setSaving(false);
        }
    };

    // ===== Рендер =====
    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto">
            {/* ПРОМЯНА: Хедърът се подрежда в колона на телефон и на ред на десктоп */}
            <div className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center mb-6 gap-4 sm:gap-0">
                <h1 className="text-2xl md:text-3xl font-bold text-[#075994] flex items-center">
                    <Edit className="h-6 w-6 mr-2 text-[#6e67b4]" />
                    Редактиране на Събитие
                </h1>
                <button
                    onClick={() => navigate('/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events')}
                    className="flex items-center text-sm font-medium text-gray-600 hover:text-[#075994] transition-colors"
                >
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Към Всички Събития
                </button>
            </div>

            {loading ? (
                <div className="text-center py-12 text-gray-600 flex items-center justify-center">
                    <Loader className="animate-spin h-6 w-6 mr-3" /> Зареждане на събитието...
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="bg-white p-4 md:p-6 rounded-xl shadow-lg space-y-6">
                    {success && (
                        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 flex items-center rounded-lg">
                            <Check className="h-5 w-5 mr-3" /> {success}
                        </div>
                    )}
                    {error && (
                        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 flex items-center rounded-lg">
                            <X className="h-5 w-5 mr-3" /> {error}
                        </div>
                    )}

                    {/* 1. Заглавие и Slug */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                                Заглавие на събитието
                            </label>
                            <input
                                type="text"
                                name="title"
                                id="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-[#6e67b4] focus:ring-[#6e67b4] p-2"
                                placeholder="Напр. Зимна Корпоративна Гала 2025"
                            />
                        </div>
                        <div>
                            <label htmlFor="slug" className="block text-sm font-medium text-gray-700">
                                Slug (URL адрес)
                            </label>
                            <div className="mt-1 flex rounded-lg shadow-sm">
                                <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                                    /events/
                                </span>
                                <input
                                    type="text"
                                    name="slug"
                                    id="slug"
                                    value={formData.slug}
                                    onChange={handleChange}
                                    disabled
                                    className="flex-1 block w-full rounded-none rounded-r-lg border-gray-300 bg-gray-100 p-2 text-gray-500"
                                    placeholder="автоматично-от-заглавието"
                                />
                            </div>
                        </div>
                    </div>

                    {/* 2. Пълно Описание */}
                    <div>
                        <label htmlFor="long" className="block text-sm font-medium text-gray-700">
                            Пълно Описание <span className='text-red-500'>*</span>
                        </label>
                        <div className="border rounded relative">
                            <ReactQuill
                                ref={quillRef}
                                theme="snow"
                                value={formData.long}
                                onChange={(content: string) =>
                                    setFormData(prev => ({ ...prev, long: content }))
                                }
                                modules={modules}
                                style={{ minHeight: '200px' }}
                            />
                            {/* ПРОМЯНА: Добавен hidden lg:block за скриване на мобилен и таблет */}
                            <button
                                type="button"
                                ref={emojiButtonRef}
                                onClick={() => setShowEmojiPicker(prev => !prev)}
                                className="hidden lg:block absolute top-2 right-2 z-20 px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                            >
                                😊
                            </button>
                            {showEmojiPicker && (
                                <div
                                    ref={emojiPickerRef}
                                    className="absolute top-0 left-full ml-2 z-50"
                                    style={{ minWidth: '300px' }}
                                >
                                    <Picker data={data} onEmojiSelect={addEmoji} />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 3. Дата, Време, Място, Линк към Google Maps */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div>
                            <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                                Дата
                            </label>
                            <input
                                type="date"
                                name="date"
                                id="date"
                                value={formData.date}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-[#6e67b4] focus:ring-[#6e67b4] p-2"
                            />
                        </div>
                        <div>
                            <label htmlFor="time" className="block text-sm font-medium text-gray-700">
                                Час
                            </label>
                            <input
                                type="time"
                                name="time"
                                id="time"
                                value={formData.time}
                                onChange={handleChange}
                                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-[#6e67b4] focus:ring-[#6e67b4] p-2"
                            />
                        </div>
                        <div>
                            <label htmlFor="venue" className="block text-sm font-medium text-gray-700">
                                Място / Локация (задължително)
                            </label>
                            <input
                                type="text"
                                name="venue"
                                id="venue"
                                value={formData.venue}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-[#6e67b4] focus:ring-[#6e67b4] p-2"
                                placeholder="Напр. Интер Експо Център"
                            />
                        </div>
                        {/* 🔥 ДОБАВЕНО ПОЛЕ ЗА ЛИНК КЪМ GOOGLE MAPS (заменя Организатора в този ред) */}
                        <div>
                            <label htmlFor="googleMapsLink" className="block text-sm font-medium text-gray-700">
                                Google Maps Линк (задължително)
                            </label>
                            <input
                                type="url"
                                name="googleMapsLink"
                                id="googleMapsLink"
                                value={formData.googleMapsLink}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-[#6e67b4] focus:ring-[#6e67b4] p-2"
                                placeholder="https://maps.app.goo.gl/..."
                            />
                        </div>
                    </div>

                    {/* 4. Категория, Цена, Места */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                                Категория (задължително)
                            </label>
                            <input
                                type="text"
                                name="category"
                                id="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-[#6e67b4] focus:ring-[#6e67b4] p-2"
                                placeholder="Напр. Корпоративни, Лични, Тиймбилдинг"
                            />
                        </div>

                        <div>
                            <label htmlFor="price" className="block text-sm font-medium text-gray-700">
                                Цена (в ЕВРО)
                            </label>
                            <div className="mt-1 flex items-center">
                                <input
                                    type="number"
                                    step="0.01"
                                    name="price"
                                    id="price"
                                    value={formData.price === null ? '' : formData.price}
                                    onChange={handleChange}
                                    min="0"
                                    className="block w-full rounded-l-lg border-gray-300 shadow-sm focus:border-[#6e67b4] focus:ring-[#6e67b4] p-2 border-r-0"
                                    placeholder="Напр. 35.50 (0 за безплатно)"
                                />
                                <span className="inline-flex items-center px-3 rounded-r-lg border border-l-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm h-[42px]">
                                    €
                                </span>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="seats" className="block text-sm font-medium text-gray-700">
                                Налични Места
                            </label>
                            <input
                                type="number"
                                name="seats"
                                id="seats"
                                value={formData.seats === null ? '' : formData.seats}
                                onChange={handleChange}
                                min="0"
                                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-[#6e67b4] focus:ring-[#6e67b4] p."
                                placeholder="Оставете празно за неограничени"
                            />
                        </div>
                    </div>

                    {/* 5. Изображение, видимост и Организатор */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                        <div>
                            <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700">
                                Основно Изображение
                            </label>
                            <div className="mt-1 flex items-center space-x-2">
                                <input
                                    type="file"
                                    name="image-upload"
                                    id="image-upload"
                                    ref={fileInputRef}
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="block w-full text-sm text-gray-500
                                        file:mr-4 file:py-2 file:px-4
                                        file:rounded-full file:border-0
                                        file:text-sm file:font-semibold
                                        file:bg-[#30e8b0] file:text-[#075994]
                                        hover:file:bg-[#6e67b4] hover:file:text-[#30e8b0]"
                                />
                            </div>
                            {previewImage && (
                                <div className="mt-3">
                                    <img
                                        src={previewImage}
                                        alt="Preview"
                                        className="rounded-lg shadow-md w-48 h-32 object-cover border"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center pt-2">
                                <input
                                    id="isActive"
                                    name="isActive"
                                    type="checkbox"
                                    checked={formData.isActive}
                                    onChange={handleChange}
                                    className="h-4 w-4 text-[#6e67b4] border-gray-300 rounded focus:ring-[#6e67b4]"
                                />
                                <label htmlFor="isActive" className="ml-2 block text-sm font-medium text-gray-700">
                                    Видимо за публиката
                                </label>
                            </div>
                            
                            <div className="flex-1 ml-6">
                                <label htmlFor="organizer" className="block text-sm font-medium text-gray-700">
                                    Организатор
                                </label>
                                <input
                                    type="text"
                                    name="organizer"
                                    id="organizer"
                                    value={formData.organizer}
                                    readOnly
                                    className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-100 shadow-sm p-2 cursor-not-allowed"
                                />
                            </div>
                        </div>
                    </div>

                    {/* 6. Бутон за Обновяване */}
                    <div className="pt-6">
                        <button
                            type="submit"
                            disabled={saving}
                            className={`w-full py-3 rounded-lg text-lg font-bold transition-all flex items-center justify-center shadow-lg
                                ${saving
                                    ? 'bg-gray-400 text-gray-700 cursor-not-allowed'
                                    : 'bg-[#6e67b4] text-[#30e8b0] hover:bg-[#30e8b0] hover:text-[#075994]'}`}
                        >
                            {saving ? (
                                <div className="flex items-center">
                                    <Loader className="animate-spin mr-3 h-5 w-5" />
                                    Обновяване...
                                </div>
                            ) : (
                                <>
                                    <Check className="h-5 w-5 mr-2" />
                                    Обнови събитие
                                </>
                            )}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default EditEvent;