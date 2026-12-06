import { useState } from 'react';
import { Button, TextField } from '@radix-ui/themes';
import { ToolLayout, ToolOutput } from './ToolLayout';

const TimestampTool = () => {
  const [timestamp, setTimestamp] = useState('');
  const [dateText, setDateText] = useState('');
  const [timeZone, setTimeZone] = useState('UTC');
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState('');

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
      if (
        source === 'date' &&
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/i.test(
          dateText,
        )
      ) {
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
        <TextField.Root
          id="timestamp-date"
          value={dateText}
          placeholder="2024-01-01T12:00:00Z"
          onChange={event => {
            setDateText(event.target.value);
            reset();
          }}
        />
      </div>
      <div>
        <label htmlFor="timestamp-zone">Display time zone (IANA)</label>
        <TextField.Root
          id="timestamp-zone"
          value={timeZone}
          placeholder="UTC or America/Sao_Paulo"
          onChange={event => {
            setTimeZone(event.target.value);
            reset();
          }}
        />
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
