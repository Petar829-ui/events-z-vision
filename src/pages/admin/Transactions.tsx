import React, { useState, useEffect, useMemo } from 'react';
import api from '../../axiosConfig'; // Провери дали пътят е верен спрямо структурата ти!
import { useNavigate } from 'react-router-dom';
import { Loader, Search, DollarSign, CheckCircle, Clock, Ban, ArrowLeft } from 'lucide-react';

// Интерфейс за транзакцията, СИНХРОНИЗИРАН с новия Backend модел
interface ITransaction {
    _id: string;
    orderId: string; 
    eventTitle: string;
    buyerName: string; 
    buyerEmail: string; 
    quantity: number; 
    totalAmountCents: number; 
    
    // ВАЖНО: Добавяме валута, която идва от бекенда
    currency: string;

    // ВАЖНО: Paysera връща различни кодове (bcard, wallet, etc.), затова тук трябва да е string
    paymentMethod?: string; 
    
    transactionId?: string; // Може да липсва, ако е PENDING
    status: 'SUCCESS' | 'FAILED' | 'PENDING' | 'EXPIRED'; 
    createdAt: string; 
    updatedAt: string;
}

// Хелпър функция за форматиране на цената
// ⭐ UPDATED: Вече показва символи (€, лв.) и default-ът е EUR
const formatCurrency = (cents: number, currency: string = 'EUR'): string => {
    const value = (cents / 100).toFixed(2);
    
    if (currency === 'EUR') return `${value} €`;
    if (currency === 'BGN') return `${value} лв.`;
    
    // Fallback за други валути
    return `${value} ${currency}`;
};

// Компонент за визуализиране на статуса
const StatusBadge: React.FC<{ status: ITransaction['status'] }> = ({ status }) => {
    const baseClasses = 'inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider';
    
    switch (status) {
        case 'SUCCESS':
            return <span className={`${baseClasses} bg-green-100 text-green-800`}><CheckCircle className='h-3 w-3 mr-1'/> Успешна</span>;
        case 'PENDING':
            return <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}><Clock className='h-3 w-3 mr-1'/> В изчакване</span>;
        case 'FAILED':
            return <span className={`${baseClasses} bg-red-100 text-red-800`}><Ban className='h-3 w-3 mr-1'/> Неуспешна</span>;
        case 'EXPIRED':
            return <span className={`${baseClasses} bg-gray-100 text-gray-600`}><Ban className='h-3 w-3 mr-1'/> Изтекла</span>;
        default:
            return <span className={`${baseClasses} bg-gray-100 text-gray-800`}>{status}</span>;
    }
};

// Хелпър за форматиране на дата
const formatDate = (dateString: string): string => {
    const options: Intl.DateTimeFormatOptions = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
    };
    return new Date(dateString).toLocaleDateString('bg-BG', options);
};

const Transactions: React.FC = () => {
    const [transactions, setTransactions] = useState<ITransaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Инициализиране на навигацията
    const navigate = useNavigate();

    // 1. Извличане на транзакциите от API
    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                setLoading(true);
                // Изрично типизиране на отговора
                const response = await api.get<ITransaction[]>('/transactions'); 
                setTransactions(response.data); 
                setError(null);
            } catch (err: any) {
                console.error("Error fetching transactions:", err);
                const errorMessage = err.response?.data?.message || 'Неуспешно зареждане на транзакциите. Проверете връзката с API.';
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();
    }, []);

    // 2. Филтриране на транзакциите по търсене
    const filteredTransactions = useMemo(() => {
        if (!searchTerm) {
            return transactions;
        }
        const lowerCaseSearch = searchTerm.toLowerCase();
        return transactions.filter(t => 
            t.eventTitle.toLowerCase().includes(lowerCaseSearch) ||
            t.buyerName.toLowerCase().includes(lowerCaseSearch) ||
            t.buyerEmail.toLowerCase().includes(lowerCaseSearch) ||
            t.orderId.toLowerCase().includes(lowerCaseSearch) ||
            (t.transactionId && t.transactionId.toLowerCase().includes(lowerCaseSearch))
        );
    }, [transactions, searchTerm]);

    // 3. Рендъринг на компонента
    return (
        // ПРОМЯНА: p-8 стана p-4 md:p-8
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-2xl overflow-hidden">
                
                {/* Хедър */}
                {/* ПРОМЯНА: flex-col на мобилен, sm:flex-row на десктоп. Намален padding за мобилен */}
                <div className="p-4 sm:p-6 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 bg-gray-50">
                    <h1 className="text-2xl md:text-3xl font-bold text-[#6e67b4] flex items-center">
                        <DollarSign className="inline-block mr-3 h-6 w-6 md:h-7 md:w-7 text-[#075994]" />
                        Списък с транзакции
                    </h1>
                    {/* БУТОН НАЗАД */}
                    <button
                        onClick={() => navigate('/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/events')}
                        className="w-full sm:w-auto flex items-center justify-center sm:justify-start px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg shadow-md hover:bg-gray-300 transition duration-300"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Назад
                    </button>
                </div>
                
                {/* Търсене */}
                {/* ПРОМЯНА: Намален padding за мобилен */}
                <div className="p-4 sm:p-6 border-b">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Търсене по име на събитие, име на купувач или ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-[#3533cd] focus:border-[#3533cd]"
                        />
                    </div>
                </div>

                {/* Съобщения за статус */}
                {loading && <div className="text-center py-10"><Loader className="animate-spin inline-block mr-2 h-6 w-6 text-[#3533cd]" /> Зареждане на транзакции...</div>}
                {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative m-4 sm:m-6">{error}</div>}

                {/* Таблица с транзакциите */}
                {/* ТУК вече имаме overflow-x-auto, което е перфектно за мобилни! */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Дата</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Събитие / Order ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Купувач</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Кол./Метод</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Сума</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Статус</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredTransactions.length > 0 ? (
                                filteredTransactions.map((t) => (
                                    <tr key={t._id} className="hover:bg-gray-50 transition duration-150">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {formatDate(t.createdAt)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-[#075994]">{t.eventTitle}</div>
                                            <div className="text-xs text-gray-400">ID: {t.orderId}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-gray-900">{t.buyerName}</div>
                                            <div className="text-xs text-gray-500">{t.buyerEmail}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <span className="font-semibold">{t.quantity}</span> бр. / <span className="text-xs font-medium text-gray-600">{t.paymentMethod || '-'}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-bold text-green-600">{formatCurrency(t.totalAmountCents, t.currency)}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <StatusBadge status={t.status} />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-10 text-center text-gray-500">
                                        Няма намерени транзакции.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                
                {/* Фуутър за филтриране */}
                {filteredTransactions.length !== transactions.length && (
                    <div className='p-4 text-sm text-gray-600 bg-gray-50 border-t'>
                        Показват се {filteredTransactions.length} от {transactions.length} общо транзакции (филтрирано).
                    </div>
                )}
            </div>
        </div>
    );
};

export default Transactions;