import React, { Suspense, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { PageProvider } from "./components/PageContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";

// --- Fallback компонент за зареждане ---
const LazyLoader = () => (
  <div className="w-full h-screen flex items-center justify-center bg-[#075994]">
    <h1 className="text-2xl font-poppins font-semibold text-white">
      Зареждане...
    </h1>
  </div>
);

// --- Публични страници ---
import Home from "./pages/Home";

// ВСИЧКИ ОСТАНАЛИ страници
const Services = React.lazy(() => import("./pages/Services"));
const About = React.lazy(() => import("./pages/About"));
const Portfolio = React.lazy(() => import("./pages/Portfolio"));
const Blog = React.lazy(() => import("./pages/Blog"));
const SinglePost = React.lazy(() => import("./pages/SinglePost"));
const Partnerships = React.lazy(() => import("./pages/Partnerships"));
const Contacts = React.lazy(() => import("./pages/Contacts"));
const Inquiry = React.lazy(() => import("./pages/Inquiry"));
const Corporate = React.lazy(() => import("./pages/Corporate"));
const Teambuildings = React.lazy(() => import("./pages/Teambuildings"));
const Company = React.lazy(() => import("./pages/Company"));
const Conferences = React.lazy(() => import("./pages/Conferences"));
const Training = React.lazy(() => import("./pages/Training"));
const Entertainment = React.lazy(() => import("./pages/Entertainment"));
const MixedTeambuildings = React.lazy(() => import("./pages/MixedTeambuildings"));
const Weddings = React.lazy(() => import("./pages/Weddings"));
const Personal = React.lazy(() => import("./pages/Personal"));
const PersonalCelebrations = React.lazy(() => import("./pages/PersonalCelebrations"));
const ZExperience = React.lazy(() => import("./pages/ZExperience"));
const AuthorsZ = React.lazy(() => import("./pages/AuthorsZ"));
const EventGallery = React.lazy(() => import("./pages/EventGallery"));
const Personalized = React.lazy(() => import("./pages/Personalized"));
const Product = React.lazy(() => import("./pages/Product"));
const Delivery = React.lazy(() => import("./pages/Delivery"));
const Generalterms = React.lazy(() => import("./pages/Generalterms"));
const Politics = React.lazy(() => import("./pages/Politics"));
const Politicsfor = React.lazy(() => import("./pages/Politicsfor"));
const VigorPal = React.lazy(() => import("./pages/VigorPal"));
const DemoPaymentScreen = React.lazy(() => import("./pages/DemoPaymentScreen"));
const Success = React.lazy(() => import("./pages/Success"));
const Cancel = React.lazy(() => import("./pages/Cancel"));
const Checkout = React.lazy(() => import("./pages/Checkout"));
const NotFound = React.lazy(() => import("./pages/NotFound"));

// --- Админ страници ---
const Login = React.lazy(() => import("./pages/admin/Login"));
const Dashboard = React.lazy(() => import("./pages/admin/Dashboard"));
const Blogs = React.lazy(() => import("./pages/admin/Blogs"));
const NewBlog = React.lazy(() => import("./pages/admin/NewBlog"));
const EditBlog = React.lazy(() => import("./pages/admin/EditBlog"));
const Messages = React.lazy(() => import("./pages/admin/Messages"));
const AdminLayout = React.lazy(() => import("./pages/admin/AdminLayout"));
const Check = React.lazy(() => import("./pages/admin/Check"));
const EventReport = React.lazy(() => import("./pages/admin/EventReport"));
const GlobalAnalytics = React.lazy(() => import("./pages/admin/GlobalAnalytics"));

// Нови импорти за събития и транзакции
const Events = React.lazy(() => import("./pages/admin/Events"));
const CreateEvent = React.lazy(() => import("./pages/admin/CreateEvent"));
const EditEvent = React.lazy(() => import("./pages/admin/EditEvent"));
const Transactions = React.lazy(() => import("./pages/admin/Transactions"));

// Партньори (админ)
const AdminPartnerships = React.lazy(
  () => import("./pages/admin/partnerships/Partnerships")
);
const AddPartner = React.lazy(() => import("./pages/admin/partnerships/AddPartner"));
const CreateCategory = React.lazy(
  () => import("./pages/admin/partnerships/CreateCategory")
);
const EditPartner = React.lazy(
  () => import("./pages/admin/partnerships/EditPartner")
);
const Categories = React.lazy(() => import("./pages/admin/partnerships/Categories"));
const EditCategory = React.lazy(
  () => import("./pages/admin/partnerships/EditCategory")
);
const Requests = React.lazy(() => import("./pages/admin/partnerships/Requests"));

const AdminNoTranslate = ({ children }: { children: React.ReactNode }) => (
  <div className="notranslate" translate="no">
    {children}
  </div>
);


function App() {
  // 🧨 Хак: чистим Google Translate банера + reset-ваме top/margin
  useEffect(() => {
    const removeGoogleJunk = () => {
      // махаме банера (iframe-то)
      const bannerFrame = document.querySelector<HTMLIFrameElement>(
        "iframe.goog-te-banner-frame, iframe[id^='goog-te-banner-frame']"
      );
      if (bannerFrame && bannerFrame.parentNode) {
        bannerFrame.parentNode.removeChild(bannerFrame);
      }

      // за всеки случай – нулираме top/margin, ако Google е бутнал body/html надолу
      document.body.style.top = "0px";
      document.documentElement.style.marginTop = "0px";
    };

    // пускаме веднага
    removeGoogleJunk();
    // и на всеки 1 секунда за известно време (докато е mount-нат App)
    const interval = window.setInterval(removeGoogleJunk, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  // ✅ Public routes reused за / и за /en
  const PublicShell = () => (
    <>
      <Header />
      <main className="app-container">
        <Suspense fallback={<LazyLoader />}>
          <Routes>
            {/* IMPORTANT: тук пътищата са RELATIVE, за да работят и под / и под /en */}
            <Route index element={<Home />} />

            <Route path="nashite-uslugi" element={<Services />} />
            <Route path="za-nas" element={<About />} />
            <Route path="portfolio" element={<Portfolio />} />
            <Route path="blog" element={<Blog />} />
            <Route path="blog/:id" element={<SinglePost />} />
            <Route path="partniorstva" element={<Partnerships />} />
            <Route path="kontakti" element={<Contacts />} />
            <Route path="zapitvane" element={<Inquiry />} />

            <Route path="korporativni-subitiya" element={<Corporate />} />
            <Route path="tiimbildingi" element={<Teambuildings />} />
            <Route path="firmeni-partita" element={<Company />} />
            <Route path="konferentsii" element={<Conferences />} />

            <Route path="tiimbildingi/obuchitelni" element={<Training />} />
            <Route path="tiimbildingi/razvlekatelni" element={<Entertainment />} />
            <Route path="tiimbildingi/smeseni" element={<MixedTeambuildings />} />

            <Route path="svatbi" element={<Weddings />} />
            <Route path="lichni-subitiya" element={<Personal />} />
            <Route path="lichni-praznici" element={<PersonalCelebrations />} />

            <Route path="z-experience" element={<ZExperience />} />
            <Route path="z-experience/avtorski" element={<AuthorsZ />} />
            <Route path="z-experience/avtorski/:slug" element={<AuthorsZ />} />
            <Route path="z-experience/avtorski/:slug/gallery" element={<EventGallery />} />
            <Route path="z-experience/avtorski/checkout" element={<Checkout />} />

            <Route path="payment/demo" element={<DemoPaymentScreen />} />
            <Route path="payment/success" element={<Success />} />
            <Route path="payment/cancel" element={<Cancel />} />

            <Route path="z-experience/personalizirani" element={<Personalized />} />
            <Route path="z-experience/produktovi-i-reklamni" element={<Product />} />

            <Route path="shipping-policy" element={<Delivery />} />
            <Route path="refund-policy" element={<Politics />} />
            <Route path="privacy-policy" element={<Politicsfor />} />
            <Route path="terms-and-conditions" element={<Generalterms />} />
            <Route path="vigorpal" element={<VigorPal />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );

  return (
    <Router>
      <ScrollToTop />
      <PageProvider>
        <Suspense fallback={<LazyLoader />}>
          <Routes>
            {/* ---------- АДМИН ЧАСТ ---------- */}
            <Route
              path="/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/login"
              element={
               <AdminNoTranslate>
                 <Login />
               </AdminNoTranslate>
              }
            />
            <Route
              path="/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/*"
              element={
                <AdminNoTranslate>
                  <AdminLayout />
                </AdminNoTranslate>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="blogs" element={<Blogs />} />
              <Route path="blogs/new" element={<NewBlog />} />
              <Route path="blogs/:id/edit" element={<EditBlog />} />
              <Route path="messages" element={<Messages />} />

              {/* Събития и транзакции */}
              <Route path="events" element={<Events />} />
              <Route path="events/create" element={<CreateEvent />} />
              <Route path="events/edit/:slug" element={<EditEvent />} />
              <Route path="events/transactions" element={<Transactions />} />
              <Route path="events/check-tickets" element={<Check />} />
              <Route path="events/tickets" element={<EventReport />} />
              <Route path="otchet" element={<GlobalAnalytics />} />

              {/* Партньори */}
              <Route path="partnerships" element={<AdminPartnerships />} />
              <Route path="partnerships/add" element={<AddPartner />} />
              <Route path="partnerships/createcategory" element={<CreateCategory />} />
              <Route path="partnerships/edit/:id" element={<EditPartner />} />
              <Route path="partnerships/categories" element={<Categories />} />
              <Route path="partnerships/categories/edit/:id" element={<EditCategory />} />
              <Route path="partnerships/requests" element={<Requests />} />
            </Route>

            {/* ---------- ПУБЛИЧНА ЧАСТ ---------- */}
            <Route path="/*" element={<PublicShell />} />

            {/* ✅ EN ПРЕФИКС: /en и /en/... */}
            <Route path="/en/*" element={<PublicShell />} />
          </Routes>
        </Suspense>
      </PageProvider>
    </Router>
  );
}

export default App;
