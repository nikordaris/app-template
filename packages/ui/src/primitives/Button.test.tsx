import { fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../testing/renderWithProviders';
import { Button } from './Button';
import { AppIcon } from './AppIcon';

describe('Button', () => {
  it('renders label text', () => {
    const { getByText } = renderWithProviders(
      <Button label="Signal availability" onPress={() => {}} />,
    );
    expect(getByText('Signal availability')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = vi.fn();
    const { getByText } = renderWithProviders(<Button label="Go" onPress={onPress} />);
    fireEvent.click(getByText('Go'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', () => {
    const onPress = vi.fn();
    const { getByText } = renderWithProviders(<Button label="Go" onPress={onPress} disabled />);
    fireEvent.click(getByText('Go'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('renders icon slots without hiding the label', () => {
    const { getByText, getByTestId } = renderWithProviders(
      <Button
        label="Signal availability"
        leftIcon={<AppIcon name="sparkles" testID="sparkles-icon" />}
        onPress={() => {}}
      />,
    );
    expect(getByText('Signal availability')).toBeTruthy();
    expect(getByTestId('sparkles-icon')).toBeTruthy();
  });
});
