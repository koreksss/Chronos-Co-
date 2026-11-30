import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getProducts } from "../services/api";
import { getProductImageUrl } from "../services/storage";
import "../pages_css/Catalog.css";

interface Product {
  ProductID: number;
  BrandName: string;
  ModelName: string;
  CategoryName: string;
  Price: number;
  Description: string;
  Image: string;
  Specifications: string;
  Article: string;
}

interface CartItem {
  ProductID: number;
}

const API_URL = import.meta.env.PROD ? "" : "http://localhost:5001";

function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [cartProductIds, setCartProductIds] = useState<number[]>([]);
  const [cartAddingId, setCartAddingId] = useState<number | null>(null);

  const [clientId] = useState<number | null>(() => {
    try {
      const client = JSON.parse(localStorage.getItem("client") || "null");
      return client?.ClientID ?? null;
    } catch {
      return null;
    }
  });

  const [searchParams] = useSearchParams();
  const selectedBrand = searchParams.get("brand");
  const navigate = useNavigate();

  // Загрузка товаров
  useEffect(() => {
    getProducts()
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Ошибка загрузки товаров:", error);
        setLoading(false);
      });
  }, []);

  // Загрузка избранного
  useEffect(() => {
    if (!clientId) {
      setFavoriteIds([]);
      return;
    }

    async function loadFavorites() {
      try {
        const response = await fetch(
          `${API_URL}/api/favorites/${clientId}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Не удалось загрузить избранное");
        }

        const data = await response.json();

        setFavoriteIds(
          data.map((item: { ProductID: number }) => item.ProductID)
        );
      } catch (error) {
        console.error("Ошибка загрузки избранного:", error);
      }
    }

    loadFavorites();

    window.addEventListener("favorites-updated", loadFavorites);

    return () => {
      window.removeEventListener("favorites-updated", loadFavorites);
    };
  }, [clientId]);

  // Добавление и удаление из избранного
  async function toggleFavorite(productId: number) {
    if (!clientId) {
      navigate("/login");
      return;
    }

    const isFavorite = favoriteIds.includes(productId);

    setFavoriteIds((prev) =>
      isFavorite
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );

    try {
      const response = await fetch(
        isFavorite
          ? `${API_URL}/api/favorites/${clientId}/${productId}`
          : `${API_URL}/api/favorites`,
        isFavorite
          ? { method: "DELETE" }
          : {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ClientID: clientId,
                ProductID: productId,
              }),
            }
      );

      if (!response.ok) {
        throw new Error("Не удалось обновить избранное");
      }

      window.dispatchEvent(new Event("favorites-updated"));
    } catch (error) {
      setFavoriteIds((prev) =>
        isFavorite
          ? [...prev, productId]
          : prev.filter((id) => id !== productId)
      );

      console.error("Ошибка обновления избранного:", error);
    }
  }

  // Загрузка корзины
  useEffect(() => {
    if (!clientId) {
      setCartProductIds([]);
      return;
    }

    async function loadCart() {
      try {
        const response = await fetch(
          `${API_URL}/api/cart/${clientId}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Не удалось загрузить корзину");
        }

        const data: CartItem[] = await response.json();

        setCartProductIds([
          ...new Set(data.map((item) => item.ProductID)),
        ]);
      } catch (error) {
        console.error("Ошибка загрузки корзины:", error);
      }
    }

    loadCart();

    window.addEventListener("cart-updated", loadCart);

    return () => {
      window.removeEventListener("cart-updated", loadCart);
    };
  }, [clientId]);

  // Добавление товара в корзину
  async function addToCart(productId: number) {
    if (!clientId) {
      navigate("/login");
      return;
    }

    if (cartProductIds.includes(productId)) {
      return;
    }

    setCartAddingId(productId);

    try {
      const response = await fetch(`${API_URL}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ClientID: clientId,
          ProductID: productId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Не удалось добавить товар");
      }

      setCartProductIds((prev) => [...prev, productId]);

      window.dispatchEvent(new Event("cart-updated"));
    } catch (error) {
      console.error("Ошибка добавления в корзину:", error);
      window.dispatchEvent(new Event("cart-updated"));
    } finally {
      setCartAddingId(null);
    }
  }

  // Фильтрация товаров по бренду
  const filteredProducts = selectedBrand
    ? products.filter(
        (product) =>
          product.BrandName?.trim().toLowerCase() ===
          selectedBrand.trim().toLowerCase()
      )
    : products;

  if (loading) {
    return (
      <main className="catalog-page">
        <p>Загрузка товаров...</p>
      </main>
    );
  }

  return (
    <main className="catalog-page">
      <section className="catalog-heading">
        <span>CHRONOS & CO</span>
        <h1>Каталог часов</h1>
        <p>Коллекция премиальных часов</p>
      </section>

      {selectedBrand && (
        <div className="catalog-filter">
          <p>
            Бренд: <strong>{selectedBrand}</strong>
          </p>
          <Link to="/catalog">Сбросить фильтр</Link>
        </div>
      )}

      {filteredProducts.length === 0 ? (
        <div className="catalog-empty">
          <h2>Товары не найдены</h2>
          <p>Попробуйте выбрать другой бренд.</p>
          <Link to="/catalog">Показать весь каталог</Link>
        </div>
      ) : (
        <section className="catalog-grid">
          {filteredProducts.map((product) => {
            const isFavorite = favoriteIds.includes(product.ProductID);
            const isInCart = cartProductIds.includes(product.ProductID);
            const isAdding = cartAddingId === product.ProductID;

            return (
              <article
                className="catalog-card"
                key={product.ProductID}
              >
                <button
                  type="button"
                  className={`favorite-button ${
                    isFavorite ? "active" : ""
                  }`}
                  onClick={() => toggleFavorite(product.ProductID)}
                  aria-label={
                    isFavorite
                      ? "Удалить из избранного"
                      : "Добавить в избранное"
                  }
                  aria-pressed={isFavorite}
                >
                  {isFavorite ? "♥" : "♡"}
                </button>

                <Link
                  to={`/catalog/${product.ProductID}`}
                  className="catalog-card-image-link"
                >
                  <img
                    src={getProductImageUrl(product.Image)}
                    alt={`${product.BrandName} ${product.ModelName}`}
                    loading="lazy"
                  />
                </Link>

                <div className="catalog-card-info">
                  <p className="catalog-card-brand">
                    {product.BrandName}
                  </p>

                  <h2>{product.ModelName}</h2>

                  <p className="catalog-card-category">
                    {product.CategoryName}
                  </p>

                  <p className="catalog-card-price">
                    {Number(product.Price).toLocaleString("ru-RU")} ₽
                  </p>

                  <Link
                    to={`/catalog/${product.ProductID}`}
                    className="catalog-details-button"
                  >
                    Подробнее
                  </Link>

                  <button
                    type="button"
                    className="catalog-cart-button"
                    onClick={() => addToCart(product.ProductID)}
                    disabled={isInCart || isAdding}
                  >
                    {isAdding
                      ? "Добавление..."
                      : isInCart
                      ? "В корзине"
                      : "В корзину"}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default Catalog;