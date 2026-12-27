import { useState } from 'react';
import { Button, TextField } from '@radix-ui/themes';
import { BsCopy } from 'react-icons/bs';
import CustomTooltip from '@/components/CustomTooltip/CustomTooltip';
import { notifyError } from '@/utils/notifications';
import { ToolLayout } from '../shared/ToolLayout/ToolLayout';
import { describeColor, parseColor } from './colorUtils';

type ColorResult = ReturnType<typeof describeColor>;

const ColorTool = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<ColorResult | null>(null);
  const [copyStatus, setCopyStatus] = useState<{
    result: ColorResult;
    text: string;
  } | null>(null);

  const copy = async (value: string, copiedResult: ColorResult) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus({ result: copiedResult, text: 'Copied to clipboard.' });
    } catch {
      setCopyStatus(null);
      notifyError('Could not copy to clipboard.');
    }
  };

  const convert = () => {
    try {
      setResult(describeColor(parseColor(input)));
    } catch (reason) {
      setResult(null);
      const message =
        reason instanceof Error ? reason.message : 'Invalid color.';
      notifyError(message);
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
          className="tool-text-input"
          id="color-input"
          value={input}
          placeholder="#38a3a5, rgb(56, 163, 165), or hsl(181, 49%, 43%)"
          onChange={event => {
            setInput(event.target.value);
            setResult(null);
          }}
        />
      </div>
      <div className="tool-actions tool-actions-full">
        <Button onClick={convert}>Convert color</Button>
      </div>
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
          <section aria-label="Result">
            <h2 className="smallerHeading">Result</h2>
            <div className="color-results">
              {[
                ['HEX', result.hex],
                ['RGB', result.rgb],
                ['HSL', result.hsl],
              ].map(([label, value]) => (
                <CustomTooltip content={`Copy ${label}`} key={label}>
                  <Button
                    className="color-result-capsule"
                    type="button"
                    variant="outline"
                    aria-label={`Copy ${label}: ${value}`}
                    onClick={() => copy(value, result)}
                  >
                    <strong>{label}:</strong>
                    <code>{value}</code>
                    <BsCopy aria-hidden="true" />
                  </Button>
                </CustomTooltip>
              ))}
            </div>
            <div className="color-contrast">
              <p>Contrast with white: {result.contrastWhite}</p>
              <p>Contrast with black: {result.contrastBlack}</p>
            </div>
            {copyStatus?.result === result && (
              <p role="status">{copyStatus.text}</p>
            )}
          </section>
        </>
      )}
    </ToolLayout>
  );
};

export default ColorTool;
