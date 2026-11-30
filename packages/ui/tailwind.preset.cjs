/**
 * Tailwind CSS v3 preset shared by @app/ui and apps/mobile.
 * Workspaces consume this via their own tailwind.config.cjs, and Metro/Babel
 * (NativeWind) scan the listed content globs for class usage.
 *
 * Tokens live in ./src/tokens/global.css as CSS variables.
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      fontSize: {
        '2xl': ['1.5rem', { lineHeight: '1.5' }],
        xl: ['1.25rem', { lineHeight: '1.5' }],
        lg: ['1.125rem', { lineHeight: '1.5' }],
        base: ['1rem', { lineHeight: '1.5' }],
        sm: ['0.875rem', { lineHeight: '1.5' }],
        xs: ['0.75rem', { lineHeight: '1.5' }],
      },
      colors: {
        background: 'rgb(var(--app-color-background) / <alpha-value>)',
        foreground: 'rgb(var(--app-color-foreground) / <alpha-value>)',
        card: {
          DEFAULT: 'rgb(var(--app-color-card) / <alpha-value>)',
          foreground: 'rgb(var(--app-color-card-foreground) / <alpha-value>)',
        },
        primary: {
          DEFAULT: 'rgb(var(--app-color-primary) / <alpha-value>)',
          foreground: 'rgb(var(--app-color-primary-contrast) / <alpha-value>)',
          hover: 'rgb(var(--app-color-primary-hover) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'rgb(var(--app-color-secondary) / <alpha-value>)',
          foreground: 'rgb(var(--app-color-secondary-foreground) / <alpha-value>)',
          hover: 'rgb(var(--app-color-secondary-hover) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'rgb(var(--app-color-muted-bg) / <alpha-value>)',
          foreground: 'rgb(var(--app-color-muted-foreground) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--app-color-accent) / <alpha-value>)',
          foreground: 'rgb(var(--app-color-accent-foreground) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'rgb(var(--app-color-destructive) / <alpha-value>)',
          foreground: 'rgb(var(--app-color-destructive-foreground) / <alpha-value>)',
        },
        border: 'rgb(var(--app-color-border) / <alpha-value>)',
        input: 'rgb(var(--app-color-input-border) / <alpha-value>)',
        ring: 'rgb(var(--app-color-ring) / <alpha-value>)',
        'ghost-hover': 'rgb(var(--app-color-ghost-hover) / <alpha-value>)',

        bg: 'rgb(var(--app-color-bg) / <alpha-value>)',
        surface: 'rgb(var(--app-color-surface) / <alpha-value>)',
        text: 'rgb(var(--app-color-text) / <alpha-value>)',
        'primary-contrast': 'rgb(var(--app-color-primary-contrast) / <alpha-value>)',
        danger: 'rgb(var(--app-color-danger) / <alpha-value>)',

        'status-success': 'rgb(var(--app-color-status-success) / <alpha-value>)',
        'status-success-bg': 'rgb(var(--app-color-status-success-bg) / <alpha-value>)',
        'status-warning': 'rgb(var(--app-color-status-warning) / <alpha-value>)',
        'status-warning-bg': 'rgb(var(--app-color-status-warning-bg) / <alpha-value>)',
        'status-info': 'rgb(var(--app-color-status-info) / <alpha-value>)',
        'status-info-bg': 'rgb(var(--app-color-status-info-bg) / <alpha-value>)',

        'avatar-blue-bg': 'rgb(var(--app-color-avatar-blue-bg) / <alpha-value>)',
        'avatar-blue-fg': 'rgb(var(--app-color-avatar-blue-fg) / <alpha-value>)',
        'avatar-blue-border': 'rgb(var(--app-color-avatar-blue-border) / <alpha-value>)',
        'avatar-violet-bg': 'rgb(var(--app-color-avatar-violet-bg) / <alpha-value>)',
        'avatar-violet-fg': 'rgb(var(--app-color-avatar-violet-fg) / <alpha-value>)',
        'avatar-violet-border': 'rgb(var(--app-color-avatar-violet-border) / <alpha-value>)',
        'avatar-emerald-bg': 'rgb(var(--app-color-avatar-emerald-bg) / <alpha-value>)',
        'avatar-emerald-fg': 'rgb(var(--app-color-avatar-emerald-fg) / <alpha-value>)',
        'avatar-emerald-border': 'rgb(var(--app-color-avatar-emerald-border) / <alpha-value>)',
        'avatar-amber-bg': 'rgb(var(--app-color-avatar-amber-bg) / <alpha-value>)',
        'avatar-amber-fg': 'rgb(var(--app-color-avatar-amber-fg) / <alpha-value>)',
        'avatar-amber-border': 'rgb(var(--app-color-avatar-amber-border) / <alpha-value>)',
        'avatar-rose-bg': 'rgb(var(--app-color-avatar-rose-bg) / <alpha-value>)',
        'avatar-rose-fg': 'rgb(var(--app-color-avatar-rose-fg) / <alpha-value>)',
        'avatar-rose-border': 'rgb(var(--app-color-avatar-rose-border) / <alpha-value>)',
        'avatar-indigo-bg': 'rgb(var(--app-color-avatar-indigo-bg) / <alpha-value>)',
        'avatar-indigo-fg': 'rgb(var(--app-color-avatar-indigo-fg) / <alpha-value>)',
        'avatar-indigo-border': 'rgb(var(--app-color-avatar-indigo-border) / <alpha-value>)',
      },
      borderRadius: {
        sm: 'var(--app-radius-sm)',
        md: 'var(--app-radius-md)',
        lg: 'var(--app-radius-lg)',
        xl: 'var(--app-radius-xl)',
      },
    },
  },
  plugins: [],
};
