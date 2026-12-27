import { useState } from 'react';
import { Button, TextField } from '@radix-ui/themes';
import { notifyError } from '@/utils/notifications';
import { ToolLayout, ToolOutput } from '../shared/ToolLayout/ToolLayout';

const UuidTool = () => {
  const [count, setCount] = useState('1');
  const [output, setOutput] = useState<string | null>(null);

  const generate = () => {
    const quantity = Number(count);
    if (!/^\d+$/.test(count) || quantity < 1 || quantity > 100) {
      notifyError('Enter a quantity between 1 and 100.');
      setOutput(null);
      return;
    }
    if (!globalThis.crypto?.randomUUID) {
      notifyError(
        'UUID generation requires a secure context and a compatible browser.',
      );
      setOutput(null);
      return;
    }
    try {
      setOutput(
        Array.from({ length: quantity }, () => crypto.randomUUID()).join('\n'),
      );
    } catch {
      setOutput(null);
      notifyError('Unable to generate UUIDs.');
    }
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
          }}
        />
      </div>
      <div className="tool-actions tool-actions-full">
        <Button onClick={generate}>Generate UUIDs</Button>
      </div>
      {output !== null && <ToolOutput value={output} />}
    </ToolLayout>
  );
};

export default UuidTool;
