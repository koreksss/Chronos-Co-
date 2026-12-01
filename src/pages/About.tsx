import { Link } from "react-router-dom";

function About() {
  return (
    <div className="about-page">
      <main>
        {/* Первый экран */}
        <section className="about-hero">
          <div className="about-hero-content">
            <p className="about-section-label">О КОМПАНИИ</p>
            <h1>CHRONOS & CO</h1>
            <h2>Искусство времени<br />в каждой детали</h2>
            <p className="about-hero-description">
              Интернет-магазин премиальных часов для тех,
              кто ценит качество, стиль и индивидуальность.
            </p>
            <Link to="/catalog" className="about-button">
              Смотреть коллекцию <span>→</span>
            </Link>
          </div>

          <div className="about-hero-image">
            <img
              src="https://xkvlpbxsahrgadbhrbge.supabase.co/storage/v1/object/public/product-images/about-hero.avif"
              alt="Премиальные наручные часы"
            />
          </div>
        </section>

        {/* История */}
        <section className="about-story">
          <div className="about-story-image">
            <img
              src="https://xkvlpbxsahrgadbhrbge.supabase.co/storage/v1/object/public/product-images/about-story.avif"
              alt="Детали часового механизма"
            />
          </div>

          <div className="about-story-content">
            <p className="about-section-label">НАША ИСТОРИЯ</p>
            <h2>Время — больше, чем просто цифры на циферблате</h2>
            <p>
              Chronos & Co создан для ценителей часового искусства.
              Мы объединяем модели известных мировых брендов,
              классические традиции и современные технологии.
            </p>
            <p>
              Наша цель — предложить коллекцию, в которой каждые
              часы отражают характер, статус и образ жизни своего владельца.
            </p>
          </div>
        </section>

        {/* Принципы */}
        <section className="about-values">
          <p className="about-section-label">НАШИ ПРИНЦИПЫ</p>
          <h2>Что для нас важно</h2>

          <div className="about-values-grid">
            <article className="about-value-card">
              <span className="about-value-icon">◇</span>
              <h3>Качество</h3>
              <p>
                Оригинальные модели и внимание к каждой детали.
              </p>
            </article>

            <article className="about-value-card">
              <span className="about-value-icon">▱</span>
              <h3>Выбор</h3>
              <p>
                Коллекция известных брендов для разных стилей
                и предпочтений.
              </p>
            </article>

            <article className="about-value-card">
              <span className="about-value-icon">♕</span>
              <h3>Стиль</h3>
              <p>
                Часы, которые подчёркивают характер
                и индивидуальность.
              </p>
            </article>
          </div>
        </section>

        {/* Цитата */}
        <section className="about-quote">
          <div className="about-quote-image">
            <img
              src="https://xkvlpbxsahrgadbhrbge.supabase.co/storage/v1/object/public/product-images/about-quote.avif"
              alt="Крупный план циферблата часов"
            />
          </div>
          <div className="about-quote-content">
            <p>«Время принадлежит тем,<br />кто умеет его ценить»</p>
            <span>CHRONOS & CO</span>
          </div>
        </section>

        {/* Переход в каталог */}
        <section className="about-cta">
          <h2>Найдите часы, которые расскажут вашу историю</h2>
          <p>Откройте для себя коллекцию Chronos & Co.</p>
          <Link to="/catalog" className="about-button">
            Перейти в каталог <span>→</span>
          </Link>
        </section>
      </main>
    </div>
  );
}

export default About;