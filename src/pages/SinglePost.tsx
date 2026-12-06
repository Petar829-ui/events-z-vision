import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Calendar, User, Tag, ArrowLeft, Clock } from "lucide-react";
// ⭐ КОРЕКЦИЯ: Добавяме импорт на 'api' инстанцията за Axios
import api from "../axiosConfig"; 

interface BlogPost {
  _id: string;
  numericId?: number;
  title: string;
  slug: string; // <-- ДОБАВЕНО
  content: string;
  excerpt?: string;
  author: string;
  category: string;
  image: string;
  readTime: string;
  date: string;
}

const SinglePost: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const postData = post || { readTime: "5 мин. четене", author: "Неизвестен" } as BlogPost; 

  const formatDate = (isoDate: string) =>
    new Date(isoDate).toLocaleDateString("bg-BG", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  useEffect(() => {
    if (!id) return;

    const fetchPost = async () => {
      setLoading(true);
      try {
        // ⭐ КОРЕКЦИЯ: Заменяме fetch с api.get. Axios автоматично връща 4xx/5xx като грешка.
        // Пътят вече е само относителен: `/posts/${id}`
        // (Този 'id' вече е 'slug'-ът, взет от URL-а)
        const res = await api.get<BlogPost>(`/posts/${id}`);
        
        // Axios връща данните в res.data
        const fetchedPost = res.data;
        
        if (fetchedPost) {
          setPost(fetchedPost);
          setError("");
        } else {
          // Това е по-малко вероятно да се случи с Axios, но го оставяме за сигурност
          setError("Постът не беше намерен.");
          setPost(null);
        }
      } catch (err: unknown) {
        console.error("Грешка при зареждане на поста:", err);
        // За по-добро управление на грешки от Axios
        setError("Неуспешно зареждане на поста.");
        setPost(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#075994]">
        <p className="text-lg text-gray-100">Зареждане на статията...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#075994] text-center p-4">
        <h1 className="text-2xl font-bold text-[#c1ff72] mb-4">Грешка</h1>
        <p className="text-lg text-white mb-6">{error || "Статията не е налична."}</p>
        <button
          onClick={() => navigate("/blog")}
          className="inline-flex items-center text-white bg-[#1f6da8] hover:bg-[#3b84b6] px-6 py-3 rounded-lg font-semibold transition-colors"
        >
          <ArrowLeft className="mr-2 h-5 w-5" />
          Обратно към Блога
        </button>
      </div>
    );
  }

  return (
    // КОРЕКЦИЯ 1: Премахвам горния padding на мобилен (pt-0) и оставям само на десктоп (sm:pt-24)
    <div className="min-h-screen pt-0 pb-0 sm:pt-24 sm:pb-12 bg-[#075994]"> 
      
      {/* Container */}
      <div className="max-w-6xl mx-auto px-0 sm:px-6 lg:px-8">
        
        {/* White Post Box */}
        {/* На мобилен, кутията е квадратна и се слива с краищата на екрана */}
        <div className="bg-white rounded-none sm:rounded-2xl rounded-b-none sm:rounded-b-2xl shadow-xl overflow-hidden relative">
          
          {/* Image Section */}
          {post.image && (
            <div className="relative">
              <img
                src={post.image}
                alt={post.title}
                className="w-full h-64 sm:h-80 lg:h-[500px] object-cover" 
              />
              
              {/* КОРЕКЦИЯ 2: Бутонът за връщане назад е пуснат по-надолу на мобилен (top-20) */}
              <button
                onClick={() => navigate("/blog")}
                // На мобилен (по подразбиране) top-20 (5rem), на десктоп (sm:) top-4
                className="absolute top-20 sm:top-4 left-4 bg-white bg-opacity-70 rounded-full p-2 hover:bg-opacity-90 shadow-md z-10 transition-all duration-300" 
              >
                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5 text-gray-800" />
              </button>
            </div>
          )}

          {/* Content Section */}
          <div className="p-6 sm:p-8 md:p-10 lg:p-16">
            
            {/* Мета Информация - АБСОЛЮТНО РЕСПОНСИВНА */}
            <div className="flex flex-wrap items-start text-xs sm:text-sm text-gray-500 mb-6 gap-x-4 gap-y-2">
              
              {/* Дата */}
              <div className="flex items-center whitespace-nowrap">
                <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-1 text-[#3b84b6]" />
                <span>{formatDate(post.date)}</span>
              </div>
              
              {/* Автор */}
              <div className="flex items-center whitespace-nowrap">
                <User className="h-3 w-3 sm:h-4 sm:w-4 mr-1 text-[#3b84b6]" />
                <span>{post.author}</span>
              </div>
              
              {/* Категория */}
              <div className="flex items-center whitespace-nowrap">
                <Tag className="h-3 w-3 sm:h-4 sm:w-4 mr-1 text-[#3b84b6]" />
                <span>{post.category}</span>
              </div>
              
              {/* Време за четене */}
              <div className="flex items-center whitespace-nowrap">
                <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-1 text-[#3b84b6]" />
                <span>{post.readTime}</span>
              </div>

            </div>

            {/* Заглавие */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-6 sm:mb-8">{post.title}</h1>

            {/* Съдържание на поста */}
            <div
              className="prose prose-sm sm:prose-lg max-w-none text-gray-800" 
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SinglePost;