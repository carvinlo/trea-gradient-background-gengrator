import { describe, it, expect } from 'vitest';
import {
  hexToHsl,
  hslToHex,
  getAnalogousColors,
  getComplementaryColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getMonochromaticColors,
  getBestGradientCombination
} from '../colorHarmony';

describe('colorHarmony', () => {
  describe('hexToHsl', () => {
    it('should convert red hex to HSL', () => {
      const hsl = hexToHsl('#FF0000');
      expect(hsl.h).toBe(0);
      expect(hsl.s).toBe(100);
      expect(hsl.l).toBe(50);
    });

    it('should convert green hex to HSL', () => {
      const hsl = hexToHsl('#00FF00');
      expect(hsl.h).toBe(120);
      expect(hsl.s).toBe(100);
      expect(hsl.l).toBe(50);
    });

    it('should convert blue hex to HSL', () => {
      const hsl = hexToHsl('#0000FF');
      expect(hsl.h).toBe(240);
      expect(hsl.s).toBe(100);
      expect(hsl.l).toBe(50);
    });

    it('should handle 3-digit hex codes', () => {
      const hsl = hexToHsl('#F00');
      expect(hsl.h).toBe(0);
      expect(hsl.s).toBe(100);
      expect(hsl.l).toBe(50);
    });
  });

  describe('hslToHex', () => {
    it('should convert red HSL to hex', () => {
      const hex = hslToHex({ h: 0, s: 100, l: 50 });
      expect(hex.toLowerCase()).toBe('#ff0000');
    });

    it('should convert green HSL to hex', () => {
      const hex = hslToHex({ h: 120, s: 100, l: 50 });
      expect(hex.toLowerCase()).toBe('#00ff00');
    });

    it('should convert blue HSL to hex', () => {
      const hex = hslToHex({ h: 240, s: 100, l: 50 });
      expect(hex.toLowerCase()).toBe('#0000ff');
    });

    it('should round-trip convert correctly within acceptable tolerance', () => {
      const originalHex = '#5135FF';
      const hsl = hexToHsl(originalHex);
      const convertedHex = hslToHex(hsl);
      const originalHsl = hexToHsl(originalHex);
      const convertedHsl = hexToHsl(convertedHex);
      expect(Math.abs(originalHsl.h - convertedHsl.h)).toBeLessThanOrEqual(2);
      expect(Math.abs(originalHsl.s - convertedHsl.s)).toBeLessThanOrEqual(2);
      expect(Math.abs(originalHsl.l - convertedHsl.l)).toBeLessThanOrEqual(2);
    });
  });

  describe('getAnalogousColors', () => {
    it('should return 3 analogous colors by default', () => {
      const colors = getAnalogousColors('#FF0000');
      expect(colors.length).toBe(3);
      expect(colors[1].toLowerCase()).toBe('#ff0000');
    });

    it('should return specified number of analogous colors', () => {
      const colors = getAnalogousColors('#FF0000', 5);
      expect(colors.length).toBe(5);
    });

    it('should use custom angle', () => {
      const colors = getAnalogousColors('#FF0000', 3, 60);
      expect(colors.length).toBe(3);
    });
  });

  describe('getComplementaryColors', () => {
    it('should return exactly 2 colors', () => {
      const colors = getComplementaryColors('#FF0000');
      expect(colors.length).toBe(2);
      expect(colors[0].toLowerCase()).toBe('#ff0000');
    });

    it('should return complementary color for red', () => {
      const colors = getComplementaryColors('#FF0000');
      expect(colors[1].toLowerCase()).toBe('#00ffff');
    });
  });

  describe('getTriadicColors', () => {
    it('should return exactly 3 colors', () => {
      const colors = getTriadicColors('#FF0000');
      expect(colors.length).toBe(3);
    });
  });

  describe('getSplitComplementaryColors', () => {
    it('should return exactly 3 colors', () => {
      const colors = getSplitComplementaryColors('#FF0000');
      expect(colors.length).toBe(3);
    });
  });

  describe('getMonochromaticColors', () => {
    it('should return 4 colors by default', () => {
      const colors = getMonochromaticColors('#FF0000');
      expect(colors.length).toBe(4);
    });

    it('should return specified number of colors', () => {
      const colors = getMonochromaticColors('#FF0000', 5);
      expect(colors.length).toBe(5);
    });
  });

  describe('getBestGradientCombination', () => {
    it('should return 4 colors', () => {
      const colors = getBestGradientCombination('#5135FF');
      expect(colors.length).toBe(4);
    });

    it('should work with different colors', () => {
      const colors1 = getBestGradientCombination('#FF0000');
      const colors2 = getBestGradientCombination('#00FF00');
      expect(colors1).not.toEqual(colors2);
    });
  });
});
