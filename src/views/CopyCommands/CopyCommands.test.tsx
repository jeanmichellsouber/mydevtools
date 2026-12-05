import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CopyCommands from './CopyCommands';

vi.mock('react-sortablejs', () => ({
  ReactSortable: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
}));

vi.mock('@/utils/utils', () => ({
  getCommandIconType: () => 'arrow',
  generateSlug: (text: string) =>
    text
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-'),
}));

vi.mock('react-toastify/unstyled', () => ({
  toast: Object.assign(vi.fn(), {
    success: vi.fn(),
    error: vi.fn(),
  }),
}));

describe('CopyCommands', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows an empty state when no command groups exist', () => {
    render(<CopyCommands />);

    expect(
      screen.getByText('No groups of commands found.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Append a new group/i }),
    ).toBeInTheDocument();
  });

  it('opens the add dialog and adds a command group', async () => {
    render(<CopyCommands />);

    fireEvent.click(
      screen.getByRole('button', { name: /Append a new group/i }),
    );

    const dialog = screen
      .getByText(/Add a group of commands/i)
      .closest('form') as HTMLFormElement;
    const title = within(dialog).getByPlaceholderText('Group title');
    fireEvent.change(title, { target: { value: 'Development' } });
    fireEvent.blur(title);

    fireEvent.click(
      within(dialog).getByRole('button', { name: /Add new row/i }),
    );
    fireEvent.change(within(dialog).getByPlaceholderText('Command / String'), {
      target: { value: 'npm install' },
    });

    const saveButton = within(dialog).getByRole('button', {
      name: /Save group of strings/i,
    });
    await waitFor(() => expect(saveButton).not.toBeDisabled());
    fireEvent.click(saveButton);

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem('commands') || '[]');
      expect(saved).toHaveLength(1);
      expect(saved[0].title).toBe('Development');
      expect(saved[0].list[0].command).toBe('npm install');
    });
  });

  it('renders saved command groups and entries', () => {
    localStorage.setItem(
      'commands',
      JSON.stringify([
        {
          id: 'development-1',
          title: 'Development',
          list: [
            { command: 'npm install', hint: 'Install packages', link: false },
          ],
        },
      ]),
    );

    render(<CopyCommands />);

    expect(screen.getByText('Development')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Development/i }));
    expect(screen.getByText('npm install')).toBeInTheDocument();
  });
});
