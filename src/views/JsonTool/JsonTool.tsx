import { useState } from 'react';
import { Button, TextArea } from '@radix-ui/themes';
import { notifyError } from '@/utils/notifications';
import { ToolLayout, ToolOutput } from '../shared/ToolLayout/ToolLayout';

const JsonTool = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<string | null>(null);

  const format = (indent: number) => {
    try {
      JSON.parse(input);
      const tokens = input.match(/"(?:\\.|[^"\\])*"|[{}[\],:]|[^\s{}[\],:]+/g);
      if (!tokens) throw new Error('No JSON value found.');
      let level = 0;
      let result = '';
      tokens.forEach((token, index) => {
        const previous = tokens[index - 1];
        const next = tokens[index + 1];
        if (token === '{' || token === '[') {
          result += token;
          level += 1;
          if (indent && next !== '}' && next !== ']') {
            result += `\n${' '.repeat(level * indent)}`;
          }
        } else if (token === '}' || token === ']') {
          level -= 1;
          if (indent && previous !== '{' && previous !== '[') {
            result += `\n${' '.repeat(level * indent)}`;
          }
          result += token;
        } else if (token === ',') {
          result += indent ? `,\n${' '.repeat(level * indent)}` : ',';
        } else if (token === ':') {
          result += indent ? ': ' : ':';
        } else {
          result += token;
        }
      });
      setOutput(result);
    } catch (reason) {
      setOutput(null);
      const message =
        reason instanceof Error ? reason.message : 'Invalid JSON.';
      notifyError(`Invalid JSON: ${message}`);
    }
  };

  return (
    <ToolLayout title="JSON" description="Validate, format, or compact JSON.">
      <div className="json-tool-input">
        <label htmlFor="json-input">JSON input</label>
        <TextArea
          id="json-input"
          rows={10}
          size="3"
          value={input}
          onChange={event => {
            setInput(event.target.value);
            setOutput(null);
          }}
        />
      </div>
      <div className="tool-actions tool-actions-half">
        <Button onClick={() => format(2)}>Format JSON</Button>
        <Button variant="outline" onClick={() => format(0)}>
          Compact JSON
        </Button>
      </div>
      {output !== null && (
        <div className="json-tool-output">
          <ToolOutput value={output} syntaxHighlight />
        </div>
      )}
    </ToolLayout>
  );
};

export default JsonTool;
