import type { ColorSchemeName } from 'react-native';
import { avatarFillColorsForScheme, type AvatarFillColor } from '../tokens/colors';

export type { AvatarFillColor };

function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }
  return Math.abs(hash);
}

export function avatarFillColor(
  colorKey: string,
  scheme: ColorSchemeName | null | undefined,
): AvatarFillColor {
  const palette = avatarFillColorsForScheme(scheme);
  const index = hashString(colorKey) % palette.length;
  return palette[index]!;
}
