// src/pages/admin/partnerships/Categories.tsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../axiosConfig";

interface Category {
  _id: string;
  title: string;
  description?: string;
}

interface Partner {
  _id: string;
  name: string;
  categoryId: { _id: string; title: string };
}

const Categories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const navigate = useNavigate();

  const fetchCategories = async () => {
    try {
      const res = await api.get<Category[]>("/partnerships/categories");
      setCategories(res.data ?? []);
    } catch (err) {
      console.error(err);
      setCategories([]);
      setError("Грешка при зареждане на категориите");
    }
  };

  const fetchPartners = async () => {
    try {
      const res = await api.get<Partner[]>("/partnerships/partners");
      setPartners(res.data ?? []);
    } catch (err) {
      console.error(err);
      setPartners([]);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchPartners();
  }, []);

  const handleDelete = async (id: string) => {
    const hasPartners = partners.some((p) => p.categoryId?._id === id);

    if (hasPartners) {
      setWarning(
        "⚠️ За да изтриете тази категория, първо премахнете всички партньори в нея!"
      );
      setTimeout(() => setWarning(""), 5000);
      return;
    }

    if (!window.confirm("Сигурни ли сте, че искате да изтриете тази категория?")) return;

    try {
      await api.delete(`/partnerships/categories/${id}`);
      fetchCategories();
    } catch {
      alert("Грешка при изтриване на категорията");
    }
  };

  const handleEdit = (id: string) => {
    navigate(`/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships/categories/edit/${id}`);
  };

  return (
    <div className="p-6">
      {/* Заглавие и бутоните горе */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Категории</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships/createcategory")}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Създай категория
          </button>
          <button
            onClick={() => navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships")}
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
          >
            Назад
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-2 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {warning && (
        <div className="mb-4 p-2 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
          {warning}
        </div>
      )}

      {categories.length === 0 ? (
        <p>Няма налични категории</p>
      ) : (
        <div className="space-y-4">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="bg-white p-4 rounded shadow flex justify-between items-center"
            >
              <div>
                <strong>{cat.title}</strong>
                {cat.description && (
                  <p className="text-gray-500">{cat.description}</p>
                )}
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(cat._id)}
                  className="bg-yellow-500 px-3 py-1 text-white rounded hover:bg-yellow-600"
                >
                  Редактирай
                </button>
                <button
                  onClick={() => handleDelete(cat._id)}
                  className="bg-red-600 px-3 py-1 text-white rounded hover:bg-red-700"
                >
                  Изтрий
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Categories;