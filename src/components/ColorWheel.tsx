'use client';

import { useState, useRef, useEffect } from 'react';
import { hexToHsl, hslToHex } from '@/lib/colorHarmony';

interface ColorWheelProps {
  color: string;
  onChange: (color: string) => void;
  size?: number;
}

export function ColorWheel({ color, onChange, size = 200 }: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const hsl = hexToHsl(color);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = size;
    const height = size;
    canvas.width = width;
    canvas.height = height;

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 10;

    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 0.5) * (Math.PI / 180);
      const endAngle = (angle + 0.5) * (Math.PI / 180);

      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      gradient.addColorStop(0, 'white');
      gradient.addColorStop(1, `hsl(${angle}, 100%, 50%)`);

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    const satRadius = radius * (hsl.s / 100);
    const angleRad = (hsl.h * Math.PI) / 180;
    const x = centerX + satRadius * Math.cos(angleRad);
    const y = centerY + satRadius * Math.sin(angleRad);

    ctx.beginPath();
    ctx.arc(x, y, 8, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }, [color, size, hsl.h, hsl.s, hsl.l]);

  const getColorFromPosition = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return color;

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = Math.min(size, size) / 2 - 10;

    const dx = x - centerX;
    const dy = y - centerY;
    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;

    const distance = Math.sqrt(dx * dx + dy * dy);
    const saturation = Math.min(100, (distance / radius) * 100);

    return hslToHex({ h: Math.round(angle), s: Math.round(saturation), l: hsl.l });
  };

  const handleInteraction = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let clientX: number, clientY: number;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const newColor = getColorFromPosition(x, y);
    onChange(newColor);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <canvas
        ref={canvasRef}
        onMouseDown={() => setIsDragging(true)}
        onMouseMove={(e) => isDragging && handleInteraction(e)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onTouchStart={() => setIsDragging(true)}
        onTouchMove={(e) => isDragging && handleInteraction(e)}
        onTouchEnd={() => setIsDragging(false)}
        className="cursor-crosshair rounded-full shadow-lg"
      />
      <div className="flex items-center gap-3 w-full">
        <div
          className="w-12 h-12 rounded-xl border-2 border-border shadow-sm"
          style={{ backgroundColor: color }}
        />
        <input
          type="text"
          value={color.toUpperCase()}
          readOnly
          className="flex-1 px-3 py-2 border border-border rounded-lg bg-background font-mono text-sm"
        />
      </div>
    </div>
  );
}
