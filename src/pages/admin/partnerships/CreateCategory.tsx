// src/pages/admin/partnerships/CreateCategory.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../axiosConfig";

const CreateCategory: React.FC = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      setMessage("Задължително е да въведете заглавие!");
      return;
    }

    try {
      await api.post("/partnerships/categories", { title, description });
      setMessage("Категорията е създадена успешно!");
      setTitle("");
      setDescription("");
      setTimeout(() => navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships"), 1000);
    } catch (err) {
      console.error(err);
      setMessage("Грешка при създаването на категорията");
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-8 p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4 text-center">Създай категория</h2>

      {message && <p className="mb-2 text-red-600 text-center">{message}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Заглавие на категорията"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border px-3 py-2 rounded"
        />

        <textarea
          placeholder="Описание (по избор)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border px-3 py-2 rounded"
        />

        <div className="flex space-x-2">
          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex-1"
          >
            Създай
          </button>
          <button
            type="button"
            className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500 flex-1"
            onClick={() => navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/partnerships")}
          >
            Назад
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateCategory;