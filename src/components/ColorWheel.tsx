'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { hexToHsl, hslToHex } from '@/lib/color-harmony';

interface ColorWheelProps {
  value: string;
  onChange: (color: string) => void;
  size?: number;
  className?: string;
}

/**
 * 色轮交互组件
 * 提供可视化的色相选择界面
 */
export function ColorWheel({
  value,
  onChange,
  size = 200,
  className,
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [saturation, setSaturation] = useState(100);
  const [lightness, setLightness] = useState(50);

  // 从当前值解析 HSL
  useEffect(() => {
    try {
      const [, s, l] = hexToHsl(value);
      setSaturation(s);
      setLightness(l);
    } catch {
      // 使用默认值
    }
  }, [value]);

  // 绘制色轮
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 4;

    // 清空画布
    ctx.clearRect(0, 0, size, size);

    // 绘制色相环
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = ((angle - 1) * Math.PI) / 180;
      const endAngle = (angle * Math.PI) / 180;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();

      // 使用 HSL 颜色
      const hue = angle;
      ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
      ctx.fill();
    }

    // 绘制内圆（白色到透明的渐变，用于调整饱和度/明度视觉效果）
    const innerRadius = radius * 0.6;
    const gradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, innerRadius
    );
    gradient.addColorStop(0, `hsl(${hexToHsl(value)[0]}, 0%, ${lightness}%)`);
    gradient.addColorStop(1, 'transparent');

    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // 绘制当前选择指示器
    const [currentHue] = hexToHsl(value);
    const indicatorAngle = (currentHue * Math.PI) / 180;
    const indicatorRadius = radius * 0.75;
    const indicatorX = centerX + Math.cos(indicatorAngle) * indicatorRadius;
    const indicatorY = centerY + Math.sin(indicatorAngle) * indicatorRadius;

    ctx.beginPath();
    ctx.arc(indicatorX, indicatorY, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.stroke();

  }, [size, saturation, lightness, value]);

  // 处理鼠标/触摸事件
  const handleInteraction = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const centerX = rect.left + size / 2;
    const centerY = rect.top + size / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;

    // 计算角度
    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;

    // 更新颜色
    const newColor = hslToHex(Math.round(angle), saturation, lightness);
    onChange(newColor);
  }, [size, saturation, lightness, onChange]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    handleInteraction(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      handleInteraction(e.clientX, e.clientY);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    const touch = e.touches[0];
    handleInteraction(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) {
      const touch = e.touches[0];
      handleInteraction(touch.clientX, touch.clientY);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // 全局鼠标释放监听
  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchend', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalMouseUp);
    };
  }, []);

  return (
    <div className={cn('flex flex-col items-center gap-4', className)}>
      <div
        className={cn(
          'relative rounded-full cursor-crosshair select-none',
          'shadow-lg ring-2 ring-border transition-shadow',
          isDragging && 'ring-primary shadow-xl'
        )}
        style={{ width: size, height: size }}
      >
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          className="rounded-full"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />
      </div>

      {/* 饱和度/明度滑块 */}
      <div className="w-full space-y-3">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>饱和度</span>
            <span>{saturation}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={saturation}
            onChange={(e) => {
              const newSaturation = Number(e.target.value);
              setSaturation(newSaturation);
              const [h, , l] = hexToHsl(value);
              onChange(hslToHex(h, newSaturation, l));
            }}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-muted"
            style={{
              background: `linear-gradient(to right, hsl(${hexToHsl(value)[0]}, 0%, ${lightness}%), hsl(${hexToHsl(value)[0]}, 100%, ${lightness}%))`,
            }}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>明度</span>
            <span>{lightness}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="90"
            value={lightness}
            onChange={(e) => {
              const newLightness = Number(e.target.value);
              setLightness(newLightness);
              const [h, s] = hexToHsl(value);
              onChange(hslToHex(h, s, newLightness));
            }}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, hsl(${hexToHsl(value)[0]}, ${saturation}%, 10%), hsl(${hexToHsl(value)[0]}, ${saturation}%, 50%), hsl(${hexToHsl(value)[0]}, ${saturation}%, 90%))`,
            }}
          />
        </div>
      </div>

      {/* 当前颜色预览 */}
      <div className="flex items-center gap-3 w-full">
        <div
          className="w-12 h-12 rounded-xl border-2 border-border shadow-sm"
          style={{ backgroundColor: value }}
        />
        <input
          type="text"
          value={value.toUpperCase()}
          onChange={(e) => {
            const newColor = e.target.value;
            if (/^#[0-9A-Fa-f]{6}$/.test(newColor)) {
              onChange(newColor.toUpperCase());
            }
          }}
          className="flex-1 px-3 py-2 text-sm font-mono uppercase bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
    </div>
  );
}
