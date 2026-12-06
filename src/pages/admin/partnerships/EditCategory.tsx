// src/pages/admin/partnerships/EditCategory.tsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../../axiosConfig";

interface Category {
  _id: string;
  title: string;
  description?: string;
}

const EditCategory: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Зареждане на текущата категория
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const res = await api.get<Category[]>(`/partnerships/categories`);
        const found = res.data.find((cat) => cat._id === id);
        if (!found) {
          setError("Категорията не е намерена");
        } else {
          setCategory(found);
          setTitle(found.title);
          setDescription(found.description || "");
        }
      } catch (err) {
        setError("Грешка при зареждане на категорията");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchCategory();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    try {
      await api.put(`/partnerships/categories/${id}`, {
        title,
        description,
      });
      navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships/categories");
    } catch (err) {
      setError("Грешка при редактиране на категорията");
    }
  };

  if (loading) return <p className="p-6">Зареждане...</p>;
  if (error) return <p className="p-6 text-red-600">{error}</p>;

  return (
    <div className="max-w-lg mx-auto mt-8 p-6 bg-white rounded shadow">
      <h1 className="text-2xl font-bold mb-6 text-center">Редактирай категория</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Име</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded p-2"
            required
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Описание</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded p-2"
            rows={3}
          />
        </div>
        <div className="flex space-x-2">
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex-1"
          >
            Запази
          </button>
          <button
            type="button"
            onClick={() => navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships/categories")}
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 flex-1"
          >
            Назад
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditCategory;