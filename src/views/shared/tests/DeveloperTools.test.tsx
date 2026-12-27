import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EncodingTool from '../../EncodingTool/EncodingTool';
import RegexTool from '../../RegexTool/RegexTool';
import TimestampTool from '../../TimestampTool/TimestampTool';
import UuidTool from '../../UuidTool/UuidTool';
import HashTool from '../../HashTool/HashTool';
import ColorTool from '../../ColorTool/ColorTool';
import TextTool from '../../TextTool/TextTool';

vi.mock('react-toastify/unstyled', () => ({ toast: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('developer tools', () => {
  it.each([
    ['Encoder / Decoder', EncodingTool],
    ['Regex Tester', RegexTool],
    ['Timestamps', TimestampTool],
    ['UUID Generator', UuidTool],
    ['Hash Generator', HashTool],
    ['Color Converter', ColorTool],
    ['Text Formatter', TextTool],
  ])('sets a minimum 40px height for %s text inputs', (_name, Tool) => {
    const { container } = render(<Tool />);
    const inputs = container.querySelectorAll('input, textarea');

    expect(inputs.length).toBeGreaterThan(0);
    inputs.forEach(input => {
      expect(
        Number.parseFloat(getComputedStyle(input).minHeight),
      ).toBeGreaterThanOrEqual(40);
      expect(input.parentElement).not.toBeNull();
      expect(
        Number.parseFloat(getComputedStyle(input.parentElement!).minHeight),
      ).toBeGreaterThanOrEqual(40);
    });
  });
});
