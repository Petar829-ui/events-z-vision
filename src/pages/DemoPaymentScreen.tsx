import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { CreditCard, Wallet, Apple, RotateCcw, Lock, CheckCircle, CornerDownLeft } from 'lucide-react';
import api from '../axiosConfig';

// ⭐ НОВА КОНСТАНТА: Фиксиран курс на превалутиране BGN/EUR
// Курсът за целите на двойното обозначаване е 1 EUR = 1.95583 BGN
const EURO_EXCHANGE_RATE = 1.95583;

// Интерфейс за данните, които очакваме от AuthorsZ.tsx
interface PaymentState {
  orderId: string;
  eventId: string; // ⭐ КОРЕКЦИЯ: ДОБАВЕНО ЗАДЪЛЖИТЕЛНО ПОЛЕ!
  eventTitle: string;
  eventPriceCents: number;
  quantity: number;
  totalAmountCents: number;
  buyerName: string;
  buyerEmail: string;
  paymentSource: string;
}

// Интерфейс за симулираните данни за плащане (които ще предадем на TicketShow)
export interface TransactionDetails {
  method: 'Bank Card' | 'Revolut' | 'Google/Apple Pay';
  cardDigits?: string; // Последни 4 цифри
  cardType?: 'Visa' | 'Mastercard';
  revolutEmail?: string;
  payerIdentifier?: string; // За Google/Apple Pay
  transactionId: string;
  timestamp: string;
  status: 'SUCCESS';
}

// Идентификация на типа карта (за по-бързо разпознаване)
type CardType = 'Visa' | 'Mastercard' | 'Unknown' | 'Incomplete';

const getCardType = (cardNumber: string): CardType => {
  const cleaned = cardNumber.replace(/\s/g, '');
  if (!cleaned) return 'Incomplete';

  // ⭐ КОРЕКЦИЯ: Разпознаване на типа карта още от ПЪРВАТА цифра.
  const firstDigit = cleaned.charAt(0);
  
  // Visa: започва с 4
  if (firstDigit === '4') {
    // Връщаме Visa веднага, ако е въведена поне една цифра
    return 'Visa';
  }
  
  // Mastercard: започва с 51-55
  if (firstDigit === '5') {
    // Ако е въведена втора цифра и е между 1 и 5, разпознаваме Mastercard
    if (cleaned.length >= 2 && /[1-5]/.test(cleaned.charAt(1))) {
        return 'Mastercard';
    }
    // Ако е само 5 или не е 51-55, изчакваме или връщаме Unknown
    if (cleaned.length >= 2 && !/[1-5]/.test(cleaned.charAt(1))) {
        return 'Unknown';
    }
    return 'Incomplete'; // Връщаме Incomplete, докато не се въведе втора цифра
  }
  
  // Ако е въведена цифра, която не е 4 или 5
  if (cleaned.length >= 1) return 'Unknown';
  
  return 'Incomplete';
};

// Връщане на пътя до логото
const getCardLogoPath = (type: CardType) => {
    switch (type) {
        case 'Visa':
            return '/images/payments/visa.svg';
        case 'Mastercard':
            return '/images/payments/mastercard.svg';
        default:
            return null;
    }
};

const DemoPaymentScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 1. Извличане на данни от state
  const state = location.state as PaymentState | undefined;
  
  useEffect(() => {
    if (!state || !state.eventId || !state.orderId) { // <-- По-здрава проверка
        alert('Грешка: Липсват данни за поръчката (ID). Връщане към избора на събития.');
        navigate('/z-experience/avtorski', { replace: true });
    }
  }, [state, navigate]);

  if (!state) {
    return (
        <div className="min-h-screen grid place-items-center bg-gray-50">
            <h1 className="text-2xl text-red-600">Зареждане на данни...</h1>
        </div>
    );
  }

  // ⭐ КОРЕКЦИЯ: ДОБАВЯНЕ НА eventId КЪМ ДЕСТРУКТУРИРАНЕТО!
  const { orderId, eventTitle, eventId, quantity, totalAmountCents, buyerEmail, buyerName } = state;

  // 2. Състояния за формите за плащане
  const [selectedMethod, setSelectedMethod] = useState<TransactionDetails['method']>('Bank Card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [revolutLogin, setRevolutLogin] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  
  // ⭐ АДАПТАЦИЯ: Нови състояния за чекбоксовете
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);
  const [agreedToShipping, setAgreedToShipping] = useState(false);

  //  ИЗЧИСЛЕНИ СТОЙНОСТИ
  const cardType = useMemo(() => getCardType(cardNumber), [cardNumber]);
  const cardLogo = getCardLogoPath(cardType);


  // 3. ХЕНДЛЪРИ С UX ПОДОБРЕНИЯ (БЕЗ ПРОМЯНА)
  
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, ''); // Махаме всичко освен цифри
    const formattedValue = rawValue.slice(0, 16).replace(/(\d{4})/g, '$1 ').trim();
    setCardNumber(formattedValue);
  };
  
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/[^0-9]/g, ''); // Махаме всичко освен цифри
    
    // UX: Автоматично слагане на "/" след втората цифра
    if (value.length > 2) {
        value = value.slice(0, 2) + '/' + value.slice(2);
    }

    // Лимит до ММ/ГГ (5 символа)
    setExpiry(value.slice(0, 5));
  };
  
  // ХЕНДЛЪР: Латински главни букви
  const handleCardHolderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Позволяваме само латински букви (a-z, A-Z), интервали и преобразуваме към главни
    const cleanedValue = e.target.value
      .toUpperCase()
      .replace(/[^A-Z\s]/g, '');
      
    setCardHolder(cleanedValue);
  };

  // ⭐ АДАПТАЦИЯ: Помощна функция за двойно обозначение (BGN / EUR)
  const formatPriceDual = (cents: number) => {
    const bgnValue = (cents / 100);
    const eurValue = bgnValue / EURO_EXCHANGE_RATE;
    // Форматираме BGN до 2 знака, EUR до 2 знака (закръглени)
    return `${bgnValue.toFixed(2)} лв. / ${eurValue.toFixed(2)} €`;
  };
  
  // totalAmountFormatted вече използва новата функция
  const totalAmountFormatted = formatPriceDual(totalAmountCents);

  // Валидация на формата (БЕЗ ПРОМЯНА)
  const isCardFormValid = useMemo(() => {
    const cleanedCardNumber = cardNumber.replace(/\s/g, '');
    
    // Проверка дали е Visa или Mastercard
    const isValidCardType = cardType === 'Visa' || cardType === 'Mastercard';
    
    // Проверка на дължини и формати
    const isNumberValid = cleanedCardNumber.length === 16;
    const isCvvValid = /^\d{3,4}$/.test(cvv);
    const isHolderValid = cardHolder.trim().length >= 3;
    const isExpiryValid = /^\d{2}\/\d{2}$/.test(expiry);

    // Връщаме true само ако всички са валидни и типът на картата е разпознат
    return isNumberValid && isCvvValid && isHolderValid && isExpiryValid && isValidCardType;
  }, [cardNumber, cvv, cardHolder, expiry, cardType]);
  
  const isRevolutFormValid = useMemo(() => {
    return /^([^\s@]+@[^\s@]+\.[^\s@]+|\+\d{6,})$/.test(revolutLogin.trim());
  }, [revolutLogin]);


  // 4. Основна функция за плащане (С КОРЕКЦИЯ за API)
  const handleSimulatePayment = async (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault();
    setPaymentError(null);
    
    // Бърза валидация преди стартиране на обработката (БЕЗ ПРОМЯНА)
    if (selectedMethod === 'Bank Card') {
        if (!isCardFormValid) {
            setPaymentError('Моля, попълнете коректно всички данни на картата (трябва да е Visa или Mastercard).');
            return;
        }
    } else if (selectedMethod === 'Revolut') {
        if (!isRevolutFormValid) {
            setPaymentError('Моля, въведете валиден имейл или телефон.');
            return;
        }
    }

    setIsProcessing(true);

    // Запазваме симулацията на забавяне, но използваме await
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    let success = false;
    let transactionDetails: Partial<TransactionDetails> = {
        method: selectedMethod,
        transactionId: `TXN-${Date.now()}-${Math.random().toString(36).slice(2, 9).toUpperCase()}`, // ⭐ НОВ ID
        timestamp: new Date().toISOString(),
        status: 'SUCCESS',
    };
    
    try {
        // Подготовка на данните за API
        const apiPayload = {
            orderId,
            eventId, // ⭐ ДОБАВЕН eventId към API Payload
            eventTitle,
            buyerName,
            buyerEmail,
            quantity,
            totalAmountCents,
            paymentMethod: selectedMethod,
            transactionId: transactionDetails.transactionId,
        };
        
        // Специфична логика за симулационни грешки (като в оригиналния код)
        if (selectedMethod === 'Bank Card') {
            // Симулация на случаен отказ за реализъм (10% шанс за отказ)
            const shouldFail = Math.random() < 0.1;
            
            if (shouldFail) {
                // Задаваме грешка и хвърляме изключение, за да отидем в catch блок
                setPaymentError('Транзакцията е отказана от банката. Моля, проверете данните или опитайте друг метод.');
                throw new Error('Simulated transaction failure');
            } else {
                success = true;
                // Добавяме детайли за success страницата
                transactionDetails.cardDigits = `**** **** **** ${cardNumber.replace(/\s/g, '').slice(-4)}`;
                transactionDetails.cardType = cardType as 'Visa' | 'Mastercard';
            }

        } else if (selectedMethod === 'Revolut') {
            if (revolutLogin.includes('fail')) {
                setPaymentError('Вашето идентифициране в Revolut е неуспешно. Моля, опитайте отново!');
                throw new Error('Simulated Revolut failure');
            } else {
                success = true;
                transactionDetails.revolutEmail = revolutLogin;
            }

        } else if (selectedMethod === 'Google/Apple Pay') {
            success = true;
            transactionDetails.payerIdentifier = buyerEmail;
        }

        // ИЗПРАЩАНЕ КЪМ API
        // Изпращаме само ако симулацията е успешна (success=true)
        if (success) {
            await api.post('/transactions', apiPayload);
            
            // Ако API call-ът е успешен, продължаваме с навигацията
            const ticketData = {
                ...state, // ⭐ state вече съдържа eventId, което е ОК!
                transaction: transactionDetails as TransactionDetails,
            };

            sessionStorage.setItem('ticketData', JSON.stringify(ticketData));
            navigate('/payment/demo/success', { replace: true });
        }

    } catch (error: any) { // КОРЕКЦИЯ: Променяме error на any за по-лесна работа с Axios response
        // Ако има грешка от API или симулирана грешка, влизаме тук
        if (!paymentError) { // Ако не е зададена вече конкретна грешка от симулацията
            console.error("Transaction API Error:", error);

            // НОВА ЛОГИКА: Проверка за 409 Conflict (Дублирана поръчка)
            if (error.response && error.response.status === 409) {
                const serverMessage = error.response.data.message || 'Транзакцията вече е записана.';
                setPaymentError(`ВНИМАНИЕ: Тази поръчка вече е завършена! (${serverMessage}) Ако смятате, че това е грешка, моля свържете се с поддръжката.`);
            } else {
                // Други API грешки или мрежови грешки
                setPaymentError('Възникна грешка при финализиране на плащането. Моля, опитайте отново.');
            }
        }
    } finally {
        setIsProcessing(false);
    }
  };
  
  // Компонент за карта (С РЕСПОНСИВНОСТ)
  const PaymentCard: React.FC<{ icon: React.ReactNode; title: string; method: TransactionDetails['method'] }> = ({ icon, title, method }) => (
      <div
          onClick={() => { setSelectedMethod(method); setPaymentError(null); }}
          // ⭐ РЕСПОНСИВНОСТ: p-5 -> p-4 sm:p-5
          className={`p-4 sm:p-5 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
              selectedMethod === method
                  ? 'border-[#30e8b0] bg-white shadow-xl ring-2 ring-[#30e8b0]'
                  : 'border-gray-200 bg-white hover:border-[#6e67b4] hover:shadow-md'
          }`}
      >
          <div className="flex items-center space-x-2 sm:space-x-3 justify-center md:justify-start">
              {/* Икона - h-6 w-6 -> h-5 w-5 sm:h-6 sm:w-6 */}
              {React.cloneElement(icon as React.ReactElement, { className: 'h-5 w-5 sm:h-6 sm:w-6 text-[#075994]' })}
              {/* Текст - text-lg -> text-sm sm:text-lg */}
              <h3 className="text-sm sm:text-lg font-semibold text-[#075994] text-center md:text-left">{title}</h3>
              {/* Check икона - h-5 w-5 -> h-4 w-4 sm:h-5 sm:w-5 */}
              {selectedMethod === method && <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-[#30e8b0]" />}
          </div>
      </div>
  );

  // Визуализация на формите за плащане (С РЕСПОНСИВНОСТ)
  const renderPaymentForm = () => {
    switch (selectedMethod) {
      case 'Bank Card':
        return (
          <form onSubmit={handleSimulatePayment} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              
              {/* Input за Номер на картата с динамично лого и хендлър */}
              <div className="relative col-span-2">
                  <input
                    type="text"
                    placeholder="Номер на картата (16 цифри)"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    // ⭐ РЕСПОНСИВНОСТ: text-sm sm:text-base
                    className={`w-full p-3 text-sm sm:text-base border rounded-lg focus:ring-[#3533cd] focus:border-[#3533cd] pr-12 transition-colors ${
                        (cardType === 'Unknown' || (cardType === 'Incomplete' && cardNumber.length > 0)) ? 'border-red-400' : 'border-gray-300'
                    }`}
                    maxLength={19}
                    required
                  />
                  {cardLogo && (
                      <img
                          src={cardLogo}
                          alt={cardType}
                          // h-6 -> h-5 sm:h-6
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 sm:h-6"
                          draggable="false"
                      />
                  )}
              </div>
              
              {/* Input за Име на картодържателя с хендлър */}
              <input
                type="text"
                placeholder="ИМЕ НА КАРТОДЪРЖАТЕЛЯ"
                value={cardHolder}
                onChange={handleCardHolderChange}
                // text-sm sm:text-base
                className="col-span-2 p-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-[#3533cd] focus:border-[#3533cd] uppercase tracking-wider"
                required
              />
              
              {/* Input за Изтичане с хендлър за автоматично '/' */}
              <input
                type="text"
                placeholder="Изтича на (ММ/ГГ)"
                value={expiry}
                onChange={handleExpiryChange}
                // text-sm sm:text-base
                className="p-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-[#3533cd] focus:border-[#3533cd]"
                maxLength={5}
                required
              />
              
              <input
                type="text"
                placeholder="CVV/CVC"
                value={cvv}
                onChange={(e) => setCvv(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                // text-sm sm:text-base
                className="p-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-[#3533cd] focus:border-[#3533cd]"
                maxLength={4}
                required
              />
            </div>
             <button type="submit" className="hidden" aria-hidden="true" />
          </form>
        );

      case 'Revolut':
        // ... (останалите форми без промяна)
        return (
          <form onSubmit={handleSimulatePayment} className="space-y-4">
            <input
              type="text"
              placeholder="Revolut Email/Телефонен номер"
              value={revolutLogin}
              onChange={(e) => setRevolutLogin(e.target.value)}
              // text-sm sm:text-base
              className="w-full p-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-[#3533cd] focus:border-[#3533cd]"
              required
            />
             <button type="submit" className="hidden" aria-hidden="true" />
          </form>
        );

      case 'Google/Apple Pay':
        return (
          // p-4 sm:p-6
          <div className="text-center p-4 sm:p-6 bg-blue-50 rounded-lg border border-blue-200">
            {/* text-sm sm:text-base */}
            <p className="text-sm sm:text-base text-gray-700 mb-4 font-medium">
              Изкуствено плащане през **{selectedMethod}**. Ще бъде използван Вашият имейл **({buyerEmail})** за потвърждение.
            </p>
            {/* text-xs sm:text-sm */}
            <p className="text-xs sm:text-sm text-gray-500">
              Натиснете бутона "ПЛАТИ" по-долу, за да завършите транзакцията.
            </p>
          </div>
        );

      default:
        return null;
    }
  };
  
// АДАПТАЦИЯ: Обща валидация за бутона за плащане (с корекция за Google/Apple Pay)
  const isPaymentButtonDisabled = isProcessing || (
      // 1. Проверява дали избраният метод е един от тези, които изискват валидна форма:
      (selectedMethod === 'Bank Card' && !isCardFormValid) ||
      (selectedMethod === 'Revolut' && !isRevolutFormValid) ||
      (
          selectedMethod !== 'Bank Card' && 
          selectedMethod !== 'Revolut' && 
          selectedMethod !== 'Google/Apple Pay' // Трябва да изключиш всички методи, които не са избрани
      )
  ) || !agreedToTerms || !agreedToPrivacy || !agreedToShipping;

  return (
    // flex items-center justify-center, за да центрира съдържанието
    <div className="min-h-screen bg-gradient-to-r from-[#000000] via-[#3533cd] to-[#075994] pb-10 flex items-center justify-center">
      {/* px-4 sm:px-6 lg:px-8 - вече е добре */}
      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12">
        {/* p-6 md:p-8 lg:p-12 */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-2xl p-6 md:p-8 lg:p-12">
          
          {/* text-2xl md:text-3xl */}
          <h1 className="text-2xl md:text-3xl font-bold text-[#075994] mb-2 border-b pb-2">Завършване на поръчката</h1>
          
          {/* text-xs sm:text-sm md:text-base, икона w-3 h-3 sm:w-4 sm:h-4 */}
          <p className="text-xs sm:text-sm md:text-base text-red-600 mb-6 flex items-center">
            <Lock className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
            ВНИМАНИЕ!! СИСТЕМАТА ОЩЕ Е В ТЕСТОВ РЕЖИМ И НЕ ПРИЕМА ТРАНЗАКЦИИ! МОЛЯ, НЕ ВЪВЕЖДАЙТЕ РЕАЛНИ ДАННИ!
          </p>

          {/* 1. Резюме на Поръчката */}
          {/* p-4 sm:p-5 */}
          <div className="p-4 sm:p-5 bg-[#f8fafb] rounded-xl border border-gray-200 mb-8">
            {/* text-lg md:text-xl */}
            <h2 className="text-lg md:text-xl font-semibold text-[#3533cd] mb-3">Вашата поръчка</h2>
            {/* text-sm md:text-base */}
            <div className="space-y-2 text-sm md:text-base text-gray-700">
                <p className="flex justify-between items-center">
                    <span className="font-medium">Събитие:</span>
                    <span className="font-bold text-[#075994] text-right">{eventTitle}</span>
                </p>
                <p className="flex justify-between items-center">
                    <span className="font-medium">Брой билети:</span>
                    <span className="font-bold">{quantity}</span>
                </p>
                {/*text-xl md:text-2xl */}
                <p className="flex justify-between items-center text-xl md:text-2xl font-bold border-t pt-2 mt-2">
                    <span className="text-[#075994]">Обща сума:</span>
                    {/* ⭐ АДАПТАЦИЯ: Използваме formatPriceDual */}
                    <span className="text-[#30e8b0]">{totalAmountFormatted}</span>
                </p>
                {/* ⭐ НОВО: Законово изискване - пояснение за курса */}
                <p className="flex justify-between items-center text-xs md:text-sm text-gray-500 border-t pt-2">
                    <span className="font-medium">Курс за превалутиране:</span>
                    <span className="font-bold">1 € = {EURO_EXCHANGE_RATE} лв.</span>
                </p>
                {/*text-xs md:text-sm */}
                <p className="text-xs md:text-sm text-gray-500 text-right">Поръчка №: {orderId}</p>
            </div>
          </div>

          {/* 2. Избор на Метод */}
          {/*text-lg md:text-xl */}
          <h2 className="text-lg md:text-xl font-semibold text-[#075994] mb-4">Избери метод на плащане</h2>
          
          {/*grid-cols-1 md:grid-cols-3 - запазено е добре */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <PaymentCard
                  icon={<CreditCard />}
                  title="Банков превод"
                  method="Bank Card"
              />
              <PaymentCard
                  icon={<Wallet />}
                  title="Revolut"
                  method="Revolut"
              />
              <PaymentCard
                  icon={<Apple />}
                  title="Google / Apple Pay"
                  method="Google/Apple Pay"
              />
          </div>

          {/* 3. Форма за Въвеждане */}
          {/*p-5 md:p-6 */}
          <div className="p-5 md:p-6 border border-[#075994] rounded-xl bg-[#f0f4ff] mb-8">
              {/*text-base md:text-lg */}
              <h3 className="text-base md:text-lg font-semibold text-[#3533cd] mb-4">Данни на вашата карта</h3>
              
              {renderPaymentForm()}

              {paymentError && (
                <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                  {/*text-xs sm:text-sm */}
                  <p className="text-xs sm:text-sm font-medium">{paymentError}</p>
                </div>
              )}
          </div>
          
          {/* АДАПТАЦИЯ: Добавяме задължителните чекбоксове тук */}
          <div className="mt-6 space-y-3 mb-6">
            <label className="flex items-start sm:items-center text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="h-4 w-4 text-[#3533cd] focus:ring-[#30e8b0] border-gray-300 rounded mt-1 sm:mt-0 flex-shrink-0"
              />
              <span className="ml-2">
                Прочетох и се съгласявам с <a href="https://eventszvision.bg/terms-and-conditions" target="_blank" rel="noopener noreferrer" className="font-medium text-[#075994] hover:underline">Общите условия за ползване</a>.
              </span>
            </label>
            <label className="flex items-start sm:items-center text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedToPrivacy}
                onChange={(e) => setAgreedToPrivacy(e.target.checked)}
                className="h-4 w-4 text-[#3533cd] focus:ring-[#30e8b0] border-gray-300 rounded mt-1 sm:mt-0 flex-shrink-0"
              />
              <span className="ml-2">
                Прочетох и се съгласявам с <a href="https://eventszvision.bg/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-medium text-[#075994] hover:underline">Политиката за защита на личните данни</a>.
              </span>
            </label>
            <label className="flex items-start sm:items-center text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedToShipping}
                onChange={(e) => setAgreedToShipping(e.target.checked)}
                className="h-4 w-4 text-[#3533cd] focus:ring-[#30e8b0] border-gray-300 rounded mt-1 sm:mt-0 flex-shrink-0"
              />
              <span className="ml-2">
                Прочетох и се съгласявам с <a href="https://eventszvision.bg/shipping-policy" target="_blank" rel="noopener noreferrer" className="font-medium text-[#075994] hover:underline">Политика за доставяне</a> и <a href="https://eventszvision.bg/refund-policy" target="_blank" rel="noopener noreferrer" className="font-medium text-[#075994] hover:underline">връщане на билети</a>.
              </span>
            </label>
          </div>

          {/* 4. Бутон за Плащане (Общ за всички форми/симулации) */}
          <div className="mt-6">
            <button
              onClick={handleSimulatePayment}
              disabled={isPaymentButtonDisabled}
              //py-3 text-base md:py-4 md:text-lg
              className={`w-full py-3 text-base md:py-4 md:text-lg rounded-xl font-bold shadow-lg transition-all duration-300 transform 
                ${isPaymentButtonDisabled
                  ? 'bg-gray-400 text-gray-700 cursor-not-allowed'
                  : 'bg-[#30e8b0] text-[#075994] hover:scale-[1.01] hover:bg-[#6e67b4] hover:text-[#30e8b0]'
                }`}
            >
              {isProcessing
                ? <div className="flex items-center justify-center"><RotateCcw className="animate-spin mr-3 h-5 w-5" /> Обработка на плащането...</div>
                //  АДАПТАЦИЯ: Бутонът вече показва двойната цена
                : `Плати ${totalAmountFormatted}`}
            </button>
          </div>

          <div className="mt-6 text-center text-sm text-gray-500">
              <Link to="/z-experience/avtorski" className="inline-flex items-center text-[#075994] hover:underline mt-2">
                <CornerDownLeft className="w-4 h-4 mr-1"/> Откажи и се върни към събитията
              </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DemoPaymentScreen;