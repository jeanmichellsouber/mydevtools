import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify/unstyled';
import EncodingTool from './EncodingTool';

vi.mock('react-toastify/unstyled', () => ({ toast: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('encoding tool', () => {
  it('uses a toast when copying other tool results', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    render(<EncodingTool />);
    fireEvent.change(screen.getByLabelText('Input text'), {
      target: { value: 'hello' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Encode' }));
    fireEvent.click(screen.getByRole('button', { name: 'Copy result' }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('aGVsbG8=');
      expect(toast).toHaveBeenCalledWith('Copied to clipboard!', {
        type: 'success',
      });
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it.each([
    ['Base64 (UTF-8) ➡️ hello → aGVsbG8=', 'hello', 'aGVsbG8='],
    [
      'URL component ➡️ hello world → hello%20world',
      'hello world',
      'hello%20world',
    ],
    ['HTML entities ➡️ <tag> → &lt;tag&gt;', '<tag>', '&lt;tag&gt;'],
  ])('shows a working encoding example: %s', (label, input, encoded) => {
    render(<EncodingTool />);
    const option = screen.getByRole('option', { name: label });
    expect(option.textContent).toContain('\u00a0\u00a0➡️\u00a0\u00a0');
    const encoding = screen.getByLabelText('Encoding');
    const text = screen.getByLabelText('Input text');
    fireEvent.change(encoding, {
      target: { value: option.getAttribute('value') },
    });
    fireEvent.change(text, { target: { value: input } });
    fireEvent.click(screen.getByRole('button', { name: 'Encode' }));
    expect(screen.getByLabelText('Result')).toHaveValue(encoded);
    fireEvent.change(text, { target: { value: encoded } });
    fireEvent.click(screen.getByRole('button', { name: 'Decode' }));
    expect(screen.getByLabelText('Result')).toHaveValue(input);
  });

  it('handles Unicode Base64, URL components, HTML entities and invalid input', () => {
    render(<EncodingTool />);
    const input = screen.getByLabelText('Input text');
    const encoding = screen.getByLabelText('Encoding');
    fireEvent.change(input, { target: { value: 'Olá 🌍' } });
    fireEvent.click(screen.getByRole('button', { name: 'Encode' }));
    expect(screen.getByLabelText('Result')).toHaveValue('T2zDoSDwn4yN');
    fireEvent.change(input, { target: { value: 'T2zDoSDwn4yN' } });
    fireEvent.click(screen.getByRole('button', { name: 'Decode' }));
    expect(screen.getByLabelText('Result')).toHaveValue('Olá 🌍');
    fireEvent.change(input, { target: { value: '%%%' } });
    fireEvent.click(screen.getByRole('button', { name: 'Decode' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(toast).toHaveBeenCalledWith(expect.any(String), {
      type: 'error',
    });
    expect(screen.queryByLabelText('Result')).not.toBeInTheDocument();
    fireEvent.change(encoding, { target: { value: 'url' } });
    fireEvent.change(input, { target: { value: 'a b&c' } });
    fireEvent.click(screen.getByRole('button', { name: 'Encode' }));
    expect(screen.getByLabelText('Result')).toHaveValue('a%20b%26c');
    fireEvent.change(encoding, { target: { value: 'html' } });
    fireEvent.change(input, { target: { value: '&lt;tag&gt; &amp; text' } });
    fireEvent.click(screen.getByRole('button', { name: 'Decode' }));
    expect(screen.getByLabelText('Result')).toHaveValue('<tag> & text');
  });
});
