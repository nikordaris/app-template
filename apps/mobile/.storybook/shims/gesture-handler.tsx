import type { ReactNode } from 'react';
import { View } from 'react-native';

type Chainable = {
  enabled: () => Chainable;
  activeOffsetX: () => Chainable;
  failOffsetY: () => Chainable;
  onUpdate: () => Chainable;
  onEnd: () => Chainable;
};

function chainable(): Chainable {
  const api: Chainable = {
    enabled: () => api,
    activeOffsetX: () => api,
    failOffsetY: () => api,
    onUpdate: () => api,
    onEnd: () => api,
  };
  return api;
}

export const Gesture = {
  Pan: chainable,
  Tap: chainable,
};

export function GestureDetector({ children }: { children: ReactNode }) {
  return <View className="flex-1">{children}</View>;
}

export const GestureHandlerRootView = View;
