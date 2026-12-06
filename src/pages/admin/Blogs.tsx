// src/pages/admin/Blogs.tsx
import React, { useEffect, useState } from "react";
import { Trash2, Edit, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../axiosConfig";

interface Blog {
  _id: string;
  title: string;
  excerpt?: string;
  content?: string;
  author: string;
  date: string;
  category: string;
  image: string;
  readTime: string;
}

const Blogs: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await api.get<Blog[]>("/posts");
        setBlogs(res.data);
      } catch (err) {
        console.error("Грешка при зареждане на блоговете:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Сигурни ли сте, че искате да изтриете този блог?")) return;
    try {
      await api.delete(`/posts/${id}`);
      setBlogs(prev => prev.filter(blog => blog._id !== id));
    } catch (err) {
      console.error("Грешка при изтриване:", err);
      alert("Грешка при изтриване на блога");
    }
  };

  // Функция за чист текст без HTML и &nbsp;
  const getCleanExcerpt = (blog: Blog) => {
    const text = blog.excerpt || blog.content || "";
    const stripped = text.replace(/<[^>]+>/g, ""); // махаме HTML тагове
    const clean = stripped.replace(/&nbsp;/g, " "); // заменяме &nbsp; с интервал
    return clean.length > 120 ? clean.slice(0, 120) + "…" : clean;
  };

  if (loading) return <p>Зареждане на блоговете...</p>;

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gray-50">
      {/* ПРОМЯНА: Хедърът става колона на мобилен и ред на десктоп */}
      <div className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center mb-6 gap-4 sm:gap-0">
        <h1 className="text-2xl md:text-3xl font-bold">Блог статии</h1>
        {/* ПРОМЯНА: Бутонът заема цялата ширина на мобилен (w-full), а на десктоп (sm:w-auto) */}
        <button
          className="flex justify-center items-center space-x-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors w-full sm:w-auto"
          onClick={() => navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/blogs/new")}
        >
          <Plus className="w-4 h-4" />
          <span>Нов блог</span>
        </button>
      </div>

      {blogs.length === 0 ? (
        <p>Няма публикувани блогове към момента</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map(blog => (
            <div
              key={blog._id}
              className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col justify-between hover:shadow-2xl transition-shadow duration-200"
            >
              <div>
                <img
                  src={blog.image}
                  alt={blog.title}
                  className="w-full h-44 object-cover"
                />
                <div className="p-4">
                  <h2 className="text-xl font-semibold mb-2">{blog.title}</h2>
                  <p className="text-gray-600 text-sm mb-3">{getCleanExcerpt(blog)}</p>
                  <p className="text-gray-500 text-xs">
                    Автор: {blog.author} | Дата: {new Date(blog.date).toLocaleDateString("bg-BG")} | Категория: {blog.category} | {blog.readTime}
                  </p>
                </div>
              </div>
              {/* ПРОМЯНА: Бутоните са раздалечени (justify-between) на мобилен за лесно натискане, а на десктоп са вдясно (sm:justify-end) */}
              <div className="flex justify-between sm:justify-end sm:space-x-4 p-4 border-t border-gray-200">
                <button
                  onClick={() => navigate(`/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/blogs/${blog._id}/edit`)}
                  className="flex items-center space-x-1 text-blue-600 hover:text-blue-800"
                >
                  <Edit className="w-4 h-4" />
                  <span>Редактирай</span>
                </button>
                <button
                  onClick={() => handleDelete(blog._id)}
                  className="flex items-center space-x-1 text-red-600 hover:text-red-800"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Изтрий</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Blogs;