# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, intelligent color harmony recommendations, and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Visual color selection with intuitive hue, saturation, and lightness controls
- **Dual Color Selection Modes**:
  - **Free Selection**: Manually choose multiple colors for your gradient
  - **Smart Recommendation**: AI-powered color harmony suggestions based on color theory
- **Color Harmony Algorithms**: Professional-grade harmony schemes including:
  - **Analogous** (类比色): Harmonious colors adjacent on the color wheel
  - **Complementary** (互补色): High-contrast colors opposite on the color wheel
  - **Split-Complementary** (分裂互补): Balanced contrast with less tension
  - **Triadic** (三色组): Vibrant combinations evenly spaced on the color wheel
  - **Tetradic** (四色组): Rich, complex four-color combinations
  - **Monochromatic** (单色): Elegant variations of a single hue
- **Intelligent Recommendations**: System automatically suggests the best harmony type based on your base color's saturation and lightness
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Framework**: Next.js 15 with React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui
- **Testing**: Vitest with jsdom
- **Deployment**: Cloudflare Pages

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or compatible package manager

### Installation

```bash
# Install dependencies
npm install

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Testing

This project uses **Vitest** for unit testing. The color harmony algorithms include comprehensive test coverage.

### Run Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode (for development)
npm run test:watch
```

### Test Coverage

The test suite covers:
- HEX ↔ HSL color conversion accuracy
- All 6 color harmony algorithms (complementary, analogous, triadic, split-complementary, tetradic, monochromatic)
- Intelligent recommendation logic
- Edge cases and boundary conditions
- Warm/cool color classification

## Development

### Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── page.tsx           # Main gradient generator page
│   ├── layout.tsx         # Root layout
│   └── api/               # API routes
├── components/            # React components
│   ├── ColorWheel.tsx     # Interactive color wheel component
│   ├── SmartColorRecommender.tsx  # Dual-mode color selector
│   └── ui/                # shadcn/ui components
├── lib/                   # Utility functions
│   ├── color-harmony.ts   # Color harmony algorithms
│   ├── color-harmony.test.ts  # Unit tests
│   ├── utils.ts           # General utilities
│   └── constants.ts       # Color presets
└── hooks/                 # Custom React hooks
    └── useGradientGenerator.tsx
```

### Color Harmony API

The `color-harmony.ts` module provides a powerful API for color manipulation:

```typescript
import { 
  hexToHsl, 
  hslToHex, 
  generateHarmony, 
  recommendBestHarmony,
  getAllHarmonySchemes 
} from '@/lib/color-harmony';

// Convert colors
const [h, s, l] = hexToHsl('#FF5733');
const hex = hslToHex(120, 100, 50); // '#00FF00'

// Generate harmony colors
const complementary = generateHarmony('#FF5733', 'complementary');
// Returns: ['#FF5733', '#33DBFF']

// Get intelligent recommendation
const recommendation = recommendBestHarmony('#5135FF');
// Returns: { type: 'triadic', name: '三色组', colors: [...] }

// Get all harmony schemes
const allSchemes = getAllHarmonySchemes('#FF5733');
```

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

### Example Response:
Returns an SVG image with the specified gradient.

## Complete Verification Command

To verify the entire implementation (install dependencies, run tests, and start the dev server):

```bash
npm install && npm test && npm run dev
```

## Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API
- [Tailwind CSS Documentation](https://tailwindcss.com/docs) - utility-first CSS framework
- [Vitest Documentation](https://vitest.dev/) - blazing fast unit testing
- [Color Theory - Adobe](https://color.adobe.com/create/color-wheel) - learn about color harmony

## License

Open source and available under the MIT License.
