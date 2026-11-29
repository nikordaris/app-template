import type { ColorSchemeName } from 'react-native';
import { useColorScheme } from 'react-native';

/** Hex colors for RN APIs that cannot read CSS variables (spinners, tab icons, etc.). */
export interface AppColors {
  primary: string;
  primaryForeground: string;
  foreground: string;
  mutedForeground: string;
  secondaryForeground: string;
  destructive: string;
  card: string;
  border: string;
  background: string;
  statusSuccess: string;
  statusWarning: string;
  statusInfo: string;
}

/** Opaque initials-avatar fills (mirrors avatar-* tokens in global.css). */
export interface AvatarFillColor {
  background: string;
  foreground: string;
}

export const avatarFillColorsLight: readonly AvatarFillColor[] = [
  { background: '#bae6fd', foreground: '#0369a1' },
  { background: '#ddd6fe', foreground: '#6d28d9' },
  { background: '#a7f3d0', foreground: '#047857' },
  { background: '#fde68a', foreground: '#b45309' },
  { background: '#fecdd3', foreground: '#be123c' },
  { background: '#c7d2fe', foreground: '#4338ca' },
] as const;

export const avatarFillColorsDark: readonly AvatarFillColor[] = [
  { background: '#1e3a8a', foreground: '#bfdbfe' },
  { background: '#4c1d95', foreground: '#ddd6fe' },
  { background: '#064e3b', foreground: '#a7f3d0' },
  { background: '#78350f', foreground: '#fde68a' },
  { background: '#881337', foreground: '#fecdd3' },
  { background: '#312e81', foreground: '#c7d2fe' },
] as const;

export function avatarFillColorsForScheme(
  scheme: ColorSchemeName | null | undefined,
): readonly AvatarFillColor[] {
  return scheme === 'dark' ? avatarFillColorsDark : avatarFillColorsLight;
}

/** Mirrors light tokens in global.css */
export const appColorsLight: AppColors = {
  primary: '#4f46e5',
  primaryForeground: '#ffffff',
  foreground: '#1a1a1a',
  mutedForeground: '#6b7280',
  secondaryForeground: '#1a1a1a',
  destructive: '#ef4444',
  card: '#ffffff',
  border: '#e5e7eb',
  background: '#fafafa',
  statusSuccess: '#10b981',
  statusWarning: '#f59e0b',
  statusInfo: '#3b82f6',
};

/** Mirrors dark tokens in global.css */
export const appColorsDark: AppColors = {
  primary: '#6366f1',
  primaryForeground: '#ffffff',
  foreground: '#fafafa',
  mutedForeground: '#a3a3a3',
  secondaryForeground: '#fafafa',
  destructive: '#f87171',
  card: '#171717',
  border: '#404040',
  background: '#0a0a0a',
  statusSuccess: '#22c55e',
  statusWarning: '#fb923c',
  statusInfo: '#60a5fa',
};

export function appColorsForScheme(scheme: ColorSchemeName | null | undefined): AppColors {
  return scheme === 'dark' ? appColorsDark : appColorsLight;
}

export function useAppColors(): AppColors {
  const scheme = useColorScheme();
  return appColorsForScheme(scheme);
}

/** RN StyleSheet / inline styles — hex only (#rgb or #rrggbb). */
export function colorWithAlpha(hex: string, alpha: number): string {
  const normalized = hex.replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((char) => char + char)
          .join('')
      : normalized;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
