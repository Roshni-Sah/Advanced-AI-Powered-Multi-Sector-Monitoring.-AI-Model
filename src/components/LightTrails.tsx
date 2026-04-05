import React, { useEffect, useRef } from 'react';

interface Trail {
  points: { x: number; y: number }[];
  color: string;
  width: number;
  speed: number;
  offset: number;
}

export const LightTrails = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', resize);
    resize();

    const colors = [
      'rgba(6, 182, 212, 0.6)', // Cyan
      'rgba(168, 85, 247, 0.6)', // Purple
      'rgba(236, 72, 153, 0.6)', // Pink
      'rgba(59, 130, 246, 0.6)', // Blue
    ];

    const trails: Trail[] = Array.from({ length: 12 }).map((_, i) => ({
      points: [],
      color: colors[i % colors.length],
      width: Math.random() * 2 + 1,
      speed: Math.random() * 0.02 + 0.01,
      offset: Math.random() * Math.PI * 2,
    }));

    const animate = (time: number) => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, width, height);

      trails.forEach((trail, i) => {
        const t = time * trail.speed + trail.offset;
        
        // Calculate new point with perspective
        const x = width / 2 + Math.sin(t * 0.5) * (width * 0.4) * Math.cos(t * 0.2);
        const y = height / 2 + Math.cos(t * 0.3) * (height * 0.4) * Math.sin(t * 0.1);
        
        trail.points.push({ x, y });
        if (trail.points.length > 50) trail.points.shift();

        if (trail.points.length > 1) {
          ctx.beginPath();
          ctx.moveTo(trail.points[0].x, trail.points[0].y);
          
          for (let j = 1; j < trail.points.length; j++) {
            const p = trail.points[j];
            ctx.lineTo(p.x, p.y);
          }

          ctx.strokeStyle = trail.color;
          ctx.lineWidth = trail.width;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          
          // Add glow
          ctx.shadowBlur = 15;
          ctx.shadowColor = trail.color;
          
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate(0);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-50"
      style={{ filter: 'contrast(1.2) brightness(1.2)' }}
    />
  );
};
