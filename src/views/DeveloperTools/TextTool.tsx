import { useState } from 'react';
import { Button, TextArea } from '@radix-ui/themes';
import { ToolLayout, ToolOutput } from './ToolLayout';

const TextTool = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<string | null>(null);

  return (
    <ToolLayout
      title="Text Formatter"
      description="Change capitalization, sort lines alphabetically, or remove duplicate lines."
    >
      <div>
        <label htmlFor="text-input">Input text</label>
        <TextArea
          className="tool-text-input"
          id="text-input"
          rows={10}
          size="3"
          value={input}
          onChange={event => {
            setInput(event.target.value);
            setOutput(null);
          }}
        />
      </div>
      <div className="tool-actions">
        <Button onClick={() => setOutput(input.toUpperCase())}>
          UPPERCASE
        </Button>
        <Button onClick={() => setOutput(input.toLowerCase())}>
          lowercase
        </Button>
        <Button
          onClick={() =>
            setOutput(
              input.replace(
                /\S+/gu,
                word => word[0].toUpperCase() + word.slice(1).toLowerCase(),
              ),
            )
          }
        >
          Title Case
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            setOutput(
              input
                .split('\n')
                .sort((a, b) => a.localeCompare(b))
                .join('\n'),
            )
          }
        >
          Sort lines alphabetically
        </Button>
        <Button
          variant="outline"
          onClick={() => setOutput([...new Set(input.split('\n'))].join('\n'))}
        >
          Remove duplicate lines
        </Button>
      </div>
      {output !== null && <ToolOutput value={output} />}
    </ToolLayout>
  );
};

export default TextTool;
