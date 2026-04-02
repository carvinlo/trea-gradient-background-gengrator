'use client';

import { useState } from 'react';
import { ColorWheel } from './ColorWheel';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Palette, Sparkles } from 'lucide-react';
import { getBestGradientCombination } from '@/lib/colorHarmony';
import { cn } from '@/lib/utils';

interface ColorSelectorProps {
  colors: string[];
  onChange: (colors: string[]) => void;
}

type Mode = 'free' | 'smart';

export function ColorSelector({ colors, onChange }: ColorSelectorProps) {
  const [mode, setMode] = useState<Mode>('free');
  const [baseColor, setBaseColor] = useState(colors[0] || '#5135FF');

  const handleColorChange = (index: number, color: string) => {
    const newColors = [...colors];
    newColors[index] = color;
    onChange(newColors);
  };

  const addColor = () => {
    if (colors.length < 8) {
      onChange([...colors, '#000000']);
    }
  };

  const removeColor = (index: number) => {
    if (colors.length > 1) {
      onChange(colors.filter((_, i) => i !== index));
    }
  };

  const handleBaseColorChange = (color: string) => {
    setBaseColor(color);
    const recommended = getBestGradientCombination(color);
    onChange(recommended);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          <h2 className="font-display font-semibold text-lg">Colors</h2>
        </div>
        <div className="flex bg-muted rounded-lg p-1">
          <button
            onClick={() => setMode('free')}
            className={cn(
              'px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-1.5',
              mode === 'free'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Palette className="w-4 h-4" />
            Free
          </button>
          <button
            onClick={() => {
              setMode('smart');
              const recommended = getBestGradientCombination(baseColor);
              onChange(recommended);
            }}
            className={cn(
              'px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-1.5',
              mode === 'smart'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Sparkles className="w-4 h-4" />
            Smart
          </button>
        </div>
      </div>

      {mode === 'free' ? (
        <div className="space-y-4">
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
            {colors.map((color, index) => (
              <div key={index} className="flex items-center gap-3 group">
                <div className="relative flex-shrink-0">
                  <Input
                    type="color"
                    value={color}
                    onChange={(e) => handleColorChange(index, e.target.value)}
                    className="w-12 h-12 p-1 rounded-xl cursor-pointer border-2 hover:border-primary transition-colors"
                  />
                </div>
                <Input
                  type="text"
                  value={color.toUpperCase()}
                  onChange={(e) => handleColorChange(index, e.target.value)}
                  className="font-mono text-sm tracking-wider uppercase"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeColor(index)}
                  disabled={colors.length <= 1}
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>

          {colors.length < 8 && (
            <Button onClick={addColor} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Color
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-4">
              Choose a base color, and we&apos;ll recommend the perfect gradient combination
            </p>
            <ColorWheel color={baseColor} onChange={handleBaseColorChange} size={220} />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-muted-foreground">Recommended Colors</h3>
              <span className="text-xs font-mono bg-muted px-2 py-1 rounded-md text-muted-foreground">
                Auto-generated
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {colors.map((color, index) => (
                <div
                  key={index}
                  className="aspect-square rounded-lg border border-border shadow-sm flex items-center justify-center"
                  style={{ backgroundColor: color }}
                  title={color}
                >
                  <span className="text-[10px] font-mono text-white drop-shadow-md bg-black/30 px-1 py-0.5 rounded">
                    {color.slice(1).toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
