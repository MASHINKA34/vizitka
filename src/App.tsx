import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { Services } from './components/Services';
import { Team } from './components/Team';
import { Technologies } from './components/Technologies';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { CosmicBackground } from './components/CosmicBackground';

export default function App() {
  return (
    <>
      <CosmicBackground />
      <a className="skip-link" href="#main">
        Перейти к содержимому
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Projects />
        <Services />
        <Team />
        <Technologies />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
