const path = require('path');
const nativewind = require('nativewind/preset');
const appPreset = require('@app/ui/tailwind.preset');

/** @type {import('tailwindcss').Config} */
module.exports = {
  // NativeWind must be in presets (it sets `nativewind: true` for Metro); @app/ui adds tokens.
  presets: [nativewind, appPreset],
  content: [
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
    path.join(path.dirname(require.resolve('@app/ui/tailwind.preset')), 'src/**/*.{ts,tsx}'),
  ],
};
