import { useEffect, useState } from 'react';
import { navigation, type SectionId } from '../data/site';

export function useActiveSection() {
  const [activeSection, setActiveSection] = useState<SectionId>('home');

  useEffect(() => {
    let observer: IntersectionObserver;

    const observeSections = () => {
      observer?.disconnect();
      const height = window.innerHeight;
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const section = navigation.find(({ id }) => id === entry.target.id);
              if (section) setActiveSection(section.id);
            }
          }
        },
        { rootMargin: `-${Math.round(height * 0.15)}px 0px -${Math.round(height * 0.65)}px 0px` },
      );

      for (const { id } of navigation) {
        const element = document.getElementById(id);
        if (element) observer.observe(element);
      }
    };

    observeSections();
    window.addEventListener('resize', observeSections);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', observeSections);
    };
  }, []);

  return activeSection;
}
