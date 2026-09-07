import { technologies } from '../data/site';
import { SectionHeading } from './SectionHeading';
import { Tags } from './Tags';

export function Technologies() {
  return (
    <section
      id="tech"
      className="section container tech-section"
      aria-labelledby="tech-title"
      tabIndex={-1}
    >
      <SectionHeading
        number="04"
        label="Рабочий набор"
        title="Инструменты под задачу."
        titleId="tech-title"
        description="Выбираем стек по требованиям продукта: нагрузке, срокам и дальнейшему развитию."
      />
      <div className="tech-list">
        {technologies.map((group) => (
          <div className="tech-row" key={group.id}>
            <div>
              <h3>{group.title}</h3>
              <p>{group.description}</p>
            </div>
            <Tags items={group.items} />
          </div>
        ))}
      </div>
    </section>
  );
}
