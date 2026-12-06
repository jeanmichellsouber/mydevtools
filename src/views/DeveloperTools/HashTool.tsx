import { useRef, useState } from 'react';
import { Button, TextArea, TextField } from '@radix-ui/themes';
import { ToolLayout, ToolOutput } from './ToolLayout';

type Algorithm = 'SHA-256' | 'SHA-384' | 'SHA-512';

const HashTool = () => {
  const [input, setInput] = useState('');
  const [algorithm, setAlgorithm] = useState<Algorithm>('SHA-256');
  const [expected, setExpected] = useState('');
  const [output, setOutput] = useState<string | null>(null);
  const [verification, setVerification] = useState('');
  const [error, setError] = useState('');
  const request = useRef(0);

  const reset = () => {
    request.current += 1;
    setOutput(null);
    setVerification('');
    setError('');
  };

  const hash = async () => {
    const currentRequest = ++request.current;
    setOutput(null);
    setVerification('');
    setError('');
    if (!globalThis.crypto?.subtle) {
      setError('Hashing requires a secure context and a compatible browser.');
      return;
    }
    const expectedValue = expected.trim();
    const length = Number(algorithm.slice(4)) / 4;
    if (
      expectedValue &&
      (!/^[\da-f]+$/i.test(expectedValue) || expectedValue.length !== length)
    ) {
      setError(`Expected hash must contain ${length} hexadecimal characters.`);
      return;
    }
    try {
      const digest = await crypto.subtle.digest(
        algorithm,
        new TextEncoder().encode(input),
      );
      if (request.current !== currentRequest) return;
      const result = Array.from(new Uint8Array(digest), byte =>
        byte.toString(16).padStart(2, '0'),
      ).join('');
      setOutput(result);
      setVerification(
        expectedValue
          ? result === expectedValue.toLowerCase()
            ? 'Hashes match.'
            : 'Hashes do not match.'
          : '',
      );
    } catch (reason) {
      if (request.current !== currentRequest) return;
      setError(
        reason instanceof Error ? reason.message : 'Unable to calculate hash.',
      );
    }
  };

  return (
    <ToolLayout
      title="Hash Generator"
      description="Calculate and optionally verify a UTF-8 text hash using Web Crypto."
    >
      <div>
        <label htmlFor="hash-algorithm">Algorithm</label>
        <select
          id="hash-algorithm"
          value={algorithm}
          onChange={event => {
            setAlgorithm(event.target.value as Algorithm);
            reset();
          }}
        >
          <option value="SHA-256">SHA-256</option>
          <option value="SHA-384">SHA-384</option>
          <option value="SHA-512">SHA-512</option>
        </select>
      </div>
      <div>
        <label htmlFor="hash-input">Input text</label>
        <TextArea
          className="tool-text-input"
          id="hash-input"
          rows={8}
          size="3"
          value={input}
          onChange={event => {
            setInput(event.target.value);
            reset();
          }}
        />
      </div>
      <div>
        <label htmlFor="hash-expected">Expected hash (optional)</label>
        <TextField.Root
          className="tool-text-input"
          id="hash-expected"
          value={expected}
          onChange={event => {
            setExpected(event.target.value);
            reset();
          }}
        />
      </div>
      <div className="tool-actions tool-actions-full">
        <Button onClick={hash}>Calculate hash</Button>
      </div>
      {error && (
        <p className="tool-error" role="alert">
          {error}
        </p>
      )}
      {verification && <p role="status">{verification}</p>}
      {output !== null && <ToolOutput value={output} />}
    </ToolLayout>
  );
};

export default HashTool;
