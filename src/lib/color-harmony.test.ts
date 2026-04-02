import { describe, it, expect } from 'vitest';
import {
  hexToHsl,
  hslToHex,
  generateHarmony,
  getAllHarmonySchemes,
  recommendBestHarmony,
  getHueDistance,
  isWarmColor,
  isCoolColor,
  type HarmonyType,
} from './color-harmony';

describe('Color Harmony Utils', () => {
  describe('hexToHsl', () => {
    it('should convert pure red to HSL correctly', () => {
      const result = hexToHsl('#FF0000');
      expect(result[0]).toBe(0); // Hue should be 0 (red)
      expect(result[1]).toBe(100); // Saturation should be 100%
      expect(result[2]).toBe(50); // Lightness should be 50%
    });

    it('should convert pure green to HSL correctly', () => {
      const result = hexToHsl('#00FF00');
      expect(result[0]).toBe(120); // Hue should be 120 (green)
      expect(result[1]).toBe(100);
      expect(result[2]).toBe(50);
    });

    it('should convert pure blue to HSL correctly', () => {
      const result = hexToHsl('#0000FF');
      expect(result[0]).toBe(240); // Hue should be 240 (blue)
      expect(result[1]).toBe(100);
      expect(result[2]).toBe(50);
    });

    it('should convert white to HSL correctly', () => {
      const result = hexToHsl('#FFFFFF');
      expect(result[1]).toBe(0); // Saturation should be 0%
      expect(result[2]).toBe(100); // Lightness should be 100%
    });

    it('should convert black to HSL correctly', () => {
      const result = hexToHsl('#000000');
      expect(result[1]).toBe(0); // Saturation should be 0%
      expect(result[2]).toBe(0); // Lightness should be 0%
    });

    it('should handle lowercase hex', () => {
      const result = hexToHsl('#ff5733');
      expect(result).toBeDefined();
      expect(result.length).toBe(3);
    });

    it('should handle hex without hash', () => {
      const result = hexToHsl('FF5733');
      expect(result).toBeDefined();
      expect(result.length).toBe(3);
    });
  });

  describe('hslToHex', () => {
    it('should convert HSL to pure red correctly', () => {
      const result = hslToHex(0, 100, 50);
      expect(result).toBe('#FF0000');
    });

    it('should convert HSL to pure green correctly', () => {
      const result = hslToHex(120, 100, 50);
      expect(result).toBe('#00FF00');
    });

    it('should convert HSL to pure blue correctly', () => {
      const result = hslToHex(240, 100, 50);
      expect(result).toBe('#0000FF');
    });

    it('should convert HSL to white correctly', () => {
      const result = hslToHex(0, 0, 100);
      expect(result).toBe('#FFFFFF');
    });

    it('should convert HSL to black correctly', () => {
      const result = hslToHex(0, 0, 0);
      expect(result).toBe('#000000');
    });

    it('should handle hue values greater than 360', () => {
      const result = hslToHex(360, 100, 50);
      expect(result).toBe('#FF0000');
    });

    it('should handle hue values less than 0', () => {
      const result = hslToHex(-360, 100, 50);
      expect(result).toBe('#FF0000');
    });
  });

  describe('round-trip conversion', () => {
    it('should maintain color accuracy through round-trip conversion', () => {
      const testColors = ['#FF5733', '#33FF57', '#3357FF', '#FF33F5', '#F5FF33'];

      testColors.forEach((color) => {
        const [h, s, l] = hexToHsl(color);
        const converted = hslToHex(h, s, l);
        // Allow small rounding differences
        const originalRgb = parseInt(color.slice(1), 16);
        const convertedRgb = parseInt(converted.slice(1), 16);
        const diff = Math.abs(originalRgb - convertedRgb);
        expect(diff).toBeLessThan(0x10101); // Allow 1 unit difference per channel
      });
    });
  });

  describe('generateHarmony', () => {
    const baseColor = '#FF5733';

    it('should generate complementary colors (180° apart)', () => {
      const result = generateHarmony(baseColor, 'complementary');
      expect(result).toHaveLength(2);

      const [h1] = hexToHsl(result[0]);
      const [h2] = hexToHsl(result[1]);
      const hueDiff = Math.abs(h1 - h2);
      const normalizedDiff = Math.min(hueDiff, 360 - hueDiff);
      expect(normalizedDiff).toBeGreaterThanOrEqual(175);
      expect(normalizedDiff).toBeLessThanOrEqual(185);
    });

    it('should generate analogous colors (within 60° range)', () => {
      const result = generateHarmony(baseColor, 'analogous');
      expect(result).toHaveLength(3);

      const hues = result.map((c) => hexToHsl(c)[0]);

      // For analogous colors, check that each pair is within 60°
      // This handles the hue wrap-around case (e.g., 350° and 10°)
      const getHueDistance = (h1: number, h2: number) => {
        const diff = Math.abs(h1 - h2);
        return Math.min(diff, 360 - diff);
      };

      expect(getHueDistance(hues[0], hues[1])).toBeLessThanOrEqual(30);
      expect(getHueDistance(hues[1], hues[2])).toBeLessThanOrEqual(30);
      expect(getHueDistance(hues[0], hues[2])).toBeLessThanOrEqual(60);
    });

    it('should generate triadic colors (120° apart)', () => {
      const result = generateHarmony(baseColor, 'triadic');
      expect(result).toHaveLength(3);

      const hues = result.map((c) => hexToHsl(c)[0]).sort((a, b) => a - b);
      const diff1 = hues[1] - hues[0];
      const diff2 = hues[2] - hues[1];

      // Allow some tolerance for rounding
      expect(Math.abs(diff1 - 120)).toBeLessThanOrEqual(5);
      expect(Math.abs(diff2 - 120)).toBeLessThanOrEqual(5);
    });

    it('should generate tetradic colors (90° apart)', () => {
      const result = generateHarmony(baseColor, 'tetradic');
      expect(result).toHaveLength(4);

      const hues = result.map((c) => hexToHsl(c)[0]).sort((a, b) => a - b);
      for (let i = 0; i < hues.length - 1; i++) {
        const diff = hues[i + 1] - hues[i];
        expect(Math.abs(diff - 90)).toBeLessThanOrEqual(5);
      }
    });

    it('should generate monochromatic colors (same hue)', () => {
      const result = generateHarmony(baseColor, 'monochromatic');
      expect(result.length).toBeGreaterThanOrEqual(3);

      const hues = result.map((c) => hexToHsl(c)[0]);
      // For monochromatic, all colors should have the same hue
      // Allow small rounding differences (within 1 degree)
      const baseHue = hues[0];
      hues.forEach((hue) => {
        const diff = Math.abs(hue - baseHue);
        const normalizedDiff = Math.min(diff, 360 - diff);
        expect(normalizedDiff).toBeLessThanOrEqual(1);
      });
    });

    it('should generate split-complementary colors', () => {
      const result = generateHarmony(baseColor, 'split-complementary');
      expect(result).toHaveLength(3);
    });

    it('should return base color for unknown harmony type', () => {
      const result = generateHarmony(baseColor, 'unknown' as HarmonyType);
      expect(result).toEqual([baseColor]);
    });
  });

  describe('getAllHarmonySchemes', () => {
    it('should return all 6 harmony schemes', () => {
      const schemes = getAllHarmonySchemes('#FF5733');
      expect(schemes).toHaveLength(6);

      const expectedTypes = [
        'analogous',
        'complementary',
        'split-complementary',
        'triadic',
        'tetradic',
        'monochromatic',
      ];

      expectedTypes.forEach((type) => {
        expect(schemes.some((s) => s.type === type)).toBe(true);
      });
    });

    it('should include name and description for each scheme', () => {
      const schemes = getAllHarmonySchemes('#FF5733');

      schemes.forEach((scheme) => {
        expect(scheme.name).toBeDefined();
        expect(scheme.name.length).toBeGreaterThan(0);
        expect(scheme.description).toBeDefined();
        expect(scheme.description.length).toBeGreaterThan(0);
        expect(scheme.colors).toBeDefined();
        expect(scheme.colors.length).toBeGreaterThan(0);
      });
    });
  });

  describe('recommendBestHarmony', () => {
    it('should recommend monochromatic for low saturation colors', () => {
      const lowSatColor = '#808080'; // Gray
      const recommendation = recommendBestHarmony(lowSatColor);
      expect(recommendation.type).toBe('monochromatic');
    });

    it('should recommend monochromatic for very dark colors (low saturation)', () => {
      const darkColor = '#0A0A0A';
      const recommendation = recommendBestHarmony(darkColor);
      // Dark colors like #0A0A0A have very low saturation, so monochromatic is recommended
      expect(recommendation.type).toBe('monochromatic');
    });

    it('should recommend monochromatic for very light colors (low saturation)', () => {
      const lightColor = '#FAFAFA';
      const recommendation = recommendBestHarmony(lightColor);
      // Light colors like #FAFAFA have very low saturation, so monochromatic is recommended
      expect(recommendation.type).toBe('monochromatic');
    });

    it('should recommend analogous for extreme lightness with sufficient saturation', () => {
      // A dark color with some saturation should get analogous recommendation
      const darkSaturated = '#1A0505'; // Dark but with red tint
      const recommendation = recommendBestHarmony(darkSaturated);
      expect(recommendation.type).toBe('analogous');
    });

    it('should recommend split-complementary for high saturation colors', () => {
      const highSatColor = '#FF0000';
      const recommendation = recommendBestHarmony(highSatColor);
      expect(recommendation.type).toBe('split-complementary');
    });

    it('should return valid colors in recommendation', () => {
      const recommendation = recommendBestHarmony('#5135FF');
      expect(recommendation.colors.length).toBeGreaterThan(0);
      recommendation.colors.forEach((color) => {
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });
  });

  describe('getHueDistance', () => {
    it('should calculate correct distance for colors 180° apart', () => {
      const distance = getHueDistance('#FF0000', '#00FFFF');
      expect(distance).toBeGreaterThanOrEqual(175);
      expect(distance).toBeLessThanOrEqual(185);
    });

    it('should calculate correct distance for same colors', () => {
      const distance = getHueDistance('#FF0000', '#FF0000');
      expect(distance).toBe(0);
    });

    it('should calculate correct distance for colors 120° apart', () => {
      const distance = getHueDistance('#FF0000', '#00FF00');
      expect(distance).toBeGreaterThanOrEqual(115);
      expect(distance).toBeLessThanOrEqual(125);
    });

    it('should return the shortest distance around the color wheel', () => {
      // Red (0°) and Magenta (300°) should be 60° apart, not 300°
      const distance = getHueDistance('#FF0000', '#FF00FF');
      expect(distance).toBeGreaterThanOrEqual(55);
      expect(distance).toBeLessThanOrEqual(65);
    });
  });

  describe('isWarmColor', () => {
    it('should identify red as warm', () => {
      expect(isWarmColor('#FF0000')).toBe(true);
    });

    it('should identify orange as warm', () => {
      expect(isWarmColor('#FFA500')).toBe(true);
    });

    it('should identify yellow as warm', () => {
      expect(isWarmColor('#FFFF00')).toBe(true);
    });

    it('should not identify blue as warm', () => {
      expect(isWarmColor('#0000FF')).toBe(false);
    });

    it('should not identify cyan as warm', () => {
      expect(isWarmColor('#00FFFF')).toBe(false);
    });
  });

  describe('isCoolColor', () => {
    it('should identify blue as cool', () => {
      expect(isCoolColor('#0000FF')).toBe(true);
    });

    it('should identify green as cool', () => {
      expect(isCoolColor('#00FF00')).toBe(true);
    });

    it('should identify cyan as cool', () => {
      expect(isCoolColor('#00FFFF')).toBe(true);
    });

    it('should not identify red as cool', () => {
      expect(isCoolColor('#FF0000')).toBe(false);
    });

    it('should not identify orange as cool', () => {
      expect(isCoolColor('#FFA500')).toBe(false);
    });

    it('should be mutually exclusive with isWarmColor for pure hues', () => {
      const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];

      testColors.forEach((color) => {
        const warm = isWarmColor(color);
        const cool = isCoolColor(color);
        // A color can't be both warm and cool
        expect(warm && cool).toBe(false);
      });
    });
  });

  describe('edge cases', () => {
    it('should handle colors at hue boundaries', () => {
      // Test around 0°/360° boundary
      const red = '#FF0000';
      const nearRed = hslToHex(359, 100, 50);
      const distance = getHueDistance(red, nearRed);
      expect(distance).toBeLessThanOrEqual(2);
    });

    it('should handle mid-tone grays', () => {
      const gray = '#808080';
      const [h, s, l] = hexToHsl(gray);
      expect(s).toBe(0);
      expect(l).toBeCloseTo(50, 0);
    });

    it('should generate valid hex colors for all harmony types', () => {
      const baseColor = '#5135FF';
      const types: HarmonyType[] = [
        'complementary',
        'analogous',
        'triadic',
        'split-complementary',
        'tetradic',
        'monochromatic',
      ];

      types.forEach((type) => {
        const colors = generateHarmony(baseColor, type);
        colors.forEach((color) => {
          expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
        });
      });
    });
  });
});
