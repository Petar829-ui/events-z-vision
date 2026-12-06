import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ImageOff, Loader } from 'lucide-react';
import api from '../axiosConfig';

interface EventItem {
    _id: string;
    title: string;
    slug: string;
    // Тук би трябвало да има gallery: string[], но за сега ползваме каквото има
}

const EventGallery: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const [event, setEvent] = useState<EventItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [photos, setPhotos] = useState<string[]>([]); // Тук ще се пазят снимките

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const response = await api.get<EventItem>(`/events/${slug}`);
                setEvent(response.data);
                
                // ТУК ЩЕ СЕ ЗАРЕЖДАТ СНИМКИТЕ В БЪДЕЩЕ
                // За сега оставяме масива празен, за да показва съобщението "Няма снимки"
                setPhotos([]); 

            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [slug]);

    if (loading) {
        return <div className="min-h-screen bg-[#075994] flex items-center justify-center text-white"><Loader className="animate-spin h-8 w-8" /></div>;
    }

    if (!event) {
        return <div className="min-h-screen bg-[#075994] text-white p-10 text-center">Събитието не е намерено.</div>;
    }

    return (
        <div className="min-h-screen bg-[#075994] py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                
                {/* HEADER */}
                <div className="mb-8 flex flex-col sm:flex-row items-center justify-between">
                    <button 
                        onClick={() => navigate('/z-experience/avtorski')}
                        className="text-white flex items-center hover:text-[#30e8b0] transition-colors mb-4 sm:mb-0"
                    >
                        <ArrowLeft className="h-5 w-5 mr-2" /> Назад към събитията
                    </button>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white text-center font-poppins">
                        Галерия: <span className="text-[#30e8b0]">{event.title}</span>
                    </h1>
                    <div className="w-24 hidden sm:block"></div> {/* Spacer for centering */}
                </div>

                {/* GALLERY GRID Or EMPTY STATE */}
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 min-h-[400px] flex flex-col items-center justify-center border border-white/20 shadow-xl">
                    
                    {photos.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full">
                            {/* Тук ще се рендват снимките, когато ги има */}
                            {photos.map((photo, index) => (
                                <img key={index} src={photo} alt={`Gallery ${index}`} className="w-full h-48 object-cover rounded-lg hover:scale-105 transition-transform cursor-pointer" />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center text-white/80">
                            <div className="bg-white/10 p-6 rounded-full inline-block mb-4">
                                <ImageOff className="h-12 w-12 text-[#30e8b0]" />
                            </div>
                            <h2 className="text-xl font-semibold mb-2">Все още няма качени снимки от това събитие</h2>
                            <p className="text-sm">Моля, проверете отново по-късно.</p>
                        </div>
                    )}

                </div>

            </div>
        </div>
    );
};

export default EventGallery;