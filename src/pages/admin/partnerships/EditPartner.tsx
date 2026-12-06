// src/pages/admin/partnerships/EditPartner.tsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../axiosConfig";

interface Category {
  _id: string;
  title: string;
}

interface Partner {
  _id: string;
  name: string;
  link?: string;
  logo: string;
  categoryId: Category;
}

const EditPartner: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [link, setLink] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentLogo, setCurrentLogo] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchPartner = async () => {
      try {
        const res = await api.get<Partner>(`/partnerships/partners/${id}`);
        setName(res.data.name);
        setLink(res.data.link || "");
        setCategoryId(res.data.categoryId?._id || "");
        setCurrentLogo(res.data.logo);
      } catch (err) {
        console.error(err);
        setMessage("Грешка при зареждане на партньора");
      }
    };

    const fetchCategories = async () => {
      try {
        const res = await api.get<Category[]>("/partnerships/categories");
        setCategories(res.data);
      } catch (err) {
        console.error(err);
        setMessage("Грешка при зареждане на категориите");
      }
    };

    fetchPartner();
    fetchCategories();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !categoryId) {
      setMessage("Всички задължителни полета трябва да са попълнени!");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("link", link);
    formData.append("categoryId", categoryId);
    if (image) formData.append("logo", image);

    try {
      await api.put(`/partnerships/partners/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships");
    } catch (err) {
      console.error(err);
      setMessage("Грешка при редакцията на партньора");
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-8 p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Редакция на текущ партньор</h2>
      {message && <p className="mb-4 text-red-600">{message}</p>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Име на партньорска организация */}
        <div className="flex flex-col">
          <label className="mb-1 font-semibold">Име на партньорска организация:</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* Уеб сайт */}
        <div className="flex flex-col">
          <label className="mb-1 font-semibold">Уеб сайт:</label>
          <input
            type="text"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://example.com"
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* Категория */}
        <div className="flex flex-col">
          <label className="mb-1 font-semibold">Категория:</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.title}
              </option>
            ))}
          </select>
        </div>

        {/* Снимка */}
        <div className="flex flex-col">
          <label className="mb-1 font-semibold">Снимка:</label>
          {currentLogo && (
            <img
              src={currentLogo}
              alt="Текущо лого"
              className="w-48 h-32 object-cover rounded mb-2 border"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => e.target.files && setImage(e.target.files[0])}
            className="border rounded px-3 py-2"
          />
        </div>

        {/* Бутоните */}
        <div className="flex space-x-2">
          <button
            type="submit"
            className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 flex-1"
          >
            Потвърди
          </button>
          <button
            type="button"
            onClick={() => navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships")}
            className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500 flex-1"
          >
            Назад
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditPartner;