import { useState } from 'react';
import { Button, TextArea } from '@radix-ui/themes';
import { ToolLayout, ToolOutput } from '../shared/ToolLayout/ToolLayout';

const TextTool = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<string | null>(null);

  const apply = (transform: (text: string) => string) => {
    setOutput(previous => transform(previous ?? input));
  };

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
        <Button onClick={() => apply(text => text.toUpperCase())}>
          UPPERCASE
        </Button>
        <Button onClick={() => apply(text => text.toLowerCase())}>
          lowercase
        </Button>
        <Button
          onClick={() =>
            apply(text =>
              text.replace(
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
            apply(text =>
              text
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
          onClick={() =>
            apply(text => [...new Set(text.split('\n'))].join('\n'))
          }
        >
          Remove duplicate lines
        </Button>
      </div>
      {output !== null && <ToolOutput value={output} />}
    </ToolLayout>
  );
};

export default TextTool;
