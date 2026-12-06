import { useState } from 'react';
import { Button, TextField } from '@radix-ui/themes';
import { ToolLayout, ToolOutput } from './ToolLayout';

const UuidTool = () => {
  const [count, setCount] = useState('1');
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState('');

  const generate = () => {
    const quantity = Number(count);
    if (!/^\d+$/.test(count) || quantity < 1 || quantity > 100) {
      setError('Enter a quantity between 1 and 100.');
      setOutput(null);
      return;
    }
    if (!globalThis.crypto?.randomUUID) {
      setError(
        'UUID generation requires a secure context and a compatible browser.',
      );
      setOutput(null);
      return;
    }
    setOutput(
      Array.from({ length: quantity }, () => crypto.randomUUID()).join('\n'),
    );
    setError('');
  };

  return (
    <ToolLayout
      title="UUID Generator"
      description="Generate and copy random version 4 UUIDs."
    >
      <div>
        <label htmlFor="uuid-count">Quantity (1–100)</label>
        <TextField.Root
          className="tool-text-input"
          id="uuid-count"
          type="number"
          min="1"
          max="100"
          value={count}
          onChange={event => {
            setCount(event.target.value);
            setOutput(null);
            setError('');
          }}
        />
      </div>
      <div className="tool-actions tool-actions-full">
        <Button onClick={generate}>Generate UUIDs</Button>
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

export default UuidTool;
