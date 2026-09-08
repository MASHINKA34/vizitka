import { team } from '../data/site';
import { SectionHeading } from './SectionHeading';
import { SocialLinks } from './SocialLinks';
import { Tags } from './Tags';

export function Team() {
  return (
    <section id="team" className="section container" aria-labelledby="team-title" tabIndex={-1}>
      <SectionHeading
        number="03"
        label="Кто за этим стоит"
        title="Целый Айти отдел"
        titleId="team-title"
        description="Вы общаетесь с теми, кто пишет код. Напрямую обсуждаем решения и отвечаем за результат."
      />
      <div className="team-grid">
        {team.map((member) => (
          <article className="team-member" key={member.id}>
            <div className="member-top">
              <img
                src={member.image}
                style={{ objectPosition: member.imagePosition }}
                alt={member.name}
                width="144"
                height="160"
                loading="lazy"
                decoding="async"
              />
              <div>
                <span className="member-role">{member.role}</span>
                <h3>{member.name}</h3>
                {member.experience && <p className="member-experience">{member.experience}</p>}
                <SocialLinks member={member} />
              </div>
            </div>
            <p className="member-description">{member.description}</p>
            <Tags items={member.skills} />
          </article>
        ))}
      </div>
    </section>
  );
}
