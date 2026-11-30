const nativewind = require('nativewind/preset');
const appPreset = require('./tailwind.preset.cjs');

/** Tailwind for Storybook (web) — mirrors apps/mobile NativeWind + design tokens. */
/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [nativewind, appPreset],
  content: ['./src/**/*.{ts,tsx}', './.storybook/**/*.{ts,tsx}', './src/stories/**/*.{ts,tsx}'],
};
