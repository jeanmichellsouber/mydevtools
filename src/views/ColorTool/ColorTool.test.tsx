import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify/unstyled';
import ColorTool from './ColorTool';

vi.mock('react-toastify/unstyled', () => ({ toast: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('color tool', () => {
  it('converts color formats and calculates contrast', () => {
    render(<ColorTool />);
    const input = screen.getByLabelText('Color');
    fireEvent.change(input, { target: { value: 'hsl(0, 100%, 50%)' } });
    fireEvent.click(screen.getByRole('button', { name: 'Convert color' }));
    expect(screen.getByText('#FF0000')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Result' })).toHaveTextContent(
      'Contrast with black: 5.25:1',
    );
    fireEvent.change(input, { target: { value: '#abc' } });
    fireEvent.click(screen.getByRole('button', { name: 'Convert color' }));
    expect(screen.getByText('rgb(170, 187, 204)')).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'rgb(256, 0, 0)' } });
    fireEvent.click(screen.getByRole('button', { name: 'Convert color' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(toast).toHaveBeenCalledWith(
      'Use #RGB, #RRGGBB, rgb(r, g, b), or hsl(h, s%, l%) with valid values.',
      { type: 'error' },
    );
  });

  it('copies individual color formats and reports failures', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    render(<ColorTool />);
    fireEvent.change(screen.getByLabelText('Color'), {
      target: { value: '#77ee55' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Convert color' }));

    for (const [label, value] of [
      ['HEX', '#77EE55'],
      ['RGB', 'rgb(119, 238, 85)'],
      ['HSL', 'hsl(107, 82%, 63%)'],
    ]) {
      const capsule = screen.getByRole('button', {
        name: `Copy ${label}: ${value}`,
      });
      fireEvent.click(within(capsule).getByText(value));
      await waitFor(() => expect(writeText).toHaveBeenLastCalledWith(value));
    }

    expect(screen.getByRole('status')).toHaveTextContent(
      'Copied to clipboard.',
    );
    expect(
      screen.queryByRole('button', { name: 'Copy result' }),
    ).not.toBeInTheDocument();
    writeText.mockRejectedValueOnce(new Error('Denied'));
    fireEvent.click(screen.getByRole('button', { name: 'Copy HEX: #77EE55' }));
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith('Could not copy to clipboard.', {
        type: 'error',
      }),
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Color'), {
      target: { value: '#000' },
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Copy HEX: #77EE55' }),
    ).not.toBeInTheDocument();
  });
});
