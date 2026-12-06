import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";

function LangSync() {
  useEffect(() => {
    const path = window.location.pathname;
    const isEN = path === "/en" || path.startsWith("/en/");
    document.documentElement.lang = isEN ? "en" : "bg";
  }, []);

  return null;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HelmetProvider>
      <LangSync />
      <App />
    </HelmetProvider>
  </StrictMode>
);