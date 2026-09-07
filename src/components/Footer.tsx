import { ArrowUp } from 'lucide-react';
import { Brand } from './Brand';

export function Footer() {
  return (
    <footer className="container footer">
      <Brand />
      <p>© {new Date().getFullYear()} VoiDteam</p>
      <a className="text-link" href="#home">
        Наверх <ArrowUp size={16} aria-hidden="true" />
      </a>
    </footer>
  );
}
