import { fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../testing/renderWithProviders';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('renders a semantic icon with an accessibility label', () => {
    const { getByLabelText, getByTestId } = renderWithProviders(
      <IconButton label="Open calendar" iconName="calendar" testID="calendar-button" />,
    );
    expect(getByLabelText('Open calendar')).toBeTruthy();
    expect(getByTestId('calendar-button')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = vi.fn();
    const { getByLabelText } = renderWithProviders(
      <IconButton label="Open calendar" iconName="calendar" onPress={onPress} />,
    );
    fireEvent.click(getByLabelText('Open calendar'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
