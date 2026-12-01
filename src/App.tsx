import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import "./App.css";

import Header from "./components/Header";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import Brands from "./pages/Brands";
import About from "./pages/About";
import Login from "./pages/Login";
import Favorites from "./pages/Favorites";
import Cart from "./pages/Cart";
import ProductDetails from "./pages/ProductDetails";
import Account from "./pages/Account";

import "./components_css/Products.css";
import "./pages_css/Login.css";
import "./pages_css/About.css";
import "./pages_css/Brands.css";
import "./pages_css/Cart.css";
import "./pages_css/Account.css";
import "./components_css/ProductDetails.css";

interface ToastData {
  message: string;
  type: "success" | "error";
}

// SEO-настройки публичных страниц
const seoData: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Chronos & Co — премиальные часы",
    description:
      "Коллекция премиальных часов от ведущих мировых брендов в Chronos & Co.",
  },
  "/catalog": {
    title: "Каталог часов — Chronos & Co",
    description:
      "Выберите премиальные часы в каталоге Chronos & Co. Модели от известных мировых брендов.",
  },
  "/brands": {
    title: "Бренды часов — Chronos & Co",
    description:
      "Познакомьтесь с брендами премиальных часов, представленными в Chronos & Co.",
  },
  "/about": {
    title: "О компании — Chronos & Co",
    description:
      "Узнайте больше об интернет-магазине Chronos & Co и нашей коллекции премиальных часов.",
  },
};

// Создание или обновление meta-тега
function setMetaTag(
  attribute: "name" | "property",
  key: string,
  content: string
) {
  let tag = document.querySelector(
    `meta[${attribute}="${key}"]`
  ) as HTMLMetaElement | null;

  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }

  tag.content = content;
}

// Создание или обновление canonical
function setCanonical(url: string) {
  let tag = document.querySelector(
    'link[rel="canonical"]'
  ) as HTMLLinkElement | null;

  if (!tag) {
    tag = document.createElement("link");
    tag.rel = "canonical";
    document.head.appendChild(tag);
  }

  tag.href = url;
}

// Компонент управления SEO-метатегами
function PageSEO() {
  const { pathname } = useLocation();

  useEffect(() => {
    const isPrivate = [
      "/login",
      "/account",
      "/favorites",
      "/cart",
    ].includes(pathname);

    const isProduct = pathname.startsWith("/catalog/");

    const page = seoData[pathname];

    let title =
      page?.title ?? "Премиальные часы — Chronos & Co";

    let description =
      page?.description ??
      "Откройте коллекцию премиальных часов в интернет-магазине Chronos & Co.";

    if (isProduct) {
      title = "Часы — Chronos & Co";
      description =
        "Информация о модели премиальных часов в каталоге Chronos & Co.";
    }

    if (isPrivate) {
      title = "Личный раздел — Chronos & Co";
      description =
        "Личный раздел интернет-магазина Chronos & Co.";
    }

    // Основной адрес страницы
    const canonicalUrl = new URL(
      pathname,
      window.location.origin
    ).href;

    // Заголовок страницы
    document.title = title;

    // Meta Description
    setMetaTag("name", "description", description);

    // Правила индексации
    setMetaTag(
      "name",
      "robots",
      isPrivate ? "noindex, nofollow" : "index, follow"
    );

    // Open Graph
    setMetaTag("property", "og:title", title);
    setMetaTag("property", "og:description", description);
    setMetaTag("property", "og:type", "website");
    setMetaTag("property", "og:url", canonicalUrl);
    setMetaTag("property", "og:site_name", "Chronos & Co");
    setMetaTag("property", "og:locale", "ru_RU");

    // Canonical
    setCanonical(canonicalUrl);
  }, [pathname]);

  return null;
}

function App() {
  const [toast, setToast] = useState<ToastData | null>(null);

  useEffect(() => {
    function handleToast(event: Event) {
      const customEvent = event as CustomEvent<ToastData>;
      setToast(customEvent.detail);
    }

    window.addEventListener("app-toast", handleToast);

    return () => {
      window.removeEventListener("app-toast", handleToast);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <BrowserRouter>
      <PageSEO />

      <div className="app-layout">
        <Header />

        {toast && (
          <div className={`app-toast ${toast.type}`}>
            <span className="toast-icon">
              {toast.type === "success" ? "✓" : "!"}
            </span>
            {toast.message}
          </div>
        )}

        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/catalog/:id" element={<ProductDetails />} />
            <Route path="/brands" element={<Brands />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login />} />
            <Route path="/account" element={<Account />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/cart" element={<Cart />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;