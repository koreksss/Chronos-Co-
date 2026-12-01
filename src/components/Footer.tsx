import { Link } from "react-router-dom";
import "../components_css/Footer.css";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            CHRONOS & CO
          </Link>
          <p>
            Интернет-магазин премиальных часов.
            <br />
            Качество, стиль и искусство времени.
          </p>
        </div>

        <div className="footer-column">
          <h3>Навигация</h3>
          <Link to="/">Главная</Link>
          <Link to="/catalog">Каталог</Link>
          <Link to="/brands">Бренды</Link>
          <Link to="/about">О компании</Link>
        </div>

        <div className="footer-column">
          <h3>Покупателям</h3>
          <Link to="/catalog">Выбор часов</Link>
          <Link to="/favorites">Избранное</Link>
          <Link to="/cart">Корзина</Link>
          <Link to="/account">Личный кабинет</Link>
        </div>

        <div className="footer-column footer-contacts">
          <h3>Контакты</h3>

          <p>
            <span>Адрес</span>
            Новосибирск, Красный проспект, 72
          </p>

          <a href="tel:+73830000072">
            <span>Телефон</span>
            +7 (383) 000-00-72
          </a>

          <div className="footer-socials">
            <span>Мы в социальных сетях</span>
            <div className="footer-social-links">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                Instagram
              </a>

              <a
                href="https://vk.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ВКонтакте"
              >
                ВКонтакте
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Chronos & Co. Все права защищены.</p>
        <span>Время. Стиль. Индивидуальность.</span>
      </div>
    </footer>
  );
}

export default Footer;