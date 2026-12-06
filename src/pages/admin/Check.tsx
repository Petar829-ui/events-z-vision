import React, { useEffect, useState, useRef } from 'react';
import api from '../../axiosConfig'; 
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { 
  CheckCircle, 
  XCircle, 
  Loader, 
  ScanLine, 
  User, 
  Ticket, 
  Calendar, 
  ArrowLeft, 
  ClipboardList, 
  Camera, 
  CameraOff,
  Smartphone,
  ShieldAlert
} from 'lucide-react';

interface ITicketData {
    buyerName: string;
    quantity: number;
    eventTitle: string;
}

interface IValidateResponse {
    success: boolean;
    message: string;
    data: ITicketData;
}

const Check: React.FC = () => {
    const navigate = useNavigate();
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState<string>('');
    const [scanResult, setScanResult] = useState<string | null>(null);
    const [ticketData, setTicketData] = useState<ITicketData | null>(null);
    
    // Камерата е ИЗКЛЮЧЕНА по подразбиране
    const [isCameraActive, setIsCameraActive] = useState<boolean>(false); 
    
    const qrCodeRef = useRef<Html5Qrcode | null>(null);

    const playBeep = (type: 'success' | 'error') => {
        try {
            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(type === 'success' ? 880 : 220, audioCtx.currentTime);
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.2);
        } catch (e) {
            console.error("Audio error", e);
        }
    };

    const stopScanner = async () => {
        if (qrCodeRef.current && qrCodeRef.current.isScanning) {
            try {
                await qrCodeRef.current.stop();
            } catch (err) {
                console.error("Failed to stop scanner", err);
            }
        }
    };

    const startScanner = async () => {
        try {
            if (!qrCodeRef.current) {
                qrCodeRef.current = new Html5Qrcode("reader");
            }
            if (!qrCodeRef.current.isScanning) {
                await qrCodeRef.current.start(
                    { facingMode: "environment" },
                    {
                        fps: 20,
                        qrbox: { width: 250, height: 250 },
                        aspectRatio: 1.0
                    },
                    (decodedText) => {
                        playBeep('success');
                        setIsCameraActive(false); 
                        stopScanner();
                        setScanResult(decodedText);
                        validateTicket(decodedText);
                    },
                    () => { /* Продължава търсенето */ }
                );
            }
        } catch (err) {
            console.error("Камерата не може да се пусне:", err);
            setMessage("Грешка при достъп до камерата.");
            setStatus('error');
            setIsCameraActive(false);
        }
    };

    useEffect(() => {
        if (status === 'idle' && isCameraActive) {
            startScanner();
        } else {
            stopScanner();
        }

        return () => {
            stopScanner();
        };
    }, [status, isCameraActive]);

    const validateTicket = async (orderId: string) => {
        setStatus('loading');
        try {
            const response = await api.post<IValidateResponse>('/transactions/validate', { orderId });
            setStatus('success');
            setMessage(response.data.message); // Тук ще дойде съобщението: "ВАЛИДЕН БИЛЕТ! (X от Y влезли)"
            setTicketData(response.data.data);
        } catch (error: any) {
            playBeep('error');
            console.error('Грешка при валидацията:', error);
            setStatus('error');
            setMessage(error.response?.data?.message || 'Неуспешна връзка със сървъра.');
        }
    };

    const resetScanner = () => {
        setScanResult(null);
        setTicketData(null);
        setMessage('');
        setIsCameraActive(false); // Държим я спряна до повторно цъкване
        setStatus('idle');
    };

    const toggleCamera = () => {
        setIsCameraActive(!isCameraActive);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center p-2 sm:p-4">
            
            {/* ⭐ ДЕСКТОП ВЕРСИЯ - ACCESS DENIED UI */}
            <div className="hidden md:flex flex-col items-center justify-center p-10 bg-white rounded-2xl shadow-xl max-w-lg mt-20 border border-red-100 text-center">
                <div className="bg-red-50 p-4 rounded-full mb-6">
                    <ShieldAlert className="w-16 h-16 text-red-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Достъпът е ограничен</h2>
                <p className="text-gray-600 mb-6">
                    Функцията за сканиране на билети е оптимизирана и достъпна <span className="font-bold text-[#075994]">само за мобилни устройства и таблети</span> с вградена камера.
                </p>
                <div className="flex items-center text-sm text-[#075994] font-medium bg-blue-50 px-4 py-2 rounded-lg">
                    <Smartphone className="w-4 h-4 mr-2" />
                    Моля, влезте в Админ Панела през Вашия телефон.
                </div>
                <button 
                    onClick={() => navigate('/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events')}
                    className="mt-8 text-gray-500 hover:text-gray-700 underline text-sm"
                >
                    Върни се към събитията
                </button>
            </div>

            {/* ⭐ МОБИЛНА ВЕРСИЯ - САМИЯ СКЕНЕР */}
            <div className="md:hidden w-full flex flex-col items-center">
                <div className="w-full max-w-md flex gap-2 mb-4">
                    <button 
                        onClick={() => navigate('/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events')}
                        className="flex-1 flex items-center justify-center bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-xl font-bold transition-all"
                    >
                        <ArrowLeft className="w-5 h-5 mr-2" /> Назад
                    </button>
                    <button 
                        onClick={() => navigate('/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events/tickets')}
                        className="flex-1 flex items-center justify-center bg-blue-100 hover:bg-blue-200 text-blue-700 py-3 rounded-xl font-bold transition-all"
                    >
                        <ClipboardList className="w-5 h-5 mr-2" /> Всички билети
                    </button>
                </div>

                <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
                    
                    <div className="bg-[#075994] p-5 text-center text-white relative">
                        <ScanLine className="mx-auto h-10 w-10 mb-2 text-[#30e8b0] animate-pulse" />
                        <h1 className="text-xl font-black uppercase tracking-widest">Проверка на билет</h1>
                    </div>

                    <div className="p-4 sm:p-6">
                        {status === 'idle' && (
                            <>
                                <div className="relative">
                                    <div id="reader" className={`w-full rounded-2xl overflow-hidden shadow-inner bg-black aspect-square ${!isCameraActive ? 'hidden' : ''}`}></div>
                                    
                                    {!isCameraActive && (
                                        <div className="w-full aspect-square bg-gray-900 rounded-2xl flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-gray-700">
                                            <CameraOff className="w-12 h-12 mb-3 opacity-20" />
                                            <p className="text-sm font-medium opacity-50 uppercase tracking-widest">Scanner Ready</p>
                                        </div>
                                    )}

                                    {isCameraActive && (
                                        <div className="absolute top-0 left-0 w-full h-full pointer-events-none border-[20px] border-black/30 flex items-center justify-center">
                                            <div className="w-64 h-64 border-2 border-[#30e8b0] rounded-lg opacity-40"></div>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6 flex justify-center">
                                    <button 
                                        onClick={toggleCamera}
                                        className={`flex items-center px-8 py-3 rounded-full font-black uppercase tracking-wider text-sm transition-all shadow-md active:scale-95 ${isCameraActive ? 'bg-red-500 text-white' : 'bg-[#30e8b0] text-[#075994]'}`}
                                    >
                                        {isCameraActive ? <><CameraOff className="w-5 h-5 mr-2" /> Спри камера</> : <><Camera className="w-5 h-5 mr-2" /> Пусни камера</>}
                                    </button>
                                </div>
                            </>
                        )}

                        {status === 'loading' && (
                            <div className="flex flex-col items-center justify-center py-20">
                                <Loader className="animate-spin h-14 w-14 text-[#075994] mb-4" />
                                <p className="text-xl font-bold text-gray-700">Проверка на билет...</p>
                            </div>
                        )}

                        {status === 'success' && (
                            <div className="text-center animate-in zoom-in duration-300">
                                <CheckCircle className="mx-auto h-24 w-24 text-green-500 mb-4" />
                                <h2 className="text-4xl font-black text-green-600 mb-2 font-mono">ВАЛИДЕН</h2>
                                <p className="text-green-700 font-bold mb-6 bg-green-100 p-2 rounded-lg inline-block">{message}</p>
                                
                                {ticketData && (
                                    <div className="bg-green-50 rounded-2xl p-5 text-left border-2 border-green-200 mb-8 space-y-4">
                                        <div className="flex items-center text-gray-900 border-b border-green-100 pb-2">
                                            <User className="h-6 w-6 mr-3 text-green-600" />
                                            <span className="font-bold text-lg">{ticketData.buyerName}</span>
                                        </div>
                                        <div className="flex items-center text-gray-900 border-b border-green-100 pb-2">
                                            <Ticket className="h-6 w-6 mr-3 text-green-600 flex-shrink-0" />
                                            <div>
                                                {/* 🔥 ПРОМЯНА: Тук избягваме объркването на охраната! */}
                                                <div className="font-black text-3xl">1 БИЛЕТ</div>
                                                {ticketData.quantity > 1 && (
                                                    <div className="text-xs font-bold text-green-600 opacity-80 uppercase tracking-wide">
                                                        (от общо {ticketData.quantity} закупени)
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center text-gray-700">
                                            <Calendar className="h-5 w-5 mr-3 text-green-600" />
                                            <span className="text-sm font-semibold">{ticketData.eventTitle}</span>
                                        </div>
                                    </div>
                                )}

                                <button onClick={resetScanner} className="w-full bg-green-500 active:bg-green-700 text-white font-black text-xl py-5 rounded-2xl shadow-xl transition-all uppercase">
                                    Следващ
                                </button>
                            </div>
                        )}

                        {status === 'error' && (
                            <div className="text-center animate-in shake duration-300">
                                <XCircle className="mx-auto h-24 w-24 text-red-500 mb-4" />
                                <h2 className="text-4xl font-black text-red-600 mb-2 font-mono">ГРЕШКА</h2>
                                <p className="text-xl text-gray-800 font-bold mb-4">{message}</p>
                                <div className="bg-red-50 text-red-900 text-xs p-3 rounded-lg border border-red-200 mb-8 break-all font-mono opacity-60">
                                    ID: {scanResult}
                                </div>
                                <button onClick={resetScanner} className="w-full bg-red-600 active:bg-red-800 text-white font-black text-xl py-5 rounded-2xl shadow-xl transition-all uppercase">
                                    Опитай пак
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Check;