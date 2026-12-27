/// <reference types="node" />

import { webcrypto } from 'node:crypto';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify/unstyled';
import HashTool from './HashTool';

vi.mock('react-toastify/unstyled', () => ({ toast: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('hash tool', () => {
  it('calculates and verifies SHA-256 hashes', async () => {
    vi.stubGlobal('crypto', webcrypto);
    render(<HashTool />);
    const expected =
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
    fireEvent.change(screen.getByLabelText('Input text'), {
      target: { value: 'abc' },
    });
    fireEvent.change(screen.getByLabelText('Expected hash (optional)'), {
      target: { value: expected.toUpperCase() },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Calculate hash' }));
    await waitFor(() =>
      expect(screen.getByLabelText('Result')).toHaveValue(expected),
    );
    expect(screen.getByRole('status')).toHaveTextContent('Hashes match.');
    fireEvent.change(screen.getByLabelText('Expected hash (optional)'), {
      target: { value: '0'.repeat(64) },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Calculate hash' }));
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Hashes do not match.',
    );
    fireEvent.change(screen.getByLabelText('Expected hash (optional)'), {
      target: { value: 'bad' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Calculate hash' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(toast).toHaveBeenCalledWith(
      'Expected hash must contain 64 hexadecimal characters.',
      { type: 'error' },
    );
  });
});
