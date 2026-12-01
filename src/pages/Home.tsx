import "../pages_css/Home.css";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getProducts } from "../services/api";
import { getProductImageUrl } from "../services/storage";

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

const API_URL = import.meta.env.PROD ? "" : "http://localhost:5000";

const STORAGE_URL =
  "https://xkvlpbxsahrgadbhrbge.supabase.co/storage/v1/object/public/product-images";

function Home() {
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

  const navigate = useNavigate();

  const categoriesRef = useRef<HTMLDivElement>(null);
  const productsRef = useRef<HTMLDivElement>(null);

  const [categoryIndex, setCategoryIndex] = useState(0);
  const [productIndex, setProductIndex] = useState(0);

  // Автопереходы между первыми тремя секциями главной страницы.
  // После третьей секции прокрутка остаётся обычной.
  useEffect(() => {
    let isAnimating = false;
    let animationTimer: number | undefined;

    const headerOffset = 82;

    function handleWheel(event: WheelEvent) {
      // Не перехватываем прокрутку внутри горизонтальных каруселей.
      if (
        event.target instanceof Element &&
        event.target.closest(".category-grid, .product-grid")
      ) {
        return;
      }

      // Автопереход выполняется только при прокрутке вниз.
      if (event.deltaY <= 0) return;

      const sections = Array.from(
        document.querySelectorAll<HTMLElement>(
          ".home > main > section"
        )
      );

      if (sections.length < 3) return;

      // Определяем ближайшую секцию.
      const currentIndex = sections
        .slice(0, 3)
        .map((section, index) => {
          const sectionTop =
            section.getBoundingClientRect().top +
            window.scrollY -
            headerOffset;

          return {
            index,
            distance: Math.abs(window.scrollY - sectionTop),
          };
        })
        .reduce((closest, current) =>
          current.distance < closest.distance ? current : closest
        ).index;

      // На третьей секции и ниже оставляем обычную прокрутку.
      if (currentIndex >= 2) return;

      // Не допускаем повторного перехода во время анимации.
      if (isAnimating) {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      isAnimating = true;

      const nextSection = sections[currentIndex + 1];

      const targetPosition =
        nextSection.getBoundingClientRect().top +
        window.scrollY -
        headerOffset;

      window.scrollTo({
        top: Math.max(0, targetPosition),
        behavior: "smooth",
      });

      window.clearTimeout(animationTimer);

      animationTimer = window.setTimeout(() => {
        isAnimating = false;
      }, 900);
    }

    window.addEventListener("wheel", handleWheel, {
      passive: false,
    });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.clearTimeout(animationTimer);
    };
  }, []);

  // Загрузка товаров.
  useEffect(() => {
    getProducts()
      .then((data) => setProducts(data))
      .catch((error) => console.error("Ошибка загрузки товаров:", error))
      .finally(() => setLoading(false));
  }, []);

  // Загрузка избранного.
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
        console.error(error);
      }
    }

    loadFavorites();
    window.addEventListener("favorites-updated", loadFavorites);

    return () => {
      window.removeEventListener("favorites-updated", loadFavorites);
    };
  }, [clientId]);

  // Добавление и удаление из избранного.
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

      console.error(error);
    }
  }

  // Загрузка корзины.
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
        console.error(error);
      }
    }

    loadCart();
    window.addEventListener("cart-updated", loadCart);

    return () => {
      window.removeEventListener("cart-updated", loadCart);
    };
  }, [clientId]);

  // Добавление товара в корзину.
  async function addToCart(productId: number) {
    if (!clientId) {
      navigate("/login");
      return;
    }

    if (cartProductIds.includes(productId)) return;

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
      console.error(error);
      window.dispatchEvent(new Event("cart-updated"));
    } finally {
      setCartAddingId(null);
    }
  }

  const featuredProducts = products.filter((product) =>
    [12, 5, 2].includes(product.ProductID)
  );

  // Получить карточки конкретной карусели.
  function getCards(container: HTMLDivElement) {
    return Array.from(container.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement
    );
  }

  // Прокрутка только внутри карусели.
  function goToCard(
    ref: React.RefObject<HTMLDivElement | null>,
    index: number
  ) {
    const container = ref.current;
    if (!container) return;

    const cards = getCards(container);
    const card = cards[index];

    if (!card) return;

    const containerRect = container.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    const targetLeft =
      container.scrollLeft + cardRect.left - containerRect.left;

    container.scrollTo({
      left: targetLeft,
      behavior: "smooth",
    });
  }

  function moveCarousel(
    ref: React.RefObject<HTMLDivElement | null>,
    direction: number,
    currentIndex: number
  ) {
    const container = ref.current;
    if (!container) return;

    const cards = getCards(container);
    if (cards.length === 0) return;

    const nextIndex = Math.max(
      0,
      Math.min(cards.length - 1, currentIndex + direction)
    );

    goToCard(ref, nextIndex);
  }

  // Определение активной карточки после свайпа.
  function getActiveIndex(container: HTMLDivElement) {
    const cards = getCards(container);
    const containerRect = container.getBoundingClientRect();

    let closestIndex = 0;
    let minDistance = Infinity;

    cards.forEach((card, index) => {
      const cardRect = card.getBoundingClientRect();
      const distance = Math.abs(cardRect.left - containerRect.left);

      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = index;
      }
    });

    return closestIndex;
  }

  function updateCategoryIndex() {
    if (categoriesRef.current) {
      setCategoryIndex(getActiveIndex(categoriesRef.current));
    }
  }

  function updateProductIndex() {
    if (productsRef.current) {
      setProductIndex(getActiveIndex(productsRef.current));
    }
  }

  return (
    <div className="home">
      <main>
        {/* Первый экран */}
        <section className="hero">
          <img
            className="hero-image"
            src={`${STORAGE_URL}/hero-watch.webp`}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            loading="eager"
            decoding="async"
          />

          <div className="hero-content">
            <p className="hero-label">CHRONOS & CO</p>
            <h1>Искусство времени</h1>
            <p className="hero-description">
              Премиальные часы от ведущих мировых брендов.
            </p>
            <Link to="/catalog" className="hero-button">
              Смотреть коллекцию
            </Link>
          </div>
        </section>

        {/* Коллекции */}
        <section className="categories">
          <div className="section-heading">
            <p>КОЛЛЕКЦИИ</p>
            <h2>Выберите свою коллекцию</h2>
          </div>

          <div
            className="category-grid"
            ref={categoriesRef}
            onScroll={updateCategoryIndex}
          >
            <Link to="/catalog?category=men" className="category-card">
              <img
                className="category-image"
                src={`${STORAGE_URL}/men-watches.webp`}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
              />

              <div className="category-info">
                <h3>Мужские часы</h3>
                <span>Смотреть коллекцию →</span>
              </div>
            </Link>

            <Link to="/catalog?category=women" className="category-card">
              <img
                className="category-image"
                src={`${STORAGE_URL}/women-watches.webp`}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
              />

              <div className="category-info">
                <h3>Женские часы</h3>
                <span>Смотреть коллекцию →</span>
              </div>
            </Link>

            <Link to="/catalog?category=premium" className="category-card">
              <img
                className="category-image"
                src={`${STORAGE_URL}/premium-watches.webp`}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
              />

              <div className="category-info">
                <h3>Премиум коллекция</h3>
                <span>Смотреть коллекцию →</span>
              </div>
            </Link>
          </div>

          <div className="carousel-controls">
            <button
              type="button"
              className="carousel-arrow"
              aria-label="Предыдущая коллекция"
              disabled={categoryIndex === 0}
              onClick={() => moveCarousel(categoriesRef, -1, categoryIndex)}
            >
              ‹
            </button>

            <div className="carousel-dots">
              {[0, 1, 2].map((index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Коллекция ${index + 1}`}
                  className={categoryIndex === index ? "active" : ""}
                  onClick={() => goToCard(categoriesRef, index)}
                />
              ))}
            </div>

            <button
              type="button"
              className="carousel-arrow"
              aria-label="Следующая коллекция"
              disabled={categoryIndex >= 2}
              onClick={() => moveCarousel(categoriesRef, 1, categoryIndex)}
            >
              ›
            </button>
          </div>
        </section>

        {/* Премиальная коллекция */}
        <section className="featured">
          <div className="section-heading">
            <p>CHRONOS & CO</p>
            <h2>Премиальная коллекция</h2>
          </div>

          {loading && (
            <p className="catalog-message">Загрузка товаров...</p>
          )}

          {!loading && (
            <>
              <div
                className="product-grid"
                ref={productsRef}
                onScroll={updateProductIndex}
              >
                {featuredProducts.map((product) => {
                  const isFavorite = favoriteIds.includes(product.ProductID);
                  const isInCart = cartProductIds.includes(product.ProductID);

                  return (
                    <div className="product-card" key={product.ProductID}>
                      <div className="product-image">
                        {product.Image && (
                          <img
                            className="watch-image"
                            src={getProductImageUrl(product.Image)}
                            alt={product.ModelName}
                            loading="lazy"
                            decoding="async"
                          />
                        )}

                        <button
                          className={`favorite-button ${
                            isFavorite ? "active" : ""
                          }`}
                          type="button"
                          aria-label={
                            isFavorite
                              ? "Удалить из избранного"
                              : "Добавить в избранное"
                          }
                          aria-pressed={isFavorite}
                          onClick={() => toggleFavorite(product.ProductID)}
                        >
                          <span className="heart-icon">♥</span>
                        </button>
                      </div>

                      <div className="product-info">
                        <p className="product-brand">{product.BrandName}</p>
                        <h3>{product.ModelName}</h3>

                        <div className="product-bottom">
                          <span>
                            {product.Price.toLocaleString("ru-RU")} ₽
                          </span>
                          <Link to={`/catalog/${product.ProductID}`}>
                            Подробнее
                          </Link>
                        </div>

                        <button
                          className={`add-to-cart-button ${
                            isInCart ? "in-cart" : ""
                          }`}
                          type="button"
                          disabled={
                            isInCart || cartAddingId === product.ProductID
                          }
                          onClick={() => addToCart(product.ProductID)}
                        >
                          {cartAddingId === product.ProductID
                            ? "Добавление..."
                            : isInCart
                              ? "✓ В корзине"
                              : "Добавить в корзину"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {featuredProducts.length > 0 && (
                <div className="carousel-controls">
                  <button
                    type="button"
                    className="carousel-arrow"
                    aria-label="Предыдущий товар"
                    disabled={productIndex === 0}
                    onClick={() => moveCarousel(productsRef, -1, productIndex)}
                  >
                    ‹
                  </button>

                  <div className="carousel-dots">
                    {featuredProducts.map((product, index) => (
                      <button
                        key={product.ProductID}
                        type="button"
                        aria-label={`Товар ${index + 1}`}
                        className={productIndex === index ? "active" : ""}
                        onClick={() => goToCard(productsRef, index)}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    className="carousel-arrow"
                    aria-label="Следующий товар"
                    disabled={
                      productIndex >= featuredProducts.length - 1
                    }
                    onClick={() =>
                      moveCarousel(productsRef, 1, productIndex)
                    }
                  >
                    ›
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default Home;