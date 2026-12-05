import { useState } from 'react';
import { Button, TextArea } from '@radix-ui/themes';
import { BlankWrapper } from '@/components/BlankWrapper';
import { Center } from '@/components/Center';
import { ToolContent } from './ToolLayout.styles';
import type { ToolLayoutProps, ToolOutputProps } from './ToolLayout.types';

export const ToolLayout = ({
  title,
  description,
  children,
}: ToolLayoutProps) => (
  <Center>
    <h1 className="gradientFont1">{title}</h1>
    <p>{description}</p>
    <BlankWrapper>
      <ToolContent>{children}</ToolContent>
    </BlankWrapper>
  </Center>
);

export const ToolOutput = ({ value }: ToolOutputProps) => {
  const [message, setMessage] = useState<{
    value: string;
    text: string;
  } | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setMessage({ value, text: 'Copied to clipboard.' });
    } catch {
      setMessage({ value, text: 'Could not copy to clipboard.' });
    }
  };

  return (
    <div>
      <label htmlFor="tool-result">Result</label>
      <TextArea id="tool-result" value={value} readOnly rows={6} size="3" />
      <Button
        type="button"
        variant="outline"
        onClick={copy}
        style={{ marginTop: 10 }}
      >
        Copy result
      </Button>
      {message?.value === value && <p role="status">{message.text}</p>}
    </div>
  );
};
