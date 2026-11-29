import { cleanup } from '@testing-library/react';
import * as React from 'react';
import { afterEach, vi } from 'vitest';

vi.mock('lucide-react-native/icons', () => {
  function createMockIcon(name: string) {
    return function MockIcon(props: { color?: string; size?: number; testID?: string }) {
      return React.createElement('svg', {
        'aria-hidden': true,
        'data-icon': name,
        'data-testid': props.testID,
        height: props.size,
        stroke: props.color,
        width: props.size,
      });
    };
  }

  // Any icon the registry imports renders as a plain <svg data-icon="…">, so adding an icon to
  // AppIcon doesn't need a change here.
  const icons = new Map<string, ReturnType<typeof createMockIcon>>();
  return new Proxy({} as Record<string, unknown>, {
    has: (_, key) => typeof key === 'string',
    get: (_, key) => {
      if (key === '__esModule') return true;
      if (typeof key !== 'string' || key === 'then') return undefined;
      let icon = icons.get(key);
      if (!icon) {
        icon = createMockIcon(key);
        icons.set(key, icon);
      }
      return icon;
    },
  });
});

afterEach(() => {
  cleanup();
});
