import { Plus } from 'lucide-react';
import { projects } from '../data/site';
import { SectionHeading } from './SectionHeading';
import { Tags } from './Tags';

export function Projects() {
  return (
    <section
      id="projects"
      className="section container"
      aria-labelledby="projects-title"
      tabIndex={-1}
    >
      <SectionHeading
        number="01"
        label="Из практики"
        title="Задачи разные. Подход один."
        titleId="projects-title"
        description="Разбираемся в задаче, продумываем детали и доводим до работающего решения."
      />
      <div className="project-list">
        {projects.map((project, index) => (
          <details className="project" key={project.id} open={index === 0}>
            <summary>
              <span className="project-number">{String(index + 1).padStart(2, '0')}</span>
              <h3>{project.title}</h3>
              <span className="project-category">{project.category}</span>
              <span className="project-toggle">
                <Plus size={22} aria-hidden="true" />
              </span>
            </summary>
            <div className="project-details">
              <p>{project.description}</p>
              <div className="project-meta">
                <Tags items={project.stack} />
              </div>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
