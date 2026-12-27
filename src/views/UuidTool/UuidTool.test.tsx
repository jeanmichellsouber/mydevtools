/// <reference types="node" />

import { webcrypto } from 'node:crypto';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify/unstyled';
import UuidTool from './UuidTool';

vi.mock('react-toastify/unstyled', () => ({ toast: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('UUID tool', () => {
  it('generates the requested number of UUIDs and validates the limit', () => {
    vi.stubGlobal('crypto', webcrypto);
    render(<UuidTool />);
    const quantity = screen.getByLabelText('Quantity (1–100)');
    fireEvent.change(quantity, { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Generate UUIDs' }));
    const values = (
      screen.getByLabelText('Result') as HTMLTextAreaElement
    ).value.split('\n');
    expect(values).toHaveLength(2);
    expect(values[0]).toMatch(
      /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
    );
    expect(values[0]).not.toBe(values[1]);
    fireEvent.change(quantity, { target: { value: '101' } });
    fireEvent.click(screen.getByRole('button', { name: 'Generate UUIDs' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(toast).toHaveBeenCalledWith('Enter a quantity between 1 and 100.', {
      type: 'error',
    });
  });
});
