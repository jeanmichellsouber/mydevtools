import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify/unstyled';
import CopyCommands from './CopyCommands';
import { useAuthStore } from '@/stores/auth.store';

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
    useAuthStore.setState({ user: null, isLoading: false });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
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

  it('notifies when the import file cannot be read', async () => {
    class FailedFileReader {
      onload = null;
      onerror: (() => void) | null = null;
      readAsText() {
        this.onerror?.();
      }
    }
    vi.stubGlobal('FileReader', FailedFileReader);
    render(<CopyCommands />);
    fireEvent.click(screen.getByRole('button', { name: /Import \/ Export/i }));
    const file = new File(['{}'], 'commands.json', {
      type: 'application/json',
    });
    const fileInput = screen.getByLabelText(/Select a .json file/i);
    fireEvent.change(fileInput, {
      target: { files: [file] },
    });
    fireEvent.submit(fileInput.closest('form')!);

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Error reading file. Please try again.',
      ),
    );
  });

  it('notifies when deleting command groups cannot be saved', () => {
    localStorage.setItem(
      'commands',
      JSON.stringify([{ id: 'one', title: 'One', list: [] }]),
    );
    render(<CopyCommands />);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });
    fireEvent.click(screen.getByRole('button', { name: /Delete all/i }));
    fireEvent.click(screen.getByRole('button', { name: /Yes, delete all/i }));

    expect(toast).toHaveBeenCalledWith('Could not save command groups.', {
      type: 'error',
    });
    expect(toast).not.toHaveBeenCalledWith(
      'All groups of commands deleted successfully!',
      { type: 'success' },
    );
    expect(screen.getByText('One')).toBeInTheDocument();
  });

  it('loads command groups from the API for an authenticated user', async () => {
    useAuthStore.setState({
      user: {
        id: 1,
        name: 'Jean Michell',
        email_address: 'jean@example.com',
      },
      isLoading: false,
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          data: JSON.stringify([
            {
              id: 'server-1',
              title: 'Server Commands',
              list: [{ command: 'git status', hint: '', link: false }],
            },
          ]),
          lock_version: 1,
        }),
      }),
    );

    render(<CopyCommands />);

    expect(await screen.findByText('Server Commands')).toBeInTheDocument();
  });
});
