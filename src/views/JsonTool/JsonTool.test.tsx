import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify/unstyled';
import JsonTool from './JsonTool';

vi.mock('react-toastify/unstyled', () => ({ toast: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('JSON tool', () => {
  it('formats and compacts JSON and reports invalid input', () => {
    render(<JsonTool />);
    const input = screen.getByLabelText('JSON input');
    fireEvent.change(input, { target: { value: '{"a":1}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Format JSON' }));
    const getResult = () => screen.getByRole('region', { name: 'Result' });
    expect(getResult().textContent).toBe('{\n  "a": 1\n}');
    fireEvent.click(screen.getByRole('button', { name: 'Compact JSON' }));
    expect(getResult().textContent).toBe('{"a":1}');
    fireEvent.change(input, {
      target: { value: '{"large":9007199254740993,"nested":[{},{"x":"a,b"}]}' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Compact JSON' }));
    expect(getResult().textContent).toBe(
      '{"large":9007199254740993,"nested":[{},{"x":"a,b"}]}',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Format JSON' }));
    expect(getResult().textContent).toBe(
      '{\n  "large": 9007199254740993,\n  "nested": [\n    {},\n    {\n      "x": "a,b"\n    }\n  ]\n}',
    );
    fireEvent.change(input, { target: { value: '{' } });
    fireEvent.click(screen.getByRole('button', { name: 'Format JSON' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(toast).toHaveBeenCalledWith(
      expect.stringContaining('Invalid JSON:'),
      {
        type: 'error',
      },
    );
    expect(screen.queryByLabelText('Result')).not.toBeInTheDocument();
  });

  it('highlights JSON keys, strings, numbers, and literals', () => {
    render(<JsonTool />);
    fireEvent.change(screen.getByLabelText('JSON input'), {
      target: {
        value: '{"name":"Ada","active":true,"score":42,"note":null}',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Format JSON' }));

    const result = screen.getByRole('region', { name: 'Result' });
    expect(result.textContent).toBe(
      '{\n  "name": "Ada",\n  "active": true,\n  "score": 42,\n  "note": null\n}',
    );
    expect(result.querySelectorAll('.json-key')).toHaveLength(4);
    expect(result.querySelector('.json-string')).toHaveTextContent('"Ada"');
    expect(result.querySelector('.json-number')).toHaveTextContent('42');
    expect(result.querySelectorAll('.json-literal')).toHaveLength(2);
  });

  it('adjusts the JSON result text size without changing the copied result', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    render(<JsonTool />);
    fireEvent.change(screen.getByLabelText('JSON input'), {
      target: { value: '{"a":1}' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Format JSON' }));

    const result = screen.getByRole('region', { name: 'Result' });
    const decrease = screen.getByRole('button', {
      name: 'Decrease result text size',
    });
    const increase = screen.getByRole('button', {
      name: 'Increase result text size',
    });
    fireEvent.click(increase);
    expect(result).toHaveStyle({ fontSize: '1.1em' });
    fireEvent.click(decrease);
    fireEvent.click(decrease);
    expect(result).toHaveStyle({ fontSize: '0.9em' });
    fireEvent.click(screen.getByRole('button', { name: 'Copy result' }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith('{\n  "a": 1\n}'),
    );
    for (let i = 0; i < 8; i += 1) fireEvent.click(decrease);
    expect(decrease).toBeDisabled();
    expect(result).toHaveStyle({ fontSize: '0.1em' });
  });

  it.each(['Copy JSON result', 'Copy result'])(
    'copies the JSON result and reports failures using toasts: %s',
    async buttonName => {
      const writeText = vi
        .fn()
        .mockResolvedValueOnce(undefined)
        .mockRejectedValueOnce(new Error('Denied'));
      vi.stubGlobal('navigator', { clipboard: { writeText } });
      render(<JsonTool />);
      fireEvent.change(screen.getByLabelText('JSON input'), {
        target: { value: '{"a":1}' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Format JSON' }));

      const copy = screen.getByRole('button', { name: 'Copy JSON result' });
      expect(copy).toHaveTextContent('Copy');
      expect(copy).toHaveStyle({ width: '40px', height: '40px' });
      const controls = copy.parentElement;
      expect(controls).toBe(
        screen.getByRole('button', { name: 'Decrease result text size' })
          .parentElement,
      );
      expect(controls).toBe(
        screen.getByRole('button', { name: 'Increase result text size' })
          .parentElement,
      );
      expect(controls).toHaveStyle({ position: 'sticky', top: '0' });
      const button = screen.getByRole('button', { name: buttonName });
      fireEvent.click(button);
      await waitFor(() =>
        expect(writeText).toHaveBeenCalledWith('{\n  "a": 1\n}'),
      );
      await waitFor(() =>
        expect(toast).toHaveBeenCalledWith('Copied to clipboard!', {
          type: 'success',
        }),
      );
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      fireEvent.click(button);
      await waitFor(() =>
        expect(toast).toHaveBeenCalledWith('Could not copy to clipboard.', {
          type: 'error',
        }),
      );
    },
  );

  it('shows JSON control tooltips below the buttons on hover', async () => {
    render(<JsonTool />);
    fireEvent.change(screen.getByLabelText('JSON input'), {
      target: { value: '{}' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Format JSON' }));

    for (const name of [
      'Copy JSON result',
      'Decrease result text size',
      'Increase result text size',
    ]) {
      const button = screen.getByRole('button', { name });
      fireEvent.pointerMove(button, { pointerType: 'mouse' });
      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toHaveTextContent(name);
      expect(tooltip.closest('[data-side]')).toHaveAttribute(
        'data-side',
        'bottom',
      );
      fireEvent.pointerLeave(button, { pointerType: 'mouse' });
    }
  });
});
