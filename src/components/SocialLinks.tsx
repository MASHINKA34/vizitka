import { ArrowUpRight, Github, Mail, Send } from 'lucide-react';
import { type TeamMember } from '../data/site';

const icons = { github: Github, telegram: Send, email: Mail };
const platformNames = { github: 'GitHub', telegram: 'Telegram', email: 'Email' };

export function SocialLinks({
  member,
  expanded = false,
}: {
  member: TeamMember;
  expanded?: boolean;
}) {
  return (
    <ul className={expanded ? 'contact-links' : 'social-links'}>
      {member.links.map(({ platform, label, href }) => {
        const Icon = icons[platform];
        const external = platform !== 'email';

        return (
          <li key={platform}>
            <a
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              aria-label={`${member.name}: ${platformNames[platform]}, ${label}${external ? ' (новая вкладка)' : ''}`}
            >
              <Icon size={18} aria-hidden="true" />
              {expanded && (
                <>
                  <span>{label}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
