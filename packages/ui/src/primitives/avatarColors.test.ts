import { describe, expect, it } from 'vitest';

import { avatarFillColor } from './avatarColors';

describe('@app/ui/avatarColors', () => {
  it('returns stable colors for the same key', () => {
    expect(avatarFillColor('user-1', 'light')).toEqual(avatarFillColor('user-1', 'light'));
  });

  it('returns opaque hex fill colors', () => {
    const colors = avatarFillColor('user-2', 'light');
    expect(colors.background).toMatch(/^#[0-9a-f]{6}$/i);
    expect(colors.foreground).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('uses the dark palette in dark mode', () => {
    const light = avatarFillColor('user-2', 'light');
    const dark = avatarFillColor('user-2', 'dark');
    expect(light).not.toEqual(dark);
  });
});
