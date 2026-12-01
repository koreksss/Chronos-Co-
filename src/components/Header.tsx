import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../components_css/Header.css";

interface Client {
  ClientID: number;
  FirstName: string;
  LastName: string;
  Phone: string;
  Email: string;
}

interface CartItem {
  ProductID: number;
  Quantity: number;
}

interface CartUpdatedEvent extends CustomEvent {
  detail: {
    total?: number;
  };
}

const API_URL = import.meta.env.PROD ? "" : "http://localhost:5001";

function getSavedClient(): Client | null {
  try {
    const savedClient = localStorage.getItem("client");
    return savedClient ? JSON.parse(savedClient) : null;
  } catch {
    return null;
  }
}

function Header() {
  const [client, setClient] = useState<Client | null>(getSavedClient);
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const clientId = client?.ClientID;

  useEffect(() => {
    function updateClient() {
      const savedClient = getSavedClient();

      setClient(savedClient);

      if (!savedClient) {
        setCartCount(0);
      }
    }

    window.addEventListener("client-updated", updateClient);
    window.addEventListener("storage", updateClient);

    return () => {
      window.removeEventListener("client-updated", updateClient);
      window.removeEventListener("storage", updateClient);
    };
  }, []);

  // Получение количества товаров в корзине без изменения состояния.
  const fetchCartCount = useCallback(async (): Promise<number | null> => {
    if (!clientId) return null;

    try {
      const response = await fetch(
        `${API_URL}/api/cart/${clientId}`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error("Не удалось загрузить корзину");
      }

      const data: CartItem[] = await response.json();

      return data.reduce(
        (sum, item) => sum + Number(item.Quantity || 0),
        0
      );
    } catch (error) {
      console.error("Ошибка загрузки корзины:", error);
      return null;
    }
  }, [clientId]);

  // Загрузка количества товаров и обработка изменений корзины.
  useEffect(() => {
    let cancelled = false;

    async function updateCartCount() {
      const total = await fetchCartCount();

      if (!cancelled && total !== null) {
        setCartCount(total);
      }
    }

    void updateCartCount();

    function handleCartUpdated(event: Event) {
      const customEvent = event as CartUpdatedEvent;
      const total = customEvent.detail?.total;

      if (typeof total === "number") {
        setCartCount(total);
      } else {
        void updateCartCount();
      }
    }

    window.addEventListener("cart-updated", handleCartUpdated);

    return () => {
      cancelled = true;
      window.removeEventListener("cart-updated", handleCartUpdated);
    };
  }, [fetchCartCount]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <header className="site-header">
        <button
          className="mobile-menu-button"
          type="button"
          aria-label="Открыть меню"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <Link to="/" className="site-logo" onClick={closeMenu}>
          Chronos &amp; Co
        </Link>

        <nav className="site-nav">
          <Link to="/">Главная</Link>
          <Link to="/catalog">Каталог</Link>
          <Link to="/brands">Бренды</Link>
          <Link to="/about">О компании</Link>
        </nav>

        <div className="header-actions">
          <Link
            to="/favorites"
            title="Избранное"
            aria-label="Избранное"
            className="header-icon-link favorite-header-link"
          >
            ♡
          </Link>

          <Link
            to="/cart"
            title="Корзина"
            aria-label="Корзина"
            className="cart-header-link header-icon-link"
          >
            🛒
            {cartCount > 0 && (
              <span className="cart-count">{cartCount}</span>
            )}
          </Link>

          {client ? (
            <Link to="/account" className="login-button">
              {client.FirstName}
            </Link>
          ) : (
            <Link to="/login" className="login-button">
              Войти
            </Link>
          )}
        </div>
      </header>

      <div
        className={`mobile-menu-overlay ${menuOpen ? "visible" : ""}`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      <aside
        className={`mobile-menu-drawer ${menuOpen ? "open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <div className="mobile-menu-heading">
          <span>Меню</span>
          <button
            type="button"
            className="mobile-menu-close"
            aria-label="Закрыть меню"
            onClick={closeMenu}
          >
            ×
          </button>
        </div>

        <nav className="mobile-nav">
          <Link to="/" onClick={closeMenu}>Главная</Link>
          <Link to="/catalog" onClick={closeMenu}>Каталог</Link>
          <Link to="/brands" onClick={closeMenu}>Бренды</Link>
          <Link to="/about" onClick={closeMenu}>О компании</Link>
          <Link to="/favorites" onClick={closeMenu}>Избранное</Link>
          <Link to="/cart" onClick={closeMenu}>
            Корзина {cartCount > 0 && `(${cartCount})`}
          </Link>

          {client ? (
            <Link to="/account" onClick={closeMenu}>
              Личный кабинет
            </Link>
          ) : (
            <Link to="/login" onClick={closeMenu}>Войти</Link>
          )}
        </nav>
      </aside>
    </>
  );
}

export default Header;