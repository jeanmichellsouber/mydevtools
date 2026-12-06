import { useState } from 'react';
import { Button, TextField } from '@radix-ui/themes';
import { ToolLayout, ToolOutput } from './ToolLayout';
import { describeColor, parseColor } from './colorUtils';

const ColorTool = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<ReturnType<typeof describeColor> | null>(
    null,
  );
  const [error, setError] = useState('');

  const convert = () => {
    try {
      setResult(describeColor(parseColor(input)));
      setError('');
    } catch (reason) {
      setResult(null);
      setError(reason instanceof Error ? reason.message : 'Invalid color.');
    }
  };

  return (
    <ToolLayout
      title="Color Converter"
      description="Convert HEX, RGB, and HSL colors and check contrast against white and black."
    >
      <div>
        <label htmlFor="color-input">Color</label>
        <TextField.Root
          id="color-input"
          value={input}
          placeholder="#38a3a5, rgb(56, 163, 165), or hsl(181, 49%, 43%)"
          onChange={event => {
            setInput(event.target.value);
            setResult(null);
            setError('');
          }}
        />
      </div>
      <div className="tool-actions tool-actions-full">
        <Button onClick={convert}>Convert color</Button>
      </div>
      {error && (
        <p className="tool-error" role="alert">
          {error}
        </p>
      )}
      {result && (
        <>
          <div
            role="img"
            aria-label={`Color preview ${result.hex}`}
            style={{
              backgroundColor: result.hex,
              height: 80,
              border: '1px solid var(--gray-7)',
              borderRadius: 6,
            }}
          />
          <ToolOutput value={result.output} />
        </>
      )}
    </ToolLayout>
  );
};

export default ColorTool;
