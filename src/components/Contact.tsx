import { ArrowUpRight } from 'lucide-react';
import { team } from '../data/site';
import { SocialLinks } from './SocialLinks';

export function Contact() {
  return (
    <section id="contact" className="contact-section" aria-labelledby="contact-title" tabIndex={-1}>
      <div className="container">
        <p className="eyebrow">
          <span className="section-number">05</span> Начнём с разговора
        </p>
        <div className="contact-heading">
          <h2 id="contact-title">
            Есть идея?
            <br />
            Давайте обсудим<span>.</span>
          </h2>
          <ArrowUpRight className="contact-arrow" size={100} strokeWidth={1} aria-hidden="true" />
        </div>
        <div className="contact-layout">
          <div className="contact-intro">
            <p>
              Расскажите, что хотите сделать.
              <br />
              Поможем разобраться с первым шагом.
            </p>
            <span>
              Ответим в течение 24 часов.
              <br />
              Работаем удалённо, встречи - по договорённости.
              <br />
              Открыты для международных проектов.
            </span>
          </div>
          {team.map((member) => (
            <div className="contact-person" key={member.id}>
              <h3>{member.name}</h3>
              <p>{member.role}</p>
              <SocialLinks member={member} expanded />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
