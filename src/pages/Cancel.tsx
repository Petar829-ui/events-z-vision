import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircle, ArrowLeft } from 'lucide-react';

const Cancel: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Изчистваме данните за билета от сесията, защото плащането не е минало
    // и не искаме да стоят стари данни.
    sessionStorage.removeItem('ticketData');
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#000000] via-[#3533cd] to-[#075994] p-6">
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-2xl max-w-lg w-full text-center animate-in fade-in zoom-in duration-300">
        
        <div className="mb-6 flex justify-center">
            <div className="rounded-full bg-red-100 p-4">
                <XCircle className="h-16 w-16 text-red-500" />
            </div>
        </div>
        
        <h1 className="text-2xl sm:text-3xl font-bold text-[#075994] mb-4">
          Плащането е отказано
        </h1>
        
        <p className="text-gray-600 mb-8 text-sm sm:text-base">
          Процесът на плащане беше прекъснат или отказан. 
          <br />
          Никаква сума не е изтеглена от Вашата сметка.
        </p>
        
        <div className="space-y-3">
            <button
              onClick={() => navigate('/z-experience/avtorski')}
              className="w-full bg-[#30e8b0] hover:bg-[#6e67b4] hover:text-white text-[#075994] font-bold py-3 px-6 rounded-xl transition-all flex items-center justify-center shadow-md"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Опитайте отново
            </button>
            
            <p className="text-xs text-gray-400 mt-4">
                Ако имате проблеми с плащането, моля свържете се с нас.
            </p>
        </div>

      </div>
    </div>
  );
};

export default Cancel;