export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface ColorScheme {
  name: string;
  colors: string[];
}

export function hexToHsl(hex: string): HSL {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16) / 255;
    g = parseInt(hex[2] + hex[2], 16) / 255;
    b = parseInt(hex[3] + hex[3], 16) / 255;
  } else if (hex.length === 7) {
    r = parseInt(hex[1] + hex[2], 16) / 255;
    g = parseInt(hex[3] + hex[4], 16) / 255;
    b = parseInt(hex[5] + hex[6], 16) / 255;
  }

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s;
  const l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToHex(hsl: HSL): string {
  const { h } = hsl;
  let { s, l } = hsl;
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function adjustHue(h: number, degrees: number): number {
  let newH = (h + degrees) % 360;
  if (newH < 0) newH += 360;
  return newH;
}

export function getAnalogousColors(hex: string, count: number = 3, angle: number = 30): string[] {
  const hsl = hexToHsl(hex);
  const colors: string[] = [hex];
  const step = angle;
  
  for (let i = 1; i <= Math.floor(count / 2); i++) {
    colors.unshift(hslToHex({ ...hsl, h: adjustHue(hsl.h, -i * step) }));
    colors.push(hslToHex({ ...hsl, h: adjustHue(hsl.h, i * step) }));
  }
  
  return colors.slice(0, count);
}

export function getComplementaryColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [hex, hslToHex({ ...hsl, h: adjustHue(hsl.h, 180) })];
}

export function getTriadicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex({ ...hsl, h: adjustHue(hsl.h, 120) }),
    hslToHex({ ...hsl, h: adjustHue(hsl.h, 240) })
  ];
}

export function getSplitComplementaryColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex({ ...hsl, h: adjustHue(hsl.h, 150) }),
    hslToHex({ ...hsl, h: adjustHue(hsl.h, 210) })
  ];
}

export function getMonochromaticColors(hex: string, count: number = 4): string[] {
  const hsl = hexToHsl(hex);
  const colors: string[] = [];
  const lightnessStep = 60 / (count - 1);
  const startLightness = Math.max(20, hsl.l - 30);
  
  for (let i = 0; i < count; i++) {
    const l = Math.min(90, startLightness + i * lightnessStep);
    colors.push(hslToHex({ ...hsl, l }));
  }
  
  return colors;
}

export function getBestGradientCombination(hex: string): string[] {
  const analogous = getAnalogousColors(hex, 4, 35);
  const splitComp = getSplitComplementaryColors(hex);
  const monochrome = getMonochromaticColors(hex, 4);
  
  const combinations = [
    { name: 'analogous', colors: analogous },
    { name: 'splitComplementary', colors: [...splitComp, hex] },
    { name: 'monochromatic', colors: monochrome }
  ];
  
  const hsl = hexToHsl(hex);
  
  if (hsl.s > 60) {
    return combinations[0].colors;
  } else if (hsl.s > 30) {
    return combinations[1].colors;
  } else {
    return combinations[2].colors;
  }
}

export const colorHarmonyPresets = {
  analogous: getAnalogousColors,
  complementary: getComplementaryColors,
  triadic: getTriadicColors,
  splitComplementary: getSplitComplementaryColors,
  monochromatic: getMonochromaticColors,
  best: getBestGradientCombination
};
