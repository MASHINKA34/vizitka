import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { BlackHoleScene } from './BlackHoleScene';

export function Hero() {
  return (
    <section id="home" className="hero container" aria-labelledby="hero-title" tabIndex={-1}>
      <div className="hero-topline">
        <span className="eyebrow">К - Команда</span>
        <span className="availability">
          <span /> Ждём проекты
        </span>
      </div>
      <div className="hero-layout">
        <div className="hero-copy">
          <h1 id="hero-title">
            От идеи -<br />
            до работающего
            <br />
            <span>продукта.</span>
          </h1>
          <p>
            Проектируем и разрабатываем сайты, сервисы и&nbsp;веб-приложения. Два разработчика.
            Прямая связь. Внимание к каждой детали.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#contact">
              Обсудить проект <ArrowUpRight size={20} aria-hidden="true" />
            </a>
            <a className="text-link" href="#projects">
              Смотреть работы <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
        <BlackHoleScene />
      </div>
      <div className="hero-bottom">
        <p>
          Хороший интерфейс снаружи.
          <br />
          <span>Продуманная архитектура внутри.</span>
        </p>
        <div>
          <strong>2+</strong>
          <span>года опыта</span>
        </div>
        <div>
          <strong>Full-stack</strong>
          <span>от вёрстки до сервера</span>
        </div>
        <a href="#projects" aria-label="Перейти к проектам">
          <ArrowDown size={24} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
