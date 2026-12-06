import { useState } from 'react';
import { Button, TextField } from '@radix-ui/themes';
import { ToolLayout, ToolOutput } from './ToolLayout';

const isoDatePattern =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/i;

const TimestampTool = () => {
  const [timestamp, setTimestamp] = useState('');
  const [dateText, setDateText] = useState('');
  const [timeZone, setTimeZone] = useState('UTC');
  const [timeZones] = useState(() =>
    typeof Intl.supportedValuesOf === 'function'
      ? Intl.supportedValuesOf('timeZone')
      : null,
  );
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState('');
  const canSelectDate = dateText === '' || isoDatePattern.test(dateText);

  const reset = () => {
    setOutput(null);
    setError('');
  };

  const convert = (source: 'timestamp' | 'date') => {
    try {
      if (
        source === 'timestamp' &&
        !/^[+-]?\d+(?:\.\d{1,3})?$/.test(timestamp)
      ) {
        throw new Error('Enter Unix seconds with up to three decimal places.');
      }
      if (source === 'date' && !isoDatePattern.test(dateText)) {
        throw new Error('Enter an ISO 8601 date with Z or a numeric offset.');
      }
      if (source === 'date') {
        const [year, month, day] = dateText.slice(0, 10).split('-').map(Number);
        const leapYear =
          year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
        const days = [
          31,
          leapYear ? 29 : 28,
          31,
          30,
          31,
          30,
          31,
          31,
          30,
          31,
          30,
          31,
        ];
        if (month < 1 || month > 12 || day < 1 || day > days[month - 1]) {
          throw new Error('The calendar date is invalid.');
        }
      }
      const date =
        source === 'timestamp'
          ? new Date(Math.round(Number(timestamp) * 1000))
          : new Date(dateText);
      if (Number.isNaN(date.getTime())) {
        throw new Error('The date is invalid or outside the supported range.');
      }
      const formatted = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZoneName: 'short',
      }).format(date);
      setOutput(
        `Unix seconds: ${date.getTime() / 1000}\nISO UTC: ${date.toISOString()}\n${timeZone}: ${formatted}`,
      );
      setError('');
    } catch (reason) {
      setOutput(null);
      setError(
        reason instanceof Error ? reason.message : 'Unable to convert date.',
      );
    }
  };

  return (
    <ToolLayout
      title="Timestamp Converter"
      description="Convert Unix seconds and ISO dates, and display them in an IANA time zone."
    >
      <div>
        <label htmlFor="timestamp-seconds">Unix seconds</label>
        <TextField.Root
          className="tool-text-input"
          id="timestamp-seconds"
          value={timestamp}
          placeholder="1700000000"
          onChange={event => {
            setTimestamp(event.target.value);
            reset();
          }}
        />
      </div>
      <div>
        <label htmlFor="timestamp-date">ISO date with offset</label>
        <div className="timestamp-date-fields">
          <TextField.Root
            className="tool-text-input timestamp-iso-field"
            id="timestamp-date"
            value={dateText}
            placeholder="2024-01-01T12:00:00Z"
            onChange={event => {
              setDateText(event.target.value);
              reset();
            }}
          />
          <TextField.Root
            className="tool-text-input timestamp-calendar-field"
            type="date"
            aria-label="Calendar date"
            aria-describedby={canSelectDate ? undefined : 'calendar-date-hint'}
            min="0001-01-01"
            max="9999-12-31"
            disabled={!canSelectDate}
            value={canSelectDate ? dateText.slice(0, 10) : ''}
            onChange={event => {
              const date = event.target.value;
              if (
                date &&
                (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '0001-01-01')
              ) {
                setOutput(null);
                setError('Select a date between 0001-01-01 and 9999-12-31.');
                return;
              }
              setDateText(
                date
                  ? `${date}${dateText ? dateText.slice(10) : 'T00:00:00Z'}`
                  : '',
              );
              reset();
            }}
          />
        </div>
        {!canSelectDate && (
          <small id="calendar-date-hint">
            Enter a complete ISO date with offset or clear the field to use the
            calendar.
          </small>
        )}
      </div>
      <div>
        <label htmlFor="timestamp-zone">Display time zone (IANA)</label>
        {timeZones ? (
          <select
            id="timestamp-zone"
            value={timeZone}
            onChange={event => {
              setTimeZone(event.target.value);
              reset();
            }}
          >
            <option value="UTC">UTC</option>
            {timeZones
              .filter(zone => zone !== 'UTC')
              .map(zone => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
          </select>
        ) : (
          <>
            <TextField.Root
              className="tool-text-input"
              id="timestamp-zone"
              value={timeZone}
              onChange={event => {
                setTimeZone(event.target.value);
                reset();
              }}
            />
            <small role="status">
              Your browser cannot list time zones. Enter an IANA time zone
              manually.
            </small>
          </>
        )}
      </div>
      <div className="tool-actions tool-actions-half">
        <Button onClick={() => convert('timestamp')}>Convert timestamp</Button>
        <Button variant="outline" onClick={() => convert('date')}>
          Convert date
        </Button>
      </div>
      {error && (
        <p className="tool-error" role="alert">
          {error}
        </p>
      )}
      {output !== null && <ToolOutput value={output} />}
    </ToolLayout>
  );
};

export default TimestampTool;
