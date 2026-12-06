import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  // Нормализираме /en и /en/... до реалния "bg" път,
  // за да не правим излишни ефекти само заради префикса.
  const normalizedPathname =
    pathname === "/en"
      ? "/"
      : pathname.startsWith("/en/")
      ? pathname.replace(/^\/en/, "")
      : pathname;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [normalizedPathname]);

  return null;
}