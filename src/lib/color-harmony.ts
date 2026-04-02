/**
 * 颜色调和算法库
 * 基于 HSL 色相平移实现多种经典色彩调和方案
 */

export type HarmonyType =
  | 'complementary'      // 互补色 (180°)
  | 'analogous'          // 类比色 (±30°)
  | 'triadic'            // 三色组 (120°)
  | 'split-complementary'// 分裂互补色 (150° & 210°)
  | 'tetradic'           // 四色组 (矩形/正方形)
  | 'monochromatic';     // 单色 (相同色相，不同饱和度和明度)

export interface HarmonyScheme {
  type: HarmonyType;
  name: string;
  description: string;
  colors: string[];
}

/**
 * HEX 转 HSL
 * @param hex - 十六进制颜色值 (如: #FF5733)
 * @returns [h, s, l] - 色相(0-360), 饱和度(0-100), 明度(0-100)
 */
export function hexToHsl(hex: string): [number, number, number] {
  // 移除 # 前缀
  const cleanHex = hex.replace('#', '');

  // 解析 RGB
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

/**
 * HSL 转 HEX
 * @param h - 色相 (0-360)
 * @param s - 饱和度 (0-100)
 * @param l - 明度 (0-100)
 * @returns 十六进制颜色值 (如: #FF5733)
 */
export function hslToHex(h: number, s: number, l: number): string {
  // 归一化色相到 0-360 范围
  const normalizedHue = ((h % 360) + 360) % 360;
  const hue = normalizedHue / 360;
  const saturation = s / 100;
  const lightness = l / 100;

  let r: number, g: number, b: number;

  if (saturation === 0) {
    r = g = b = lightness;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = lightness < 0.5
      ? lightness * (1 + saturation)
      : lightness + saturation - lightness * saturation;
    const p = 2 * lightness - q;

    r = hue2rgb(p, q, hue + 1 / 3);
    g = hue2rgb(p, q, hue);
    b = hue2rgb(p, q, hue - 1 / 3);
  }

  const toHex = (c: number) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 标准化色相到 0-360 范围
 */
function normalizeHue(hue: number): number {
  return ((hue % 360) + 360) % 360;
}

/**
 * 生成互补色方案 (Complementary)
 * 色相相差 180°
 */
function generateComplementary(baseHue: number, s: number, l: number): string[] {
  return [
    hslToHex(baseHue, s, l),
    hslToHex(normalizeHue(baseHue + 180), s, l),
  ];
}

/**
 * 生成类比色方案 (Analogous)
 * 色相相差 ±30°
 */
function generateAnalogous(baseHue: number, s: number, l: number): string[] {
  // 归一化基准色相
  const normalizedBaseHue = normalizeHue(baseHue);
  return [
    hslToHex(normalizedBaseHue - 30, s, l),
    hslToHex(normalizedBaseHue, s, l),
    hslToHex(normalizedBaseHue + 30, s, l),
  ];
}

/**
 * 生成三色组方案 (Triadic)
 * 色相相差 120°
 */
function generateTriadic(baseHue: number, s: number, l: number): string[] {
  return [
    hslToHex(baseHue, s, l),
    hslToHex(normalizeHue(baseHue + 120), s, l),
    hslToHex(normalizeHue(baseHue + 240), s, l),
  ];
}

/**
 * 生成分裂互补色方案 (Split-Complementary)
 * 基础色 + 互补色两侧各偏移 30°
 */
function generateSplitComplementary(baseHue: number, s: number, l: number): string[] {
  const complementary = normalizeHue(baseHue + 180);
  return [
    hslToHex(baseHue, s, l),
    hslToHex(normalizeHue(complementary - 30), s, l),
    hslToHex(normalizeHue(complementary + 30), s, l),
  ];
}

/**
 * 生成四色组方案 (Tetradic/Rectangle)
 * 两组互补色，形成矩形
 */
function generateTetradic(baseHue: number, s: number, l: number): string[] {
  return [
    hslToHex(baseHue, s, l),
    hslToHex(normalizeHue(baseHue + 90), s, l),
    hslToHex(normalizeHue(baseHue + 180), s, l),
    hslToHex(normalizeHue(baseHue + 270), s, l),
  ];
}

/**
 * 生成单色方案 (Monochromatic)
 * 相同色相，不同饱和度和明度
 */
function generateMonochromatic(baseHue: number, s: number, l: number): string[] {
  // 归一化基准色相确保一致性
  const normalizedBaseHue = normalizeHue(baseHue);
  return [
    hslToHex(normalizedBaseHue, Math.max(20, s - 30), Math.min(90, l + 30)),
    hslToHex(normalizedBaseHue, s, Math.min(85, l + 15)),
    hslToHex(normalizedBaseHue, s, l),
    hslToHex(normalizedBaseHue, Math.min(100, s + 10), Math.max(20, l - 20)),
  ];
}

/**
 * 根据基准色生成指定类型的调和方案
 * @param baseColor - 基准色 (HEX 格式)
 * @param type - 调和类型
 * @returns 调和后的颜色数组
 */
export function generateHarmony(baseColor: string, type: HarmonyType): string[] {
  const [h, s, l] = hexToHsl(baseColor);

  switch (type) {
    case 'complementary':
      return generateComplementary(h, s, l);
    case 'analogous':
      return generateAnalogous(h, s, l);
    case 'triadic':
      return generateTriadic(h, s, l);
    case 'split-complementary':
      return generateSplitComplementary(h, s, l);
    case 'tetradic':
      return generateTetradic(h, s, l);
    case 'monochromatic':
      return generateMonochromatic(h, s, l);
    default:
      return [baseColor];
  }
}

/**
 * 获取所有可用的调和方案
 * @param baseColor - 基准色 (HEX 格式)
 * @returns 所有调和方案数组
 */
export function getAllHarmonySchemes(baseColor: string): HarmonyScheme[] {
  const schemes: { type: HarmonyType; name: string; description: string }[] = [
    { type: 'analogous', name: '类比色', description: '色相相近，和谐统一' },
    { type: 'complementary', name: '互补色', description: '对比强烈，视觉冲击力' },
    { type: 'split-complementary', name: '分裂互补', description: '对比适中，平衡和谐' },
    { type: 'triadic', name: '三色组', description: '色彩丰富，活泼明快' },
    { type: 'tetradic', name: '四色组', description: '多彩组合，复杂精致' },
    { type: 'monochromatic', name: '单色', description: '层次丰富，简约优雅' },
  ];

  return schemes.map(scheme => ({
    ...scheme,
    colors: generateHarmony(baseColor, scheme.type),
  }));
}

/**
 * 智能推荐最佳调和方案
 * 根据基准色的特性选择最适合的调和类型
 * @param baseColor - 基准色 (HEX 格式)
 * @returns 推荐的调和方案
 */
export function recommendBestHarmony(baseColor: string): HarmonyScheme {
  const [h, s, l] = hexToHsl(baseColor);

  // 根据颜色特性智能推荐
  if (s < 15) {
    // 低饱和度 -> 推荐单色方案，增加层次感
    return {
      type: 'monochromatic',
      name: '单色',
      description: '低饱和度适合单色渐变',
      colors: generateHarmony(baseColor, 'monochromatic'),
    };
  }

  if (l < 20 || l > 85) {
    // 过暗或过亮 -> 推荐类比色，保持和谐
    return {
      type: 'analogous',
      name: '类比色',
      description: '明度极端时类比色更和谐',
      colors: generateHarmony(baseColor, 'analogous'),
    };
  }

  if (s > 70) {
    // 高饱和度 -> 推荐分裂互补，平衡强烈色彩
    return {
      type: 'split-complementary',
      name: '分裂互补',
      description: '高饱和度适合分裂互补',
      colors: generateHarmony(baseColor, 'split-complementary'),
    };
  }

  // 默认推荐三色组，通用性强
  return {
    type: 'triadic',
    name: '三色组',
    description: '通用推荐，色彩丰富平衡',
    colors: generateHarmony(baseColor, 'triadic'),
  };
}

/**
 * 在色轮上计算两个颜色之间的角度距离
 * @param color1 - 颜色1 (HEX)
 * @param color2 - 颜色2 (HEX)
 * @returns 角度距离 (0-180)
 */
export function getHueDistance(color1: string, color2: string): number {
  const [h1] = hexToHsl(color1);
  const [h2] = hexToHsl(color2);

  const diff = Math.abs(h1 - h2);
  return Math.min(diff, 360 - diff);
}

/**
 * 判断颜色是否为暖色调
 * @param color - HEX 颜色
 * @returns boolean
 */
export function isWarmColor(color: string): boolean {
  const [h] = hexToHsl(color);
  // 暖色调: 红(0) -> 黄(60) -> 橙(30)
  return h >= 330 || h <= 60;
}

/**
 * 判断颜色是否为冷色调
 * @param color - HEX 颜色
 * @returns boolean
 */
export function isCoolColor(color: string): boolean {
  const [h] = hexToHsl(color);
  // 冷色调: 绿(120) -> 蓝(240) -> 紫(270)
  return h > 60 && h < 330;
}
