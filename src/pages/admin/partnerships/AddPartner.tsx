// src/pages/admin/partnerships/AddPartner.tsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../axiosConfig";

interface Category {
  _id: string;
  title: string;
}

const AddPartner: React.FC = () => {
  const [name, setName] = useState("");
  const [link, setLink] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get<Category[]>("/partnerships/categories");
        setCategories(res.data);
      } catch (err: unknown) {
        console.error(err);
        setMessage("Грешка при зареждане на категориите");
      }
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !categoryId || !image) {
      setMessage("Всички полета са задължителни!");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("link", link);
    formData.append("categoryId", categoryId);
    formData.append("logo", image);

    try {
      await api.post("/partnerships/partners", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage("Партньорът е добавен успешно!");
      setName("");
      setLink("");
      setCategoryId("");
      setImage(null);
      navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships");
    } catch (err: unknown) {
      console.error(err);
      setMessage("Грешка при добавянето на партньора");
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-8 p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Добавяне на нов партньор</h2>
      {message && <p className="mb-2 text-red-600">{message}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Име на партньора"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border px-3 py-2 rounded"
        />

        <input
          type="text"
          placeholder="Линк към сайта (по желание)"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          className="w-full border px-3 py-2 rounded"
        />

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full border px-3 py-2 rounded"
        >
          <option value="">-- Изберете категория --</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.title}
            </option>
          ))}
        </select>

        <input
          type="file"
          accept="image/*"
          onChange={(e) => e.target.files && setImage(e.target.files[0])}
          className="w-full"
        />

        <div className="flex space-x-2">
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex-1"
          >
            Добави партньор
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

export default AddPartner;