import { useState, type ReactNode } from 'react';
import { Button, TextArea } from '@radix-ui/themes';
import { BsCopy } from 'react-icons/bs';
import { BlankWrapper } from '@/components/BlankWrapper';
import { Center } from '@/components/Center';
import CustomTooltip from '@/components/CustomTooltip/CustomTooltip';
import { ToolContent } from './ToolLayout.styles';
import type { ToolLayoutProps, ToolOutputProps } from './ToolLayout.types';

const highlightJson = (value: string): ReactNode[] => {
  const tokenPattern =
    /"(?:\\.|[^"\\])*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|\b(?:true|false|null)\b|[{}:,]|\[|\]/g;
  const highlighted: ReactNode[] = [];
  let position = 0;

  for (const [index, match] of Array.from(
    value.matchAll(tokenPattern),
  ).entries()) {
    const token = match[0];
    const start = match.index ?? position;

    if (start > position) highlighted.push(value.slice(position, start));

    const end = start + token.length;
    const className = token.startsWith('"')
      ? /^\s*:/.test(value.slice(end))
        ? 'json-key'
        : 'json-string'
      : /^-?\d/.test(token)
        ? 'json-number'
        : token === 'true' || token === 'false' || token === 'null'
          ? 'json-literal'
          : 'json-punctuation';

    highlighted.push(
      <span className={className} key={`${start}-${index}`}>
        {token}
      </span>,
    );
    position = end;
  }

  if (position < value.length) highlighted.push(value.slice(position));
  return highlighted;
};

export const ToolLayout = ({
  title,
  titleAction,
  description,
  children,
}: ToolLayoutProps) => (
  <Center>
    {titleAction ? (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <h1 className="gradientFont1">{title}</h1>
        {titleAction}
      </div>
    ) : (
      <h1 className="gradientFont1">{title}</h1>
    )}
    <p>{description}</p>
    <BlankWrapper>
      <ToolContent>{children}</ToolContent>
    </BlankWrapper>
  </Center>
);

export const ToolOutput = ({
  value,
  syntaxHighlight = false,
}: ToolOutputProps) => {
  const [message, setMessage] = useState<{
    value: string;
    text: string;
  } | null>(null);
  const [fontSizeStep, setFontSizeStep] = useState(10);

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
      {syntaxHighlight ? (
        <>
          <label id="tool-result-label">Result</label>
          <div className="json-result-wrapper">
            <div className="json-result-controls">
              <CustomTooltip content="Copy JSON result">
                <Button
                  className="json-result-copy"
                  type="button"
                  size="1"
                  variant="soft"
                  aria-label="Copy JSON result"
                  aria-controls="tool-result"
                  onClick={copy}
                >
                  <BsCopy size={16} aria-hidden="true" />
                  Copy
                </Button>
              </CustomTooltip>
              <CustomTooltip content="Decrease result text size">
                <Button
                  type="button"
                  size="1"
                  variant="soft"
                  aria-label="Decrease result text size"
                  aria-controls="tool-result"
                  disabled={fontSizeStep <= 1}
                  onClick={() => setFontSizeStep(size => size - 1)}
                >
                  -
                </Button>
              </CustomTooltip>
              <CustomTooltip content="Increase result text size">
                <Button
                  type="button"
                  size="1"
                  variant="soft"
                  aria-label="Increase result text size"
                  aria-controls="tool-result"
                  onClick={() => setFontSizeStep(size => size + 1)}
                >
                  +
                </Button>
              </CustomTooltip>
            </div>
            <pre
              id="tool-result"
              className="json-result"
              role="region"
              aria-labelledby="tool-result-label"
              style={{ fontSize: `${fontSizeStep / 10}em` }}
            >
              {highlightJson(value)}
            </pre>
          </div>
        </>
      ) : (
        <>
          <label htmlFor="tool-result">Result</label>
          <TextArea id="tool-result" value={value} readOnly rows={6} size="3" />
        </>
      )}
      <Button
        type="button"
        variant="outline"
        onClick={copy}
        style={{ marginTop: 10, minHeight: 40, width: '100%' }}
      >
        <BsCopy aria-hidden="true" />
        Copy result
      </Button>
      {message?.value === value && <p role="status">{message.text}</p>}
    </div>
  );
};
