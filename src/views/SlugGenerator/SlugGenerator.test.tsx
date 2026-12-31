import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify/unstyled';
import SlugGenerator from './SlugGenerator';
import { useAuthStore } from '@/stores/auth.store';

vi.mock('@/utils/utils', () => ({
  copyToClipboard: vi.fn(),
  generateSlug: (text: string, separator: string) =>
    text.trim().replace(/[^a-zA-Z0-9]+/g, separator),
}));

vi.mock('react-toastify/unstyled', () => ({
  toast: vi.fn(),
}));

describe('SlugGenerator', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({ user: null, isLoading: false });
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('generates and saves a slug when valid text is entered', async () => {
    render(<SlugGenerator />);

    const input = screen.getByPlaceholderText(
      'JIRA-000000 [Bug] A bug was found in the application',
    );
    fireEvent.change(input, { target: { value: 'Hello World' } });

    fireEvent.click(screen.getByRole('button', { name: /Hello-World/i }));

    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem('lastSlugs') || '[]')).toEqual([
        'Hello-World',
      ]);
      expect(screen.getByText('Last used slugs')).toBeInTheDocument();
    });
  });

  it('disables generation for whitespace-only input', () => {
    render(<SlugGenerator />);

    fireEvent.change(
      screen.getByPlaceholderText(
        'JIRA-000000 [Bug] A bug was found in the application',
      ),
      { target: { value: '   ' } },
    );
    const generateButton = screen
      .getAllByRole('button')
      .find(button => button.classList.contains('gradient1'));
    expect(generateButton).toBeDisabled();
  });

  it('notifies clipboard failures without claiming success', async () => {
    vi.mocked(navigator.clipboard.writeText).mockRejectedValueOnce(
      new Error('Denied'),
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<SlugGenerator />);
    fireEvent.change(
      screen.getByPlaceholderText(
        'JIRA-000000 [Bug] A bug was found in the application',
      ),
      { target: { value: 'Hello World' } },
    );
    fireEvent.click(screen.getByRole('button', { name: /Hello-World/i }));

    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith('Could not copy to clipboard.', {
        type: 'error',
      }),
    );
    expect(toast).not.toHaveBeenCalledWith('Copied to clipboard!', {
      type: 'success',
    });
  });

  it('notifies when the slug history cannot be saved', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage full');
    });
    render(<SlugGenerator />);
    fireEvent.change(
      screen.getByPlaceholderText(
        'JIRA-000000 [Bug] A bug was found in the application',
      ),
      { target: { value: 'Hello World' } },
    );
    fireEvent.click(screen.getByRole('button', { name: /Hello-World/i }));

    expect(toast).toHaveBeenCalledWith('Could not save slug history.', {
      type: 'error',
    });
    expect(screen.queryByText('Last used slugs')).not.toBeInTheDocument();
  });

  it('uses the selected separator', () => {
    render(<SlugGenerator />);

    fireEvent.change(
      screen.getByPlaceholderText(
        'JIRA-000000 [Bug] A bug was found in the application',
      ),
      { target: { value: 'Hello World' } },
    );
    fireEvent.click(screen.getByRole('radio', { name: /Use _ as separator/i }));

    expect(
      screen.getByRole('button', { name: /Hello_World/i }),
    ).toBeInTheDocument();
  });

  it('clears the saved slug history after confirmation', async () => {
    localStorage.setItem('lastSlugs', JSON.stringify(['Old-Slug']));
    render(<SlugGenerator />);

    fireEvent.click(screen.getByRole('button', { name: /Clear history/i }));
    fireEvent.click(screen.getByRole('button', { name: /Yes, delete all/i }));

    await waitFor(() => {
      expect(localStorage.getItem('lastSlugs')).toBe('[]');
      expect(screen.queryByText('Last used slugs')).not.toBeInTheDocument();
    });
  });

  it('deletes only the selected slug after confirmation', async () => {
    localStorage.setItem(
      'lastSlugs',
      JSON.stringify(['First-Slug', 'Second-Slug']),
    );
    render(<SlugGenerator />);

    fireEvent.click(screen.getByRole('button', { name: 'Delete First-Slug' }));
    fireEvent.click(screen.getByRole('button', { name: /Yes, delete it/i }));

    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem('lastSlugs') || '[]')).toEqual([
        'Second-Slug',
      ]);
      expect(screen.queryByText('First-Slug')).not.toBeInTheDocument();
      expect(screen.getByText('Second-Slug')).toBeInTheDocument();
    });
  });

  it('loads slug history from the API for an authenticated user', async () => {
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
          data: ['Server-Slug'],
          lock_version: 1,
        }),
      }),
    );

    render(<SlugGenerator />);

    expect(await screen.findByText('Server-Slug')).toBeInTheDocument();
  });
});
