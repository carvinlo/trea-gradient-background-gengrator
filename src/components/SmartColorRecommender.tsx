'use client';

import React, { useState, useMemo } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  getAllHarmonySchemes,
  recommendBestHarmony,
  HarmonyType,
  HarmonyScheme,
} from '@/lib/color-harmony';
import {
  Sparkles,
  Palette,
  Check,
  RefreshCw,
  Wand2,
} from 'lucide-react';

interface SmartColorRecommenderProps {
  onColorsSelect: (colors: string[]) => void;
  className?: string;
}

type Mode = 'free' | 'smart';

/**
 * 智能颜色推荐组件
 * 支持自由选择模式和智能推荐模式切换
 */
export function SmartColorRecommender({
  onColorsSelect,
  className,
}: SmartColorRecommenderProps) {
  const [mode, setMode] = useState<Mode>('free');
  const [baseColor, setBaseColor] = useState('#5135FF');
  const [selectedType, setSelectedType] = useState<HarmonyType | null>(null);
  const [freeColors, setFreeColors] = useState<string[]>(['#5135FF', '#FF5828']);

  // 获取所有调和方案
  const harmonySchemes = useMemo(() => {
    return getAllHarmonySchemes(baseColor);
  }, [baseColor]);

  // 获取智能推荐方案
  const recommendedScheme = useMemo(() => {
    return recommendBestHarmony(baseColor);
  }, [baseColor]);

  // 当前选中的方案
  const currentScheme = useMemo(() => {
    if (mode === 'smart') {
      return selectedType
        ? harmonySchemes.find((s) => s.type === selectedType)
        : recommendedScheme;
    }
    return null;
  }, [mode, selectedType, harmonySchemes, recommendedScheme]);

  // 处理应用颜色
  const handleApplyColors = () => {
    if (mode === 'smart' && currentScheme) {
      onColorsSelect(currentScheme.colors);
    } else {
      onColorsSelect(freeColors);
    }
  };

  // 处理添加自由颜色
  const handleAddFreeColor = () => {
    if (freeColors.length < 8) {
      setFreeColors([...freeColors, '#000000']);
    }
  };

  // 处理更新自由颜色
  const handleUpdateFreeColor = (index: number, color: string) => {
    const newColors = [...freeColors];
    newColors[index] = color;
    setFreeColors(newColors);
  };

  // 处理删除自由颜色
  const handleRemoveFreeColor = (index: number) => {
    if (freeColors.length > 1) {
      setFreeColors(freeColors.filter((_, i) => i !== index));
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* 模式切换 Tab */}
      <div className="flex p-1 bg-muted rounded-xl">
        <button
          onClick={() => setMode('free')}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all',
            mode === 'free'
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Palette className="w-4 h-4" />
          自由选择
        </button>
        <button
          onClick={() => setMode('smart')}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all',
            mode === 'smart'
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Sparkles className="w-4 h-4" />
          智能推荐
        </button>
      </div>

      {mode === 'free' ? (
        /* 自由选择模式 */
        <div className="space-y-4">
          <div className="space-y-3 max-h-[280px] overflow-y-auto pr-2 custom-scrollbar">
            {freeColors.map((color, index) => (
              <div key={index} className="flex items-center gap-3 group">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => handleUpdateFreeColor(index, e.target.value)}
                  className="w-12 h-12 p-1 rounded-xl cursor-pointer border-2 hover:border-primary transition-colors flex-shrink-0"
                />
                <input
                  type="text"
                  value={color.toUpperCase()}
                  onChange={(e) => {
                    const newColor = e.target.value;
                    if (/^#[0-9A-Fa-f]{6}$/.test(newColor)) {
                      handleUpdateFreeColor(index, newColor.toUpperCase());
                    }
                  }}
                  className="flex-1 px-3 py-2.5 text-sm font-mono uppercase bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  onClick={() => handleRemoveFreeColor(index)}
                  disabled={freeColors.length <= 1}
                  className="p-2.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          {freeColors.length < 8 && (
            <button
              onClick={handleAddFreeColor}
              className="w-full py-3 border-2 border-dashed border-muted-foreground/30 hover:border-primary hover:text-primary rounded-xl text-sm font-medium text-muted-foreground transition-colors flex items-center justify-center gap-2"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              添加颜色
            </button>
          )}
        </div>
      ) : (
        /* 智能推荐模式 */
        <div className="space-y-6">
          {/* 色轮选择器 */}
          <div className="bg-muted/50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Wand2 className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">选择基准色</span>
            </div>
            <ColorWheel
              value={baseColor}
              onChange={setBaseColor}
              size={180}
              className="mx-auto"
            />
          </div>

          {/* 推荐方案卡片 */}
          {!selectedType && (
            <div className="bg-gradient-to-r from-primary/10 to-chart-2/10 rounded-xl p-4 border border-primary/20">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">AI 智能推荐</span>
              </div>
              <div className="flex items-center gap-3 mb-3">
                {recommendedScheme.colors.map((color, idx) => (
                  <div
                    key={idx}
                    className="w-10 h-10 rounded-lg shadow-sm border border-border"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {recommendedScheme.description}
              </p>
            </div>
          )}

          {/* 所有调和方案 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">调和方案</span>
              {selectedType && (
                <button
                  onClick={() => setSelectedType(null)}
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  重置推荐
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {harmonySchemes.map((scheme) => (
                <button
                  key={scheme.type}
                  onClick={() => setSelectedType(scheme.type)}
                  className={cn(
                    'p-3 rounded-xl border text-left transition-all',
                    selectedType === scheme.type
                      ? 'border-primary bg-primary/5 ring-1 ring-primary'
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  )}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium">{scheme.name}</span>
                    {selectedType === scheme.type && (
                      <Check className="w-3.5 h-3.5 text-primary" />
                    )}
                  </div>
                  <div className="flex gap-1">
                    {scheme.colors.slice(0, 4).map((color, idx) => (
                      <div
                        key={idx}
                        className="w-6 h-6 rounded-md flex-1"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 当前选中方案预览 */}
          {currentScheme && (
            <div className="bg-card rounded-xl p-4 border border-border">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium">
                  {currentScheme.name}方案
                </span>
                <span className="text-xs text-muted-foreground">
                  {currentScheme.colors.length} 色
                </span>
              </div>
              <div className="flex gap-2">
                {currentScheme.colors.map((color, idx) => (
                  <div
                    key={idx}
                    className="flex-1 h-12 rounded-lg shadow-sm"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 应用按钮 */}
      <Button
        onClick={handleApplyColors}
        className="w-full h-12 text-base font-medium shadow-md hover:shadow-lg transition-all"
      >
        <Check className="w-5 h-5 mr-2" />
        应用颜色方案
      </Button>
    </div>
  );
}
