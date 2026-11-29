import { fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../testing/renderWithProviders';
import { SegmentedControl } from './SegmentedControl';

const options = [
  { value: 'a', label: 'Option A' },
  { value: 'b', label: 'Option B' },
];

describe('SegmentedControl', () => {
  it('fires onChange when a segment is pressed', () => {
    const onChange = vi.fn();
    const { getByText } = renderWithProviders(
      <SegmentedControl options={options} value="a" onChange={onChange} />,
    );
    fireEvent.click(getByText('Option B'));
    expect(onChange).toHaveBeenCalledWith('b');
  });
});
