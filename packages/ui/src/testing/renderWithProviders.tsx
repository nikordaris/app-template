import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement } from 'react';

/** Renders via react-native-web in jsdom (same target as Storybook). */
export function renderWithProviders(ui: ReactElement, options?: RenderOptions) {
  return render(ui, options);
}
