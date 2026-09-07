import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  phase: number;
}

interface Meteor {
  x: number;
  y: number;
  age: number;
  lifetime: number;
  speed: number;
  length: number;
  angle: number;
}

export function CosmicBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stars: Star[] = Array.from({ length: 340 }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: 0.4 + Math.random() * 1.1,
      opacity: 0.2 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));
    let width = 0;
    let height = 0;
    let starCount = 0;
    let frame: number | null = null;
    let lastFrame = 0;
    let elapsed = 0;
    let nextMeteor = 0.7;
    let meteors: Meteor[] = [];

    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (let index = 0; index < starCount; index++) {
        const star = stars[index];
        const twinkle = motionQuery.matches
          ? 1
          : 0.75 + Math.sin(elapsed * 0.6 + star.phase) * 0.25;
        context.fillStyle = `rgba(226, 216, 255, ${star.opacity * twinkle})`;
        context.beginPath();
        context.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
        context.fill();
      }

      for (const meteor of meteors) {
        const opacity = Math.sin((meteor.age / meteor.lifetime) * Math.PI) * 0.8;
        const tailX = meteor.x - Math.cos(meteor.angle) * meteor.length;
        const tailY = meteor.y - Math.sin(meteor.angle) * meteor.length;
        const tail = context.createLinearGradient(tailX, tailY, meteor.x, meteor.y);
        tail.addColorStop(0, 'rgba(169, 115, 248, 0)');
        tail.addColorStop(0.65, `rgba(187, 150, 245, ${opacity * 0.45})`);
        tail.addColorStop(1, `rgba(246, 235, 255, ${opacity})`);
        context.strokeStyle = tail;
        context.lineWidth = 1.5;
        context.beginPath();
        context.moveTo(tailX, tailY);
        context.lineTo(meteor.x, meteor.y);
        context.stroke();
        context.fillStyle = `rgba(255, 245, 255, ${opacity})`;
        context.beginPath();
        context.arc(meteor.x, meteor.y, 1.7, 0, Math.PI * 2);
        context.fill();
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      starCount = Math.min(stars.length, Math.max(70, Math.round((width * height) / 4200)));
      meteors = [];
      draw();
    };

    const animate = (timestamp: number) => {
      frame = requestAnimationFrame(animate);
      if (timestamp - lastFrame < 1000 / 30) return;
      const delta = lastFrame ? Math.min((timestamp - lastFrame) / 1000, 0.1) : 0;
      lastFrame = timestamp;
      elapsed += delta;

      if (elapsed >= nextMeteor) {
        if (meteors.length < 3) {
          meteors.push({
            x: Math.random() * width * 0.85,
            y: Math.random() * height * 0.6,
            age: 0,
            lifetime: 1.4 + Math.random() * 0.8,
            speed: 220 + Math.random() * 140,
            length: Math.min(width * 0.3, 100 + Math.random() * 100),
            angle: Math.PI / 5,
          });
        }
        nextMeteor = elapsed + 1.4 + Math.random() * 1.8;
      }

      meteors = meteors.filter((meteor) => meteor.age < meteor.lifetime);
      for (const meteor of meteors) {
        meteor.age = Math.min(meteor.age + delta, meteor.lifetime);
        meteor.x += Math.cos(meteor.angle) * meteor.speed * delta;
        meteor.y += Math.sin(meteor.angle) * meteor.speed * delta;
      }
      draw();
    };

    const syncAnimation = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      lastFrame = 0;
      if (motionQuery.matches) meteors = [];
      draw();
      if (!document.hidden && !motionQuery.matches) frame = requestAnimationFrame(animate);
    };

    resize();
    syncAnimation();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', syncAnimation);
    motionQuery.addEventListener('change', syncAnimation);

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', syncAnimation);
      motionQuery.removeEventListener('change', syncAnimation);
    };
  }, []);

  return (
    <div className="cosmic-background" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
