import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Theme } from '@radix-ui/themes';
import { toast } from 'react-toastify/unstyled';
import { useThemeStore } from '@/stores/theme.store';
import RegexTool from './RegexTool';
import { runRegex } from './regexUtils';
import type { RegexRequest, RegexResponse } from './regexUtils';

vi.mock('react-toastify/unstyled', () => ({ toast: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('regex tool', () => {
  it('opens the regex flag reference and closes it with the keyboard', async () => {
    render(<RegexTool />);
    const info = screen.getByRole('button', { name: 'About Regex Tester' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(info);
    const dialog = screen.getByRole('dialog', { name: 'About Regex Tester' });
    expect(
      within(dialog).getByRole('columnheader', { name: 'Flag' }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('columnheader', { name: 'Name' }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('columnheader', { name: 'Meaning' }),
    ).toBeInTheDocument();
    for (const [flag, name, meaning] of [
      ['g', 'Global', 'Finds all matches, not just the first one.'],
      [
        'i',
        'Ignore Case',
        'Ignores differences between uppercase and lowercase.',
      ],
      ['m', 'Multiline', 'Makes ^ and $ match the start and end of each line.'],
      ['s', 'Dot All', 'Allows . to match line breaks as well.'],
      ['u', 'Unicode', 'Enables full Unicode handling.'],
      ['y', 'Sticky', 'Matches exactly at the lastIndex position.'],
      [
        'd',
        'Has Indices',
        'Returns the start and end indices of matched groups.',
      ],
      ['v', 'Unicode Sets', 'Enables advanced Unicode set features.'],
    ]) {
      const row = within(dialog).getByRole('row', {
        name: `${flag} ${name} ${meaning}`,
      });
      expect(row).toBeInTheDocument();
    }

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(info).toHaveFocus();

    fireEvent.click(info);
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }),
    );
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });

  it('uses the application theme for the regex flag dialog', () => {
    const previousTheme = useThemeStore.getState().theme;
    try {
      useThemeStore.setState({ theme: 'dark' });
      render(
        <Theme accentColor="blue">
          <RegexTool />
        </Theme>,
      );
      fireEvent.click(
        screen.getByRole('button', { name: 'About Regex Tester' }),
      );
      const dialog = screen.getByRole('dialog', { name: 'About Regex Tester' });
      expect(dialog).toHaveClass('dark-theme');
      expect(dialog.closest('.rt-DialogOverlay')).toHaveAttribute(
        'data-is-root-theme',
        'false',
      );
    } finally {
      act(() => useThemeStore.setState({ theme: previousTheme }));
    }
  });

  it('tests regex matches and displays capture groups', async () => {
    class MockWorker {
      onmessage: ((event: MessageEvent<RegexResponse>) => void) | null = null;
      onerror: (() => void) | null = null;
      postMessage(request: RegexRequest) {
        queueMicrotask(() =>
          this.onmessage?.(
            new MessageEvent('message', { data: runRegex(request) }),
          ),
        );
      }
      terminate() {}
    }
    vi.stubGlobal('Worker', MockWorker);
    render(<RegexTool />);
    fireEvent.change(screen.getByLabelText('Pattern'), {
      target: { value: '(?<word>\\w+)' },
    });
    fireEvent.change(screen.getByLabelText('Test text'), {
      target: { value: 'one two' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Test expression' }));
    expect(await screen.findByRole('status')).toHaveTextContent('2 match(es)');
    expect(
      screen.getByText('Named groups: {"word":"one"}'),
    ).toBeInTheDocument();
    expect(screen.getAllByTitle('Capture group 1')[0]).toHaveTextContent('one');
    fireEvent.change(screen.getByLabelText('Pattern'), {
      target: { value: '(?=(?<word>\\w+))' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Test expression' }));
    expect(await screen.findAllByTitle('Capture group 1')).not.toHaveLength(0);
    expect(screen.getAllByTitle('Empty match')).not.toHaveLength(0);
    fireEvent.change(screen.getByLabelText('Pattern'), {
      target: { value: '[' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Test expression' }));
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(expect.any(String), { type: 'error' }),
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Regex results' }),
    ).not.toBeInTheDocument();
  });

  it('limits regex matches and handles empty matches without looping', () => {
    const result = runRegex({
      pattern: '(?=a)',
      flags: 'g',
      text: 'a'.repeat(1001),
    });
    expect(result).toHaveProperty('truncated', true);
    if ('matches' in result) {
      expect(result.matches).toHaveLength(1000);
      expect(result.matches[0]).toMatchObject({ index: 0, text: '' });
    }
  });

  it('stops regex execution when the time limit is reached', () => {
    vi.useFakeTimers();
    const terminate = vi.fn();
    class StuckWorker {
      onmessage = null;
      onerror = null;
      postMessage() {}
      terminate = terminate;
    }
    vi.stubGlobal('Worker', StuckWorker);
    render(<RegexTool />);
    fireEvent.click(screen.getByRole('button', { name: 'Test expression' }));
    act(() => vi.advanceTimersByTime(2000));
    expect(terminate).toHaveBeenCalledOnce();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(toast).toHaveBeenCalledWith(
      expect.stringContaining('took too long'),
      { type: 'error' },
    );
    expect(
      screen.getByRole('button', { name: 'Test expression' }),
    ).toBeEnabled();
  });
});
