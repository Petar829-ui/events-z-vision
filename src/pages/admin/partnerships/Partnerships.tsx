// src/pages/admin/partnerships/Partnerships.tsx
import React, { useEffect, useState } from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";
import api from "../../../axiosConfig";

interface Partner {
  _id: string;
  name: string;
  logo: string;
  link?: string;
  categoryId: { _id: string; title: string };
}

interface Category {
  _id: string;
  title: string;
}

const Partnerships: React.FC = () => {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const navigate = useNavigate();

  const fetchPartners = async () => {
    try {
      const res = await api.get<Partner[]>("/partnerships/partners");
      setPartners(res.data ?? []);
    } catch {
      setPartners([]);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get<Category[]>("/partnerships/categories");
      setCategories(res.data ?? []);
    } catch {
      setCategories([]);
    }
  };

  useEffect(() => {
    fetchPartners();
    fetchCategories();
  }, []);

  const handleAddPartnerClick = (e: React.MouseEvent) => {
    if (categories.length === 0) {
      e.preventDefault();
      setErrorMessage("Първо създайте категория, за да добавите партньор");
      setTimeout(() => setErrorMessage(""), 4000);
    }
  };

  const handleDeletePartner = async (id: string) => {
    if (!window.confirm("Сигурни ли сте, че искате да изтриете този партньор?")) return;

    try {
      await api.delete(`/partnerships/partners/${id}`);
      setSelectedPartner(null);
      fetchPartners();
    } catch {
      alert("Грешка при изтриване на партньора");
    }
  };

  const handleEditPartner = (partnerId: string) => {
    navigate(`edit/${partnerId}`);
  };

  // Групиране на партньорите по категория, като се филтрират празните
  const groupedPartners = categories
    .map((cat) => ({
      category: cat,
      partners: partners.filter((p) => p.categoryId?._id === cat._id),
    }))
    .filter((group) => group.partners.length > 0); // Премахваме празните категории

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Партньорска мрежа</h1>

      {/* Бутоните горе */}
      <div className="mb-4 flex justify-between items-center">
        <div className="flex space-x-2">
          <Link
            to="add"
            onClick={handleAddPartnerClick}
            className={`px-4 py-2 rounded-lg text-white ${
              categories.length === 0
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            Добави партньор
          </Link>
          <Link
            to="createcategory"
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            Създай категория
          </Link>
        </div>
        <Link
          to="categories"
          className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
        >
          Виж всички категории
        </Link>
      </div>

      {errorMessage && (
        <div className="mb-4 p-2 bg-red-100 border border-red-400 text-red-700 rounded">
          {errorMessage}
        </div>
      )}

      {/* Ако няма партньори */}
      {partners.length === 0 || groupedPartners.length === 0 ? (
        <p>Няма никакви партньори до момента</p>
      ) : (
        <div className="space-y-6 bg-gray-100">
          {groupedPartners.map(({ category, partners: catPartners }) => (
            <div
              key={category._id}
              className="bg-white p-4 rounded shadow space-y-4"
            >
              <h2 className="text-xl font-semibold border-b pb-1 mb-2">
                {category.title}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {catPartners.map((partner) => (
                  <div
                    key={partner._id}
                    className="border rounded shadow cursor-pointer hover:shadow-lg transition p-2"
                    onClick={() => setSelectedPartner(partner)}
                  >
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      className="w-full h-32 object-cover rounded mb-2"
                    />
                    <strong>{partner.name}</strong>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Модален прозорец */}
      {selectedPartner && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded w-96 relative">
            <button
              onClick={() => setSelectedPartner(null)}
              className="absolute top-2 right-2 text-gray-500 hover:text-black"
            >
              ✕
            </button>
            <img
              src={selectedPartner.logo}
              alt={selectedPartner.name}
              className="w-full h-48 object-cover rounded mb-4"
            />
            <h2 className="text-xl font-bold">{selectedPartner.name}</h2>
            <p className="mb-2 text-gray-700">
              Категория: {selectedPartner.categoryId?.title}
            </p>
            {selectedPartner.link && (
              <p className="mb-2">
                Уебсайт:{" "}
                <a
                  href={selectedPartner.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline"
                >
                  {selectedPartner.link}
                </a>
              </p>
            )}
            <div className="flex space-x-2 mt-4">
              <button
                onClick={() => handleEditPartner(selectedPartner._id)}
                className="bg-yellow-500 px-4 py-2 text-white rounded hover:bg-yellow-600"
              >
                Редактирай
              </button>
              <button
                onClick={() => handleDeletePartner(selectedPartner._id)}
                className="bg-red-600 px-4 py-2 text-white rounded hover:bg-red-700"
              >
                Изтрий
              </button>
            </div>
          </div>
        </div>
      )}

      <Outlet context={{ fetchPartners, fetchCategories }} />
    </div>
  );
};

export default Partnerships;