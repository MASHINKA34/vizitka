import { ArrowUpRight, Check } from 'lucide-react';
import { services } from '../data/site';
import { SectionHeading } from './SectionHeading';

export function Services() {
  return (
    <section
      id="services"
      className="section services-section"
      aria-labelledby="services-title"
      tabIndex={-1}
    >
      <div className="container">
        <SectionHeading
          number="02"
          label="Чем поможем"
          title="Ваш следующий шаг - в веб."
          titleId="services-title"
          description="От небольшой страницы до полноценного продукта. Подберём решение под вашу задачу."
        />
        <div className="services-grid">
          {services.map((service, index) => (
            <article className="service" key={service.id}>
              <div className="service-topline">
                <span className="eyebrow">0{index + 1}</span>
                <span>{service.duration}</span>
              </div>
              <h3>{service.title}</h3>
              <p className="service-description">{service.description}</p>
              <p className="service-price">
                <span>от</span> {service.price} <span>₽</span>
              </p>
              <ul className="service-features">
                {service.features.map((feature) => (
                  <li key={feature}>
                    <Check size={16} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <a
                className="service-link"
                href="#contact"
                aria-label={`Обсудить проект: ${service.title}`}
              >
                Обсудить задачу <ArrowUpRight size={20} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <div className="service-note">
          <p>Знакомство и консультация - бесплатно.</p>
          <p>
            50% аванс / 50% после сдачи
            <span>Точную стоимость и сроки согласуем после обсуждения задачи.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
