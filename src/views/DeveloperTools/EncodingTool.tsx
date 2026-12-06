import { useState } from 'react';
import { Button, TextArea } from '@radix-ui/themes';
import { ToolLayout, ToolOutput } from './ToolLayout';

type Encoding = 'base64' | 'url' | 'html';

const transform = (input: string, encoding: Encoding, decode: boolean) => {
  if (encoding === 'base64') {
    if (decode) {
      const binary = atob(input);
      return new TextDecoder('utf-8', { fatal: true }).decode(
        Uint8Array.from(binary, character => character.charCodeAt(0)),
      );
    }

    return btoa(
      Array.from(new TextEncoder().encode(input), byte =>
        String.fromCharCode(byte),
      ).join(''),
    );
  }

  if (encoding === 'url') {
    return decode ? decodeURIComponent(input) : encodeURIComponent(input);
  }

  if (decode) {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = input;
    return textarea.value;
  }

  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return input.replace(/[&<>"']/g, character => entities[character]);
};

const EncodingTool = () => {
  const [input, setInput] = useState('');
  const [encoding, setEncoding] = useState<Encoding>('base64');
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState('');

  const reset = () => {
    setOutput(null);
    setError('');
  };

  const run = (decode: boolean) => {
    try {
      setOutput(transform(input, encoding, decode));
      setError('');
    } catch (reason) {
      setOutput(null);
      setError(
        reason instanceof Error ? reason.message : 'Unable to process input.',
      );
    }
  };

  return (
    <ToolLayout
      title="Encoder / Decoder"
      description="Encode or decode Base64, URL components, and HTML entities."
    >
      <div>
        <label htmlFor="encoding-type">Encoding</label>
        <select
          id="encoding-type"
          value={encoding}
          onChange={event => {
            setEncoding(event.target.value as Encoding);
            reset();
          }}
        >
          <option value="base64">
            Base64 (UTF-8)&nbsp;&nbsp;➡️&nbsp;&nbsp;hello → aGVsbG8=
          </option>
          <option value="url">
            URL component&nbsp;&nbsp;➡️&nbsp;&nbsp;hello world → hello%20world
          </option>
          <option value="html">
            {'HTML entities\u00a0\u00a0➡️\u00a0\u00a0<tag> → &lt;tag&gt;'}
          </option>
        </select>
      </div>
      <div>
        <label htmlFor="encoding-input">Input text</label>
        <TextArea
          className="tool-text-input"
          id="encoding-input"
          rows={8}
          size="3"
          value={input}
          onChange={event => {
            setInput(event.target.value);
            reset();
          }}
        />
      </div>
      <div className="tool-actions tool-actions-half">
        <Button onClick={() => run(false)}>Encode</Button>
        <Button variant="outline" onClick={() => run(true)}>
          Decode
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

export default EncodingTool;
