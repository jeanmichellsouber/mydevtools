/// <reference types="node" />

import { webcrypto } from 'node:crypto';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Theme } from '@radix-ui/themes';
import { useThemeStore } from '@/stores/theme.store';
import JsonTool from './JsonTool';
import EncodingTool from './EncodingTool';
import RegexTool from './RegexTool';
import TimestampTool from './TimestampTool';
import UuidTool from './UuidTool';
import HashTool from './HashTool';
import ColorTool from './ColorTool';
import TextTool from './TextTool';
import { runRegex } from './regexUtils';
import type { RegexRequest, RegexResponse } from './regexUtils';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('developer tools', () => {
  it.each([
    ['Encoder / Decoder', EncodingTool],
    ['Regex Tester', RegexTool],
    ['Timestamps', TimestampTool],
    ['UUID Generator', UuidTool],
    ['Hash Generator', HashTool],
    ['Color Converter', ColorTool],
    ['Text Formatter', TextTool],
  ])('sets a minimum 40px height for %s text inputs', (_name, Tool) => {
    const { container } = render(<Tool />);
    const inputs = container.querySelectorAll('input, textarea');

    expect(inputs.length).toBeGreaterThan(0);
    inputs.forEach(input => {
      expect(
        Number.parseFloat(getComputedStyle(input).minHeight),
      ).toBeGreaterThanOrEqual(40);
      expect(input.parentElement).not.toBeNull();
      expect(
        Number.parseFloat(getComputedStyle(input.parentElement!).minHeight),
      ).toBeGreaterThanOrEqual(40);
    });
  });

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
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid JSON');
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

  it('copies the JSON result and reports failures', async () => {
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
    expect(controls).toHaveStyle({ right: '8px' });
    fireEvent.click(copy);
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith('{\n  "a": 1\n}'),
    );
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Copied to clipboard.',
    );
    fireEvent.click(copy);
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        'Could not copy to clipboard.',
      ),
    );
  });

  it('shows the JSON text size actions on hover', async () => {
    render(<JsonTool />);
    fireEvent.change(screen.getByLabelText('JSON input'), {
      target: { value: '{}' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Format JSON' }));

    const decrease = screen.getByRole('button', {
      name: 'Decrease result text size',
    });
    fireEvent.pointerMove(decrease, { pointerType: 'mouse' });
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'Decrease result text size',
    );
    fireEvent.pointerLeave(decrease, { pointerType: 'mouse' });

    const increase = screen.getByRole('button', {
      name: 'Increase result text size',
    });
    fireEvent.pointerMove(increase, { pointerType: 'mouse' });
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'Increase result text size',
    );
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
    expect(screen.getByRole('alert')).toBeInTheDocument();
    fireEvent.change(encoding, { target: { value: 'url' } });
    fireEvent.change(input, { target: { value: 'a b&c' } });
    fireEvent.click(screen.getByRole('button', { name: 'Encode' }));
    expect(screen.getByLabelText('Result')).toHaveValue('a%20b%26c');
    fireEvent.change(encoding, { target: { value: 'html' } });
    fireEvent.change(input, { target: { value: '&lt;tag&gt; &amp; text' } });
    fireEvent.click(screen.getByRole('button', { name: 'Decode' }));
    expect(screen.getByLabelText('Result')).toHaveValue('<tag> & text');
  });

  it('opens the regex flag reference and closes it with the keyboard', async () => {
    render(<RegexTool />);
    const info = screen.getByRole('button', { name: 'About Regex Tester' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(info);
    const dialog = screen.getByRole('dialog', { name: 'About Regex Tester' });
    expect(
      within(dialog).getByRole('columnheader', { name: 'Flag' }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('columnheader', { name: 'Name' }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('columnheader', { name: 'Meaning' }),
    ).toBeInTheDocument();
    for (const [flag, name, meaning] of [
      ['g', 'Global', 'Finds all matches, not just the first one.'],
      [
        'i',
        'Ignore Case',
        'Ignores differences between uppercase and lowercase.',
      ],
      ['m', 'Multiline', 'Makes ^ and $ match the start and end of each line.'],
      ['s', 'Dot All', 'Allows . to match line breaks as well.'],
      ['u', 'Unicode', 'Enables full Unicode handling.'],
      ['y', 'Sticky', 'Matches exactly at the lastIndex position.'],
      [
        'd',
        'Has Indices',
        'Returns the start and end indices of matched groups.',
      ],
      ['v', 'Unicode Sets', 'Enables advanced Unicode set features.'],
    ]) {
      const row = within(dialog).getByRole('row', {
        name: `${flag} ${name} ${meaning}`,
      });
      expect(row).toBeInTheDocument();
    }

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(info).toHaveFocus();

    fireEvent.click(info);
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }),
    );
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });

  it('uses the application theme for the regex flag dialog', () => {
    const previousTheme = useThemeStore.getState().theme;
    try {
      useThemeStore.setState({ theme: 'dark' });
      render(
        <Theme accentColor="blue">
          <RegexTool />
        </Theme>,
      );
      fireEvent.click(
        screen.getByRole('button', { name: 'About Regex Tester' }),
      );
      const dialog = screen.getByRole('dialog', { name: 'About Regex Tester' });
      expect(dialog).toHaveClass('dark-theme');
      expect(dialog.closest('.rt-DialogOverlay')).toHaveAttribute(
        'data-is-root-theme',
        'false',
      );
    } finally {
      act(() => useThemeStore.setState({ theme: previousTheme }));
    }
  });

  it('tests regex matches and displays capture groups', async () => {
    class MockWorker {
      onmessage: ((event: MessageEvent<RegexResponse>) => void) | null = null;
      onerror: (() => void) | null = null;
      postMessage(request: RegexRequest) {
        queueMicrotask(() =>
          this.onmessage?.(
            new MessageEvent('message', { data: runRegex(request) }),
          ),
        );
      }
      terminate() {}
    }
    vi.stubGlobal('Worker', MockWorker);
    render(<RegexTool />);
    fireEvent.change(screen.getByLabelText('Pattern'), {
      target: { value: '(?<word>\\w+)' },
    });
    fireEvent.change(screen.getByLabelText('Test text'), {
      target: { value: 'one two' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Test expression' }));
    expect(await screen.findByRole('status')).toHaveTextContent('2 match(es)');
    expect(
      screen.getByText('Named groups: {"word":"one"}'),
    ).toBeInTheDocument();
    expect(screen.getAllByTitle('Capture group 1')[0]).toHaveTextContent('one');
    fireEvent.change(screen.getByLabelText('Pattern'), {
      target: { value: '(?=(?<word>\\w+))' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Test expression' }));
    expect(await screen.findAllByTitle('Capture group 1')).not.toHaveLength(0);
    expect(screen.getAllByTitle('Empty match')).not.toHaveLength(0);
    fireEvent.change(screen.getByLabelText('Pattern'), {
      target: { value: '[' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Test expression' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('limits regex matches and handles empty matches without looping', () => {
    const result = runRegex({
      pattern: '(?=a)',
      flags: 'g',
      text: 'a'.repeat(1001),
    });
    expect(result).toHaveProperty('truncated', true);
    if ('matches' in result) {
      expect(result.matches).toHaveLength(1000);
      expect(result.matches[0]).toMatchObject({ index: 0, text: '' });
    }
  });

  it('stops regex execution when the time limit is reached', () => {
    vi.useFakeTimers();
    const terminate = vi.fn();
    class StuckWorker {
      onmessage = null;
      onerror = null;
      postMessage() {}
      terminate = terminate;
    }
    vi.stubGlobal('Worker', StuckWorker);
    render(<RegexTool />);
    fireEvent.click(screen.getByRole('button', { name: 'Test expression' }));
    act(() => vi.advanceTimersByTime(2000));
    expect(terminate).toHaveBeenCalledOnce();
    expect(screen.getByRole('alert')).toHaveTextContent('took too long');
    expect(
      screen.getByRole('button', { name: 'Test expression' }),
    ).toBeEnabled();
  });

  it('selects calendar dates while preserving the ISO time and offset', () => {
    render(<TimestampTool />);
    const isoDate = screen.getByLabelText('ISO date with offset');
    const calendar = screen.getByLabelText('Calendar date');

    fireEvent.change(calendar, { target: { value: '2024-02-29' } });
    expect(isoDate).toHaveValue('2024-02-29T00:00:00Z');
    fireEvent.click(screen.getByRole('button', { name: 'Convert date' }));
    expect(
      (screen.getByLabelText('Result') as HTMLTextAreaElement).value,
    ).toContain('2024-02-29T00:00:00.000Z');

    fireEvent.change(isoDate, {
      target: { value: '2024-01-01T12:34:56.123+02:00' },
    });
    expect(calendar).toHaveValue('2024-01-01');
    expect(screen.queryByLabelText('Result')).not.toBeInTheDocument();
    fireEvent.change(calendar, { target: { value: '2025-03-20' } });
    expect(isoDate).toHaveValue('2025-03-20T12:34:56.123+02:00');
    fireEvent.click(screen.getByRole('button', { name: 'Convert date' }));
    expect(
      (screen.getByLabelText('Result') as HTMLTextAreaElement).value,
    ).toContain('2025-03-20T10:34:56.123Z');

    fireEvent.change(calendar, { target: { value: '' } });
    expect(isoDate).toHaveValue('');
    expect(screen.queryByLabelText('Result')).not.toBeInTheDocument();
  });

  it('protects incomplete ISO input when selecting a calendar date', () => {
    render(<TimestampTool />);
    const isoDate = screen.getByLabelText('ISO date with offset');
    const calendar = screen.getByLabelText('Calendar date');
    fireEvent.change(isoDate, { target: { value: '2024-01-01T12:' } });
    expect(calendar).toBeDisabled();
    expect(calendar).toHaveAccessibleDescription(
      'Enter a complete ISO date with offset or clear the field to use the calendar.',
    );
    expect(isoDate).toHaveValue('2024-01-01T12:');
    fireEvent.change(isoDate, { target: { value: '' } });
    expect(calendar).toBeEnabled();
  });

  it('rejects calendar years outside the supported ISO format', () => {
    render(<TimestampTool />);
    const isoDate = screen.getByLabelText('ISO date with offset');
    const calendar = screen.getByLabelText('Calendar date');
    fireEvent.change(calendar, { target: { value: '2024-01-01' } });
    fireEvent.click(screen.getByRole('button', { name: 'Convert date' }));
    fireEvent.change(calendar, { target: { value: '10000-01-01' } });
    expect(isoDate).toHaveValue('2024-01-01T00:00:00Z');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Select a date between 0001-01-01 and 9999-12-31.',
    );
    expect(screen.queryByLabelText('Result')).not.toBeInTheDocument();
  });

  it('converts seconds and offset dates and rejects invalid dates', () => {
    render(<TimestampTool />);
    fireEvent.change(screen.getByLabelText('Unix seconds'), {
      target: { value: '1.001' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Convert timestamp' }));
    expect(
      (screen.getByLabelText('Result') as HTMLTextAreaElement).value,
    ).toContain('1970-01-01T00:00:01.001Z');
    fireEvent.change(screen.getByLabelText('ISO date with offset'), {
      target: { value: '2024-01-01T12:00:00+02:00' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Convert date' }));
    expect(
      (screen.getByLabelText('Result') as HTMLTextAreaElement).value,
    ).toContain('2024-01-01T10:00:00.000Z');
    fireEvent.change(screen.getByLabelText('ISO date with offset'), {
      target: { value: '2024-02-31T12:00:00Z' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Convert date' }));
    expect(screen.getByRole('alert')).toHaveTextContent('invalid');
  });

  it('lists supported time zones and converts using the selected zone', () => {
    render(<TimestampTool />);
    const zone = screen.getByRole('combobox', {
      name: 'Display time zone (IANA)',
    });
    expect(zone).toHaveValue('UTC');
    expect(
      Array.from(zone.querySelectorAll('option'), option => option.value),
    ).toEqual([
      'UTC',
      ...Intl.supportedValuesOf('timeZone').filter(value => value !== 'UTC'),
    ]);
    expect(
      within(zone).getByRole('option', { name: 'UTC' }),
    ).toBeInTheDocument();
    expect(
      within(zone).getByRole('option', { name: 'America/Sao_Paulo' }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Unix seconds'), {
      target: { value: '1704067200' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Convert timestamp' }));
    fireEvent.change(zone, { target: { value: 'America/Sao_Paulo' } });
    expect(screen.queryByLabelText('Result')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Convert timestamp' }));
    expect(
      (screen.getByLabelText('Result') as HTMLTextAreaElement).value,
    ).toContain('America/Sao_Paulo: 31/12/2023, 21:00:00');
  });

  it('allows manual time zone entry when the browser cannot list zones', () => {
    vi.stubGlobal(
      'Intl',
      Object.create(Intl, { supportedValuesOf: { value: undefined } }),
    );
    render(<TimestampTool />);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Your browser cannot list time zones.',
    );
    fireEvent.change(screen.getByLabelText('Display time zone (IANA)'), {
      target: { value: 'invalid-zone' },
    });
    fireEvent.change(screen.getByLabelText('Unix seconds'), {
      target: { value: '0' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Convert timestamp' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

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
    expect(screen.getByRole('alert')).toHaveTextContent('between 1 and 100');
  });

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
    expect(screen.getByRole('alert')).toHaveTextContent('64 hexadecimal');
  });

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
    expect(screen.getByRole('alert')).toBeInTheDocument();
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
      expect(screen.getByRole('status')).toHaveTextContent('Could not copy'),
    );

    fireEvent.change(screen.getByLabelText('Color'), {
      target: { value: '#000' },
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Copy HEX: #77EE55' }),
    ).not.toBeInTheDocument();
  });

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
    expect(screen.getByLabelText('Result')).toHaveValue('alpha\nbeta\nbeta');
    fireEvent.click(screen.getByRole('button', { name: 'UPPERCASE' }));
    expect(screen.getByLabelText('Result')).toHaveValue('BETA\nALPHA\nBETA');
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
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Could not copy',
    );
  });
});
