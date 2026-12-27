import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify/unstyled';
import TextTool from './TextTool';

vi.mock('react-toastify/unstyled', () => ({ toast: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('text tool', () => {
  it('formats text and removes duplicate lines', () => {
    render(<TextTool />);
    fireEvent.change(screen.getByLabelText('Input text'), {
      target: { value: 'beta\nalpha\nbeta' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Remove duplicate lines' }),
    );
    expect(screen.getByLabelText('Result')).toHaveValue('beta\nalpha');
    fireEvent.click(
      screen.getByRole('button', { name: 'Sort lines alphabetically' }),
    );
    expect(screen.getByLabelText('Result')).toHaveValue('alpha\nbeta');
    fireEvent.click(screen.getByRole('button', { name: 'UPPERCASE' }));
    expect(screen.getByLabelText('Result')).toHaveValue('ALPHA\nBETA');
  });

  it('applies each text action to the previous result and resets on input edits', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    render(<TextTool />);
    const input = screen.getByLabelText('Input text');
    fireEvent.change(input, { target: { value: 'beta\nAlpha\nbeta' } });
    fireEvent.click(screen.getByRole('button', { name: 'UPPERCASE' }));
    fireEvent.click(
      screen.getByRole('button', { name: 'Sort lines alphabetically' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Remove duplicate lines' }),
    );
    expect(screen.getByLabelText('Result')).toHaveValue('ALPHA\nBETA');
    fireEvent.click(screen.getByRole('button', { name: 'Copy result' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('ALPHA\nBETA'));

    fireEvent.click(screen.getByRole('button', { name: 'lowercase' }));
    fireEvent.click(screen.getByRole('button', { name: 'Title Case' }));
    expect(screen.getByLabelText('Result')).toHaveValue('Alpha\nBeta');

    fireEvent.change(input, { target: { value: 'new input' } });
    expect(screen.queryByLabelText('Result')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'UPPERCASE' }));
    expect(screen.getByLabelText('Result')).toHaveValue('NEW INPUT');
  });

  it('reports clipboard failures instead of claiming success', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('Denied')) },
    });
    render(<TextTool />);
    fireEvent.change(screen.getByLabelText('Input text'), {
      target: { value: 'hello' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'UPPERCASE' }));
    fireEvent.click(screen.getByRole('button', { name: 'Copy result' }));
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith('Could not copy to clipboard.', {
        type: 'error',
      }),
    );
    expect(toast).not.toHaveBeenCalledWith('Copied to clipboard!', {
      type: 'success',
    });
  });
});
