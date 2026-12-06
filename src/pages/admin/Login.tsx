import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../axiosConfig";
import Loader from "../../components/Loader";

interface LoginResponse {
  token: string;
  user: {
    id: string;
    username: string;
    isAdmin: boolean;
  };
}

interface CaptchaResponse {
  svg: string;
  token: string;
}

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaSvg, setCaptchaSvg] = useState<string>("");
  const [captchaToken, setCaptchaToken] = useState<string>("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  /* ============================================================
     ✅ NEW: ADMIN LOGIN = ALWAYS BG (NO GOOGLE TRANSLATE HERE)
     - ако някой е на /en/...login -> маха /en
     - заключва siteLang=bg
     - чисти googtrans cookie (all domains)
     - маха google banner iframe / skiptranslate
     ============================================================ */
  useEffect(() => {
    // 1) ако URL има /en отпред -> махаме го (логинът винаги е BG)
    if (window.location.pathname.startsWith("/en/")) {
      const fixed = window.location.pathname.replace(/^\/en/, "");
      window.location.replace(fixed || "/");
      return;
    }

    // 2) заключваме езика в localStorage
    try {
      localStorage.setItem("siteLang", "bg");
    } catch {
      // ignore
    }

    // 3) чистим googtrans cookie навсякъде
    try {
      const host = window.location.hostname;
      const parts = host.split(".");
      const baseDomain =
        parts.length > 2 ? "." + parts.slice(-2).join(".") : host;

      const expire = "expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;";

      document.cookie = "googtrans=; " + expire; // no domain
      document.cookie = "googtrans=; domain=" + host + "; " + expire; // host domain
      document.cookie = "googtrans=; domain=" + baseDomain + "; " + expire; // base domain
    } catch {
      // ignore
    }

    // 4) махаме банера/iframe + reset top
    const killGoogle = () => {
      const frames = document.querySelectorAll(
        "iframe.goog-te-banner-frame, iframe[id^='goog-te-banner-frame']"
      );
      frames.forEach((f) => f.parentNode && f.parentNode.removeChild(f));

      const skip = document.querySelector(".skiptranslate") as HTMLElement | null;
      if (skip) {
        skip.style.display = "none";
        skip.style.height = "0px";
      }

      document.documentElement.style.top = "0px";
      document.body.style.top = "0px";
      document.documentElement.style.marginTop = "0px";
      document.body.style.marginTop = "0px";
    };

    killGoogle();
    const intervalId = window.setInterval(killGoogle, 500);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);
  /* =========================== END NEW =========================== */

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0", { replace: true });
    } else {
      setLoading(false);
      fetchCaptcha();
    }
  }, [navigate]);

  const fetchCaptcha = async () => {
    try {
      setError("");
      setCaptchaSvg("");
      setCaptchaToken("");

      const res = await api.get<CaptchaResponse>("/auth/captcha", {
        withCredentials: true,
      });

      console.log("Captcha fetched:", res.data); // дебъг
      setCaptchaSvg(res.data.svg);
      setCaptchaToken(res.data.token);
    } catch (err) {
      console.error("Грешка при зареждане на captcha:", err);
      setError("Неуспешно зареждане на CAPTCHA. Опитай пак.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username || !password || !captchaInput) {
      setError("Моля, попълни всички полета и въведи кода от картинката");
      return;
    }

    if (!captchaToken) {
      setError("Липсва CAPTCHA токен. Моля, презареди.");
      return;
    }

    try {
      const res = await api.post<LoginResponse>(
        "/auth/login",
        {
          username,
          password,
          captchaInput,
          captchaToken,
        },
        { withCredentials: true }
      );

      localStorage.setItem("adminToken", res.data.token);
      navigate("/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0", { replace: true });
    } catch (err: any) {
      if (err.response && err.response.data?.message) {
        setError(err.response.data.message);
        setCaptchaInput("");
        fetchCaptcha(); // презареждане на CAPTCHA
      } else {
        setError("Грешка при влизане. Опитайте отново.");
      }
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      {/* ПРОМЯНА: Запазен е responsive padding-а (p-6 за мобилни, p-10 за десктоп) */}
      <div className="bg-white p-6 sm:p-10 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Вход</h2>
        {error && (
          <p className="mb-4 text-red-600 text-center font-medium">{error}</p>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 font-medium text-gray-700">Потребителско име</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium text-gray-700">Парола</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium text-gray-700">Докажи, че не си робот</label>
            {captchaSvg ? (
              // ПРОМЯНА: Върнат е абсолютно същият код за CAPTCHA-та от стария ти файл
              <div
                className="mb-2"
                dangerouslySetInnerHTML={{ __html: captchaSvg }}
              />
            ) : (
              <div className="mb-2 bg-gray-200 h-10 flex items-center justify-center rounded text-sm text-gray-600">
                Зареждане на CAPTCHA...
              </div>
            )}
            <input
              type="text"
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              placeholder="Въведи текста от картинката"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={fetchCaptcha}
              className="mt-2 text-blue-600 text-sm hover:underline font-medium"
            >
              Зареди нов текст
            </button>
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-colors shadow-md mt-4"
          >
            Влез
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;