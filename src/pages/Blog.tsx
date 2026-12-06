import React from "react";
import { Calendar, User, ArrowRight, Tag, Clock, PackageX, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../axiosConfig";

const Blog = () => {
  const [posts, setPosts] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedCategory, setSelectedCategory] = React.useState("Всички");
  // ДОБАВЕНО: Стейт за модала
  const [modalImage, setModalImage] = React.useState<string | null>(null);
  const navigate = useNavigate();

  const formatDate = (isoDate: string) => {
    const date = new Date(isoDate);
    return date.toLocaleDateString("bg-BG", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  React.useEffect(() => {
    const loadPosts = async () => {
      try {
        const res = await api.get("/posts");
        const data: any = res.data;
        const postsArray = Array.isArray(data) ? data : data.posts || [];

        const enhancedData = postsArray.map((post: any) => ({
          ...post,
          readTime: post.readTime || "5 мин. четене",
          author: post.author || "Анонимен",
        }));
        setPosts(enhancedData);
      } catch (err) {
        console.error("Грешка при зареждане на блоговете:", err);
      } finally {
        setLoading(false);
      }
    };
    loadPosts();
  }, []);

  const categories = [
    "Всички",
    ...Array.from(new Set(posts.map(post => post.category).filter(Boolean))),
  ];

  const filteredPosts =
    selectedCategory === "Всички"
      ? posts
      : posts.filter(post => post.category === selectedCategory);

  // Функция за почистване на excerpt
  const cleanExcerpt = (text: string) => {
    if (!text) return "";
    let cleaned = text.replace(/<[^>]*>/g, "");
    cleaned = cleaned.replace(/&nbsp;/g, " ");
    // 🔥 ФИКС ЗА ГРОЗНИТЕ СИМВОЛИ: Превръща &amp; в &
    cleaned = cleaned.replace(/&amp;/g, "&"); 
    cleaned = cleaned.replace(/\s+/g, " ").trim();
    return cleaned;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#075994]">
        <p className="text-lg text-gray-100">Зареждане на блоговете...</p>
      </div>
    );
  }

  // Дефинираме постовете тук, за да ги ползваме по-долу
  const featuredPost = filteredPosts[0];
  const otherPosts = filteredPosts.slice(1);

  // --- КЛЮЧОВАТА ПРОМЯНА ---
  // 1. Проверяваме дали сме на "Всички"
  const isAllCategory = selectedCategory === "Всички";

  // --- НОВА ЛОГИКА ЗА "УМЕН" ГРИД (МАКС 3 КОЛОНИ) ---
  const numOthers = otherPosts.length;
  let otherPostsGridClass = "grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 "; // Базови класове

  if (!isAllCategory) {
    // Ако е избрана категория
    const numFiltered = filteredPosts.length;
    if (numFiltered === 1) {
      otherPostsGridClass += "lg:grid-cols-1 lg:max-w-lg mx-auto"; // 1 статия -> центрирана
    } else if (numFiltered === 2) {
      otherPostsGridClass += "lg:grid-cols-2 lg:max-w-4xl mx-auto"; // 2 статии -> центрирани
    } else {
      otherPostsGridClass += "lg:grid-cols-3"; // 3+ статии -> МАКС 3 колони
    }
  } else {
    // Ако сме на "Всички"
    if (numOthers === 1) {
      otherPostsGridClass += "lg:grid-cols-1 lg:max-w-lg mx-auto";
    } else if (numOthers === 2) {
      otherPostsGridClass += "lg:grid-cols-2 lg:max-w-4xl mx-auto";
    } else { // 3 or more
      otherPostsGridClass += "lg:grid-cols-3"; // 3+ статии -> МАКС 3 колони
    }
  }
  // --- КРАЙ НА "УМЕН" ГРИД ЛОГИКАТА ---

  // --- НОВА ЛОГИКА ЗА ПОКАЗВАНЕ НА ФИЛТРИТЕ ---
  const uniqueCategoryCount = categories.length - 1; // -1, защото махаме "Всички"
  const showFilters = posts.length > 1 && uniqueCategoryCount > 1;
  // --- КРАЙ НА ЛОГИКА ФИЛТРИ ---


  // 2. Създаваме компонент за "малката" карта, за да не повтаряме код
  const PostCard: React.FC<{ post: any }> = ({ post }) => (
    <article
      key={post._id}
      className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 font-inter flex flex-col"
    >
      <div className="relative overflow-hidden group">
        {/* ВЪРНАТО КЪМ ОРИГИНАЛА: h-48 sm:h-56 object-cover за малките карти */}
        <img
          src={post.image}
          alt={post.title}
          onClick={() => setModalImage(post.image)}
          className="w-full h-48 sm:h-56 object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex space-x-2">
          <span className="bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs font-medium pointer-events-none">
            {post.category}
          </span>
        </div>
      </div>
      <div className="p-4 sm:p-6 flex flex-col flex-grow">
        <div className="flex items-center text-xs text-gray-500 mb-3 space-x-3 sm:space-x-4 flex-nowrap">
          <div className="flex items-center whitespace-nowrap flex-none">
            <Calendar className="h-3 w-3 mr-1 text-[#3b84b6]" />
            <span>{formatDate(post.date)}</span>
          </div>
          <div className="flex items-center whitespace-nowrap flex-grow min-w-0">
            <User className="h-3 w-3 mr-1 text-[#3b84b6]" />
            <span className="truncate">{post.author}</span>
          </div>
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 sm:mb-3 line-clamp-2">
          {post.title}
        </h3>
        <p className="text-sm md:text-base text-gray-600 mb-4 line-clamp-3 sm:line-clamp-4 flex-grow">
          {cleanExcerpt(post.excerpt)}
        </p>
        <div className="mt-auto pt-3 border-t flex justify-between items-center">
          <div className="flex items-center text-xs sm:text-sm text-gray-500 whitespace-nowrap">
            <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-1 text-[#3b84b6]" />
            <span>{post.readTime}</span>
          </div>
          <button
            onClick={() => navigate(`/blog/${post.slug || post.numericId}`)}
            className="inline-flex items-center text-[#3b84b6] hover:text-[#075994] font-inter font-medium text-sm transition-colors"
          >
            Прочетете повече <ArrowRight className="ml-1 h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );


  return (
    <div className="bg-[#075994] min-h-screen pb-10 sm:pb-12 relative">
      
      {/* 🔥 ДОБАВЕНО: Модал за цял екран снимка */}
      {modalImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 p-4 md:p-8 backdrop-blur-sm transition-opacity"
          onClick={() => setModalImage(null)} 
        >
          <button 
            onClick={() => setModalImage(null)}
            className="absolute top-4 right-4 md:top-8 md:right-8 text-white hover:text-[#c1ff72] transition-colors bg-black bg-opacity-50 p-2 rounded-full"
          >
            <X className="w-6 h-6 md:w-8 md:h-8" />
          </button>
          <img 
            src={modalImage} 
            alt="Full screen preview" 
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()} 
          />
        </div>
      )}

      {/* Header секцията - НЕ Е ПИПНАТА */}
      <section className="relative isolate overflow-hidden w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] min-h-[40vh] sm:min-h-[60vh] md:min-h-[80vh] flex items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center -z-10 pointer-events-none"
          style={{
            backgroundImage: "url('/images/main/website B1 design EZV.svg')",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10 sm:pt-16 sm:pb-16 md:pt-24 md:pb-24">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-poppins font-semibold text-[#c1ff72] mb-8 sm:mb-12 md:mb-24">
              Блог
            </h1>
            <p className="text-lg sm:text-xl md:text-3xl font-playfair font-semibold text-white max-w-7xl mx-auto px-2">
              Събитията не свършват, когато светлините изгаснат – те остават като
              вдъхновение, идеи и истории. В нашия блог споделяме най-новите
              тенденции в организацията на събития, практични съвети за успешни
              корпоративни и лични формати, както и задкулисни моменти от нашата
              индустрия.
            </p>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-12">
        {posts.length === 0 ? (
          /* Съобщение, ако НЯМА никакви постове */
          <div className="flex flex-col items-center justify-center py-20 sm:py-32 bg-[#075994] text-white">
            <PackageX className="w-16 h-16 sm:w-20 sm:h-20 text-[#c1ff72] mb-6" />
            <h2 className="text-2xl sm:text-3xl font-poppins font-semibold mb-3">
              Очаквайте включване в най-скоро време!
            </h2>
            <p className="text-base sm:text-lg text-gray-200 text-center max-w-xl">
              Все още няма качени статии в блога. Работим усилено, за да споделим
              с вас най-новите тенденции и съвети от света на събитията.
            </p>
          </div>
        ) : (
          <>
            {/* Филтри (ПОКАЗВАТ СЕ УСЛОВНО) */}
            {showFilters && (
              <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-10 sm:mb-12">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-1 sm:px-6 sm:py-2 rounded-full text-xs sm:text-sm font-inter font-medium transition-colors ${
                      selectedCategory === category
                        ? "bg-[#1f6da8] text-white"
                        : "bg-gray-100 text-gray-600 hover:text-[#c1ff72] hover:bg-[#1f6da8]"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}

            {/* Съобщение, ако филтърът не върне нищо (и филтрите се показват) */}
            {filteredPosts.length === 0 && showFilters && (
              <p className="text-lg text-gray-100 text-center mt-8">
                Няма статии в избраната категория.
              </p>
            )}

            {/* 3. УСЛОВНО РЕНДИРАНЕ */}
            {isAllCategory ? (
              /* АКО СМЕ НА "ВСИЧКИ" */
              <>
                {/* 1. "Featured" Пост (Най-новият) */}
                {featuredPost && (
                  <article 
                    key={featuredPost._id}
                    className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 font-inter flex flex-col md:flex-row mb-12"
                  >
                    {/* Снимка (Featured) */}
                    <div className="relative md:w-1/2 lg:w-3/5 overflow-hidden group">
                      {/* 🔥 ПРОМЯНА ЗА ГОЛЯМАТА СНИМКА: aspect-video + object-cover. Няма да се мачка, няма да става гигантска! */}
                      <img
                        src={featuredPost.image}
                        alt={featuredPost.title}
                        onClick={() => setModalImage(featuredPost.image)} 
                        className="w-full aspect-video object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex space-x-2">
                        <span className="bg-[#1f6da8] text-white px-2 py-1 sm:px-3 sm:py-1.5 rounded text-xs sm:text-sm font-medium pointer-events-none">
                          {posts.length > 1 ? "Най-новото" : featuredPost.category}
                        </span>
                      </div>
                    </div>

                    {/* Съдържание на "Featured" поста */}
                    <div className="p-4 sm:p-6 md:p-8 flex flex-col justify-center md:w-1/2 lg:w-2/5"> 
                      {/* Мета (Mobile: text-xs, Desktop: md:text-sm) */}
                      <div className="flex items-center text-xs md:text-sm text-gray-500 mb-3 md:mb-4 space-x-3 sm:space-x-4">
                        <div className="flex items-center whitespace-nowrap">
                          <Calendar className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-1.5 text-[#3b84b6]" />
                          <span>{formatDate(featuredPost.date)}</span>
                        </div>
                        <div className="flex items-center whitespace-nowrap">
                          <User className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-1.5 text-[#3b84b6]" />
                          <span className="truncate">{featuredPost.author}</span>
                        </div>
                      </div>

                      {/* Заглавие (Mobile: text-lg/sm:text-xl, Desktop: md:text-2xl/lg:text-3xl) */}
                      <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 md:mb-4 line-clamp-3">
                        {featuredPost.title}
                      </h3>
                      
                      <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6 line-clamp-3 md:line-clamp-4 flex-grow"> 
                        {cleanExcerpt(featuredPost.excerpt)}
                      </p>

                      {/* Бутон (Mobile: text-sm/h-4, Desktop: md:text-base/h-5) */}
                      <div className="mt-auto pt-3 md:pt-4 border-t flex justify-between items-center">
                        <div className="flex items-center text-xs sm:text-sm text-gray-500 whitespace-nowrap">
                          <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-1 md:mr-1.5 text-[#3b84b6]" />
                          <span>{featuredPost.readTime}</span>
                        </div>
                        <button
                          onClick={() => navigate(`/blog/${featuredPost.slug || featuredPost.numericId}`)}
                          className="inline-flex items-center text-[#3b84b6] hover:text-[#075994] font-inter font-medium text-sm md:text-base transition-colors"
                        >
                          Прочетете повече <ArrowRight className="ml-1 md:ml-1.5 h-4 w-4 md:h-5 md:w-5" />
                        </button>
                      </div>
                    </div>
                  </article>
                )}

                {/* 2. "Останалите" Постове (в грид) */}
                {otherPosts.length > 0 && (
                  <>
                    {/* Разделител */}
                    <h2 className="text-2xl sm:text-3xl font-poppins font-semibold text-white mb-6 sm:mb-8 border-b border-gray-500 pb-3 sm:pb-4">
                      Още статии
                    </h2>
                    
                    {/* ТУК Е "УМНИЯТ" ГРИД (Макс 3) */}
                    <div className={otherPostsGridClass}>
                      {otherPosts.map(post => (
                        <PostCard key={post._id} post={post} />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              /* АКО СМЕ НА ИЗБРАНА КАТЕГОРИЯ */
              <>
                {/* НОВОТО Заглавие на Категорията */}
                <h2 className="text-2xl sm:text-3xl font-poppins font-semibold text-white mb-6 sm:mb-8 border-b border-gray-500 pb-3 sm:pb-4">
                  Всички статии от категория "{selectedCategory}":
                </h2>
                
                {/* ТУК Е "УМНИЯТ" ГРИД ЗА ФИЛТРИРАНИТЕ (Макс 3) */}
                <div className={otherPostsGridClass}>
                  {filteredPosts.map(post => (
                    <PostCard key={post._id} post={post} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Blog;