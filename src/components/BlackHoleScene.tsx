import { useEffect, useRef, useState } from 'react';
import { GravityField } from './GravityField';

export function BlackHoleScene() {
  const [rotation, setRotation] = useState(-22);
  const [isActive, setIsActive] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    let isVisible = false;
    const syncActivity = () => setIsActive(isVisible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      syncActivity();
    });
    observer.observe(scene);
    document.addEventListener('visibilitychange', syncActivity);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncActivity);
    };
  }, []);

  return (
    <div className="hero-art black-hole-scene" ref={sceneRef} data-active={isActive}>
      <div className="art-top" aria-hidden="true">
        <span>V / 01</span>
        <span>За горизонтом событий</span>
      </div>
      <GravityField rotation={rotation} isActive={isActive} />
      <div className="art-bottom">
        <span aria-hidden="true">Frontend</span>
        <input
          className="orbit-control"
          type="range"
          min="-180"
          max="180"
          step="1"
          value={rotation}
          aria-label="Поворот чёрной дыры"
          aria-valuetext={`${rotation}°`}
          aria-describedby="orbit-hint"
          onChange={(event) => setRotation(event.currentTarget.valueAsNumber)}
        />
        <span aria-hidden="true">Backend</span>
      </div>
      <p className="orbit-hint" id="orbit-hint">
        Потяни ползунок, чтобы повернуть
      </p>
    </div>
  );
}
