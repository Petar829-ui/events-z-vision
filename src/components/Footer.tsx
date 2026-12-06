import { Phone, Mail, MapPin, Facebook, Instagram, Linkedin, Music2 } from 'lucide-react';
import { Link, useLocation } from "react-router-dom";

const Footer = () => {
  const { pathname } = useLocation();
  const isVigorPalPage = pathname === "/vigorpal" || pathname === "/en/vigorpal";

  return (
    <footer className="bg-gray-900 text-white relative z-[20]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div
          className={`grid grid-cols-1 gap-8 ${
            isVigorPalPage ? "lg:grid-cols-4" : "md:grid-cols-4"
          }`}
        >
          <div
            className={`col-span-1 ${
              isVigorPalPage ? "lg:col-span-2" : "md:col-span-2"
            }`}
          >
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-2xl font-inter font-bold">Events Z Vision | <span className='text-[#c1ff72]'>Next Generation Events</span></span>
            </div>
            <p className="text-gray-300 mb-6 leading-relaxed">
              Ние сме новото поколение създатели на събития – с душа, посока и визия. Създаваме преживявания, които доказват, че животът е красив, когато се споделя с готини хора, в правилната среда и по вълнуващ, автентичен и неподправен начин. В основата ни стоят новаторството, страстта и професионализмът.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://www.facebook.com/share/1EvZYx8e4S/?mibextid=wwXIfr"
                className="text-gray-400 hover:text-[#c1ff72] transition-colors"
                aria-label="Последвайте ни във Facebook" // <-- ЕТО ТУК
              >
                <Facebook className="h-6 w-6" />
              </a>
              <a
                href="https://www.instagram.com/eventszvision/"
                className="text-gray-400 hover:text-[#c1ff72] transition-colors"
                aria-label="Последвайте ни в Instagram" // <-- ЕТО ТУК
              >
                <Instagram className="h-6 w-6" />
              </a>
              <a
                href="https://www.linkedin.com/company/events-z-vision/"
                className="text-gray-400 hover:text-[#c1ff72] transition-colors"
                aria-label="Последвайте ни в LinkedIn" // <-- ЕТО ТУК
              >
                <Linkedin className="h-6 w-6" />
              </a>
              <a
                href="https://www.tiktok.com/@events_z_vision"
                className="text-gray-400 hover:text-[#c1ff72] transition-colors"
                aria-label="Последвайте ни в TikTok" // <-- ЕТО ТУК
              >
                <Music2 className="h-6 w-6" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Контакти</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-[#c1ff72]" />
                <span className="text-gray-300">+359 88 592 8422</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-[#c1ff72]" />
                <span className="text-gray-300">contact@eventszvision.bg</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-[#c1ff72]" />
                <span className="text-gray-300">София, yл. “Любляна” 47А 1619</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Услуги</h3>
            <ul className="space-y-2">
              <li><a href="korporativni-subitiya" className="text-gray-300 hover:text-[#c1ff72] transition-colors">Корпоративни събития</a></li>
              <li><a href="lichni-subitiya" className="text-gray-300 hover:text-[#c1ff72] transition-colors">Лични събития</a></li>
              <li><a href="z-experience" className="text-gray-300 hover:text-[#c1ff72] transition-colors">Z Experience събития</a></li>
              <li><a href="za-nas" className="text-gray-300 hover:text-[#c1ff72] transition-colors">За нас</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 mt-8 text-center">
          <p className="text-gray-400">
            © 2025 Events Z Vision. Всички права запазени.
          </p>
          <p className="text-gray-400">
            <Link to="/terms-and-conditions" className='hover:text-[#c1ff72]'>Общи условия за ползване</Link> | <Link to="/privacy-policy" className='hover:text-[#c1ff72]'>Политика за защита на личните данни</Link> | <Link to="/refund-policy" className='hover:text-[#c1ff72]'>Политика при анулиране и възстановяване на билети</Link> | <Link to="/shipping-policy" className='hover:text-[#c1ff72]'>Политика за доставка, изпращане на билети</Link>
          </p>

          {/* АДАПТАЦИЯ: Логоа на Paysera, Visa и Mastercard (Изискване от Paysera) */}
          <div className="flex justify-center items-center space-x-4 mt-6">
            <img
              src="/images/payments/paysera.svg"
              alt="Paysera Accepted"
              className="h-4"
              draggable="false"
            />
            <img
              src="/images/payments/visa.svg"
              alt="Visa Accepted"
              className="h-4"
              draggable="false"
            />
            <img
              src="/images/payments/mastercard.svg"
              alt="Mastercard Accepted"
              className="h-4"
              draggable="false"
            />
          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;
