import { afterEach, beforeEach, vi } from 'vitest';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { useAuthStore } from '@/stores/auth.store';
import PostItNotes from './PostItNotes';

describe('Post-it Notes', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({ user: null, isLoading: false });
    localStorage.setItem(
      'postItNotes',
      JSON.stringify([
        {
          id: '1',
          title: 'Daily meeting',
          description: 'Prepare notes for the team meeting.',
          color: '#fff59d',
          pinned: false,
        },
        {
          id: '2',
          title: 'Buy groceries',
          description: 'Fruit, vegetables, bread and coffee.',
          color: '#b8e6d4',
          pinned: true,
        },
        {
          id: '3',
          title: 'Review pull request',
          description: 'Check the latest changes and tests.',
          color: '#b9d9ff',
          pinned: false,
        },
        {
          id: '4',
          title: 'Ideas for next feature',
          description: 'Collect feature ideas for later.',
          color: '#d8c5ff',
          pinned: false,
        },
      ]),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders the page title, notes, and add action', () => {
    render(<PostItNotes />);

    expect(
      screen.getByRole('heading', { name: 'Post-it Notes', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Daily meeting')).toBeInTheDocument();
    expect(screen.getByText('Ideas for next feature')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Pinned notes', level: 2 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Other notes', level: 2 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Add post-it' }),
    ).toBeInTheDocument();
  });
  it('opens the add modal and creates a pinned post-it', async () => {
    render(<PostItNotes />);

    fireEvent.click(screen.getByRole('button', { name: 'Add post-it' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText('Title'), {
      target: { value: 'Important reminder' },
    });
    fireEvent.change(within(dialog).getByLabelText('Description'), {
      target: { value: 'Do this before Friday.' },
    });
    fireEvent.click(within(dialog).getByLabelText('Pinned'));
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Add post-it' }),
    );

    expect(screen.getByText('Important reminder')).toBeInTheDocument();
    expect(
      screen.queryByText('Do this before Friday.'),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Open Important reminder' }),
    );
    expect(screen.getByText('Do this before Friday.')).toBeInTheDocument();
  });
  it('offers ten selectable pastel colors', () => {
    render(<PostItNotes />);

    fireEvent.click(screen.getByRole('button', { name: 'Add post-it' }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getAllByRole('radio')).toHaveLength(10);

    const pastelBlue = within(dialog).getByRole('radio', {
      name: 'Pastel blue',
    });
    fireEvent.click(pastelBlue);
    expect(pastelBlue).toHaveAttribute('aria-checked', 'true');
  });
  it('opens a post-it detail modal with its chosen color', () => {
    render(<PostItNotes />);

    fireEvent.click(screen.getByRole('button', { name: 'Open Daily meeting' }));

    const dialog = screen
      .getAllByRole('dialog')
      .find(element =>
        within(element).queryByText('Prepare notes for the team meeting.'),
      );

    expect(dialog).toBeDefined();
    expect(within(dialog!).getByText('Daily meeting')).toBeInTheDocument();
    expect(
      within(dialog!).getByText('Prepare notes for the team meeting.'),
    ).toBeInTheDocument();
  });
  it('opens edit mode with the selected post-it values pre-filled', () => {
    render(<PostItNotes />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit Daily meeting' }));

    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('heading', { name: 'Edit post-it' }),
    ).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Title')).toHaveValue('Daily meeting');
    expect(within(dialog).getByLabelText('Description')).toHaveValue(
      'Prepare notes for the team meeting.',
    );
    expect(
      within(dialog).getByRole('button', { name: 'Save post-it' }),
    ).toBeInTheDocument();
  });
  it('deletes the selected post-it from edit mode', () => {
    render(<PostItNotes />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit Daily meeting' }));

    const dialog = screen.getByRole('dialog');
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Delete post-it' }),
    );

    expect(screen.queryByText('Daily meeting')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('loads post-its from the API for an authenticated user', async () => {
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
          data: [
            {
              id: 42,
              title: 'Server post-it',
              content: { description: 'Loaded from Rails.' },
              color: '#b9d9ff',
              is_pinned: true,
              lock_version: 3,
            },
          ],
        }),
      }),
    );

    render(<PostItNotes />);

    expect(await screen.findByText('Server post-it')).toBeInTheDocument();
  });
  it('creates post-its through the API for an authenticated user', async () => {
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
      vi.fn(async (url: string | URL, options?: RequestInit) => {
        const requestUrl = String(url);
        if (requestUrl.endsWith('/api/v1/csrf')) {
          return {
            ok: true,
            json: async () => ({ csrf_token: 'csrf-token' }),
          } as Response;
        }
        if (
          requestUrl.endsWith('/api/v1/postits') &&
          options?.method === 'POST'
        ) {
          const body = JSON.parse(String(options.body)) as {
            postit: {
              title: string;
              content: { description: string };
              color: string;
              is_pinned: boolean;
            };
          };
          expect(body.postit).toEqual({
            title: 'API note',
            content: { description: 'Created through Rails.' },
            color: '#b9d9ff',
            is_pinned: true,
          });
          return {
            ok: true,
            json: async () => ({
              data: {
                id: 99,
                title: 'API note',
                content: { description: 'Created through Rails.' },
                color: '#b9d9ff',
                is_pinned: true,
                lock_version: 0,
              },
            }),
          } as Response;
        }
        return {
          ok: true,
          json: async () => ({ data: [] }),
        } as Response;
      }),
    );

    render(<PostItNotes />);

    const addButton = screen.getByRole('button', { name: 'Add post-it' });
    await waitFor(() => expect(addButton).not.toBeDisabled());
    fireEvent.click(addButton);

    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText('Title'), {
      target: { value: 'API note' },
    });
    fireEvent.change(within(dialog).getByLabelText('Description'), {
      target: { value: 'Created through Rails.' },
    });
    fireEvent.click(within(dialog).getByRole('radio', { name: 'Pastel blue' }));
    fireEvent.click(within(dialog).getByLabelText('Pinned'));
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Add post-it' }),
    );

    expect(await screen.findByText('API note')).toBeInTheDocument();
  });
});
