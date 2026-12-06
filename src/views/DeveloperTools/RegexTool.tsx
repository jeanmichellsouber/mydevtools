import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Dialog,
  Table,
  TextArea,
  TextField,
  Theme,
} from '@radix-ui/themes';
import { MdInfoOutline } from 'react-icons/md';
import { useThemeStore } from '@/stores/theme.store';
import { ToolLayout } from './ToolLayout';
import type { RegexResponse } from './regexUtils';

const regexFlags = [
  ['g', 'Global', 'Finds all matches, not just the first one.'],
  ['i', 'Ignore Case', 'Ignores differences between uppercase and lowercase.'],
  ['m', 'Multiline', 'Makes ^ and $ match the start and end of each line.'],
  ['s', 'Dot All', 'Allows . to match line breaks as well.'],
  ['u', 'Unicode', 'Enables full Unicode handling.'],
  ['y', 'Sticky', 'Matches exactly at the lastIndex position.'],
  ['d', 'Has Indices', 'Returns the start and end indices of matched groups.'],
  ['v', 'Unicode Sets', 'Enables advanced Unicode set features.'],
];

const RegexTool = () => {
  const theme = useThemeStore(state => state.theme);
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('');
  const [result, setResult] = useState<RegexResponse | null>(null);
  const [running, setRunning] = useState(false);
  const active = useRef<{ worker: Worker; timer: number } | null>(null);

  const stop = () => {
    if (active.current) {
      active.current.worker.terminate();
      clearTimeout(active.current.timer);
      active.current = null;
    }
  };

  useEffect(() => stop, []);

  const reset = () => {
    stop();
    setRunning(false);
    setResult(null);
  };

  const run = () => {
    reset();
    try {
      const worker = new Worker(new URL('./regex.worker.ts', import.meta.url), {
        type: 'module',
      });
      setRunning(true);
      const timer = window.setTimeout(() => {
        stop();
        setRunning(false);
        setResult({
          error:
            'The expression took too long to run. Simplify the pattern or input.',
        });
      }, 2000);
      active.current = { worker, timer };
      worker.onmessage = (event: MessageEvent<RegexResponse>) => {
        if (active.current?.worker !== worker) return;
        stop();
        setRunning(false);
        setResult(event.data);
      };
      worker.onerror = () => {
        if (active.current?.worker !== worker) return;
        stop();
        setRunning(false);
        setResult({ error: 'Unable to run the expression in a worker.' });
      };
      worker.postMessage({ pattern, flags, text });
    } catch (reason) {
      stop();
      setRunning(false);
      setResult({
        error:
          reason instanceof Error
            ? reason.message
            : 'Unable to start a worker.',
      });
    }
  };

  const highlighted = () => {
    if (!result || 'error' in result) return null;
    type Event = {
      matchDelta: number;
      groups: { index: number; delta: number }[];
      emptyMatches: number;
      emptyGroups: number[];
    };
    const events = new Map<number, Event>();
    const eventAt = (index: number) => {
      let event = events.get(index);
      if (!event) {
        event = { matchDelta: 0, groups: [], emptyMatches: 0, emptyGroups: [] };
        events.set(index, event);
      }
      return event;
    };

    eventAt(0);
    eventAt(text.length);
    result.matches.forEach(match => {
      if (match.text.length === 0) {
        eventAt(match.index).emptyMatches += 1;
      } else {
        eventAt(match.index).matchDelta += 1;
        eventAt(match.index + match.text.length).matchDelta -= 1;
      }
      match.groupRanges.forEach((range, group) => {
        if (!range) return;
        const [start, end] = range;
        if (start === end) {
          eventAt(start).emptyGroups.push(group + 1);
        } else {
          eventAt(start).groups.push({ index: group + 1, delta: 1 });
          eventAt(end).groups.push({ index: group + 1, delta: -1 });
        }
      });
    });

    const positions = [...events.keys()].sort((a, b) => a - b);
    const activeGroups = new Map<number, number>();
    let activeMatches = 0;
    const fragments = positions.map((position, index) => {
      const event = events.get(position);
      if (!event) return null;
      activeMatches += event.matchDelta;
      event.groups.forEach(group => {
        const count = (activeGroups.get(group.index) ?? 0) + group.delta;
        if (count === 0) activeGroups.delete(group.index);
        else activeGroups.set(group.index, count);
      });
      const groupNumbers = [...activeGroups.keys()].sort((a, b) => a - b);
      const segment = text.slice(position, positions[index + 1] ?? position);
      return (
        <span key={position}>
          {Array.from({ length: event.emptyMatches }, (_, i) => (
            <mark key={`match-${i}`} title="Empty match">
              ∅
            </mark>
          ))}
          {event.emptyGroups.map((group, i) => (
            <mark
              className="regex-group"
              key={`group-${i}`}
              title={`Empty capture group ${group}`}
            >
              ∅
            </mark>
          ))}
          {groupNumbers.length > 0 ? (
            <mark
              className="regex-group"
              title={`Capture group${groupNumbers.length > 1 ? 's' : ''} ${groupNumbers.join(', ')}`}
            >
              {segment}
            </mark>
          ) : activeMatches > 0 ? (
            <mark>{segment}</mark>
          ) : (
            segment
          )}
        </span>
      );
    });
    return <pre aria-label="Highlighted matches">{fragments}</pre>;
  };

  return (
    <ToolLayout
      title="Regex Tester"
      titleAction={
        <Dialog.Root>
          <Dialog.Trigger>
            <Button
              type="button"
              variant="ghost"
              color="gray"
              aria-label="About Regex Tester"
              style={{ minWidth: 40, minHeight: 40, cursor: 'pointer' }}
            >
              <MdInfoOutline size={24} aria-hidden="true" />
            </Button>
          </Dialog.Trigger>
          <Theme appearance={theme} asChild>
            <Dialog.Content maxWidth="800px" className={`${theme}-theme`}>
              <Dialog.Title className="gradientFont1">
                About Regex Tester
              </Dialog.Title>
              <Dialog.Description size="2" mb="4">
                JavaScript regular expression flags and their meanings.
              </Dialog.Description>
              <Table.Root variant="surface">
                <Table.Header>
                  <Table.Row>
                    <Table.ColumnHeaderCell>Flag</Table.ColumnHeaderCell>
                    <Table.ColumnHeaderCell>Name</Table.ColumnHeaderCell>
                    <Table.ColumnHeaderCell>Meaning</Table.ColumnHeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {regexFlags.map(([flag, name, meaning]) => (
                    <Table.Row key={flag}>
                      <Table.RowHeaderCell>
                        <code>{flag}</code>
                      </Table.RowHeaderCell>
                      <Table.Cell>{name}</Table.Cell>
                      <Table.Cell>{meaning}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
              <hr />
              <div className="d-flex1" style={{ justifyContent: 'flex-end' }}>
                <Dialog.Close>
                  <Button size="2" variant="outline" color="gray">
                    Close
                  </Button>
                </Dialog.Close>
              </div>
            </Dialog.Content>
          </Theme>
        </Dialog.Root>
      }
      description="Test JavaScript regular expressions and inspect matches and capture groups."
    >
      <div>
        <label htmlFor="regex-pattern">Pattern</label>
        <TextField.Root
          className="tool-text-input"
          id="regex-pattern"
          value={pattern}
          onChange={event => {
            setPattern(event.target.value);
            reset();
          }}
        />
      </div>
      <div>
        <label htmlFor="regex-flags">Flags</label>
        <TextField.Root
          className="tool-text-input"
          id="regex-flags"
          value={flags}
          onChange={event => {
            setFlags(event.target.value);
            reset();
          }}
        />
      </div>
      <div>
        <label htmlFor="regex-text">Test text</label>
        <TextArea
          className="tool-text-input"
          id="regex-text"
          rows={8}
          size="3"
          value={text}
          onChange={event => {
            setText(event.target.value);
            reset();
          }}
        />
      </div>
      <div className="tool-actions tool-actions-full">
        <Button onClick={run} disabled={running}>
          {running ? 'Testing…' : 'Test expression'}
        </Button>
      </div>
      {result && 'error' in result && (
        <p className="tool-error" role="alert">
          {result.error}
        </p>
      )}
      {result && 'matches' in result && (
        <section aria-label="Regex results">
          <p role="status">
            {result.matches.length} match(es)
            {result.truncated ? ' (limited to 1,000)' : ''}.
          </p>
          <p>
            Capture groups are highlighted separately. ∅ represents an empty
            match or group.
          </p>
          {highlighted()}
          <ol>
            {result.matches.map((match, index) => (
              <li key={index}>
                <strong>Match {index + 1}</strong> at index {match.index}:{' '}
                {JSON.stringify(match.text)}
                {match.groups.length > 0 && (
                  <div>Groups: {JSON.stringify(match.groups)}</div>
                )}
                {Object.keys(match.namedGroups).length > 0 && (
                  <div>Named groups: {JSON.stringify(match.namedGroups)}</div>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
    </ToolLayout>
  );
};

export default RegexTool;
