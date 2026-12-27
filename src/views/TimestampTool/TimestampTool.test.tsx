import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify/unstyled';
import TimestampTool from './TimestampTool';

vi.mock('react-toastify/unstyled', () => ({ toast: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('timestamp tool', () => {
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
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(toast).toHaveBeenCalledWith(
      'Select a date between 0001-01-01 and 9999-12-31.',
      { type: 'error' },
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
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(toast).toHaveBeenCalledWith('The calendar date is invalid.', {
      type: 'error',
    });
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
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(toast).toHaveBeenCalledWith(expect.any(String), { type: 'error' });
  });
});
