import { afterEach, beforeEach, vi } from 'vitest';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { useAuthStore } from '@/stores/auth.store';
import PostItNotes from './PostItNotes';

interface SortableNote {
  id: string;
  pinned: boolean;
}

interface MockSortableProps {
  list: SortableNote[];
  setList: (list: SortableNote[]) => void;
  onStart: () => void;
  onEnd: (event: { oldIndex?: number; newIndex?: number }) => void;
  disabled?: boolean;
  children: React.ReactNode;
}

const sortable = vi.hoisted(() => ({
  instances: [] as MockSortableProps[],
  count: 0,
}));

vi.mock('react-sortablejs', async () => {
  const React = await import('react');
  return {
    ReactSortable: class extends React.Component<MockSortableProps> {
      index: number;

      constructor(props: MockSortableProps) {
        super(props);
        this.index = sortable.count++ % 2;
        props.setList([...props.list]);
      }

      render() {
        sortable.instances[this.index] = this.props;
        return <div>{this.props.children}</div>;
      }
    },
  };
});

vi.mock('@/utils/notifications', () => ({ notifyError: vi.fn() }));
import { notifyError } from '@/utils/notifications';

const drag = (group: number, oldIndex: number, newIndex: number) => {
  const instance = sortable.instances[group];
  expect(instance.disabled).toBeFalsy();
  act(() => instance.onStart());
  const reordered = [...instance.list];
  const [moved] = reordered.splice(oldIndex, 1);
  reordered.splice(newIndex, 0, moved);
  act(() => sortable.instances[group].setList(reordered));
  act(() => sortable.instances[group].onEnd({ oldIndex, newIndex }));
};

const apiNotes = [
  {
    id: 1,
    title: 'Pinned A',
    content: {},
    color: '#fff59d',
    is_pinned: true,
    lock_version: 2,
  },
  {
    id: 2,
    title: 'Pinned B',
    content: {},
    color: '#fff59d',
    is_pinned: true,
    lock_version: 4,
  },
  {
    id: 3,
    title: 'Other A',
    content: {},
    color: '#fff59d',
    is_pinned: false,
    lock_version: 6,
  },
  {
    id: 4,
    title: 'Other B',
    content: {},
    color: '#fff59d',
    is_pinned: false,
    lock_version: 8,
  },
];

const user = { id: 1, name: 'Jean', email_address: 'jean@example.com' };
const response = (data: unknown, ok = true, status = ok ? 200 : 500) =>
  ({ ok, status, json: async () => data }) as Response;

const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(res => {
    resolve = res;
  });
  return { promise, resolve };
};

const sectionTitles = (name: string) => {
  const section = screen.getByRole('heading', { name }).closest('section')!;
  return within(section)
    .queryAllByRole('heading', { level: 2 })
    .map(item => item.textContent)
    .slice(1);
};

describe('Post-it Notes', () => {
  beforeEach(() => {
    sortable.count = 0;
    sortable.instances = [];
    vi.clearAllMocks();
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
    expect(
      within(screen.getByRole('dialog')).getByLabelText('Description'),
    ).toHaveValue('Do this before Friday.');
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
  it('renders accessible transparent title and description fields without visible labels', () => {
    render(<PostItNotes />);

    fireEvent.click(screen.getByRole('button', { name: 'Add post-it' }));
    const dialog = screen.getByRole('dialog', { name: 'Add post-it' });
    const title = within(dialog).getByRole('textbox', { name: 'Title' });
    const description = within(dialog).getByRole('textbox', {
      name: 'Description',
    });

    expect(within(dialog).queryByText('Title')).not.toBeInTheDocument();
    expect(within(dialog).queryByText('Description')).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('heading')).not.toBeInTheDocument();
    expect(title).toHaveStyle({
      backgroundColor: 'transparent',
      fontSize: '24px',
    });
    expect(description).toHaveStyle({ backgroundColor: 'transparent' });
    expect(title.parentElement).toHaveStyle({
      backgroundColor: 'transparent',
      boxShadow: 'none',
    });
    expect(description.parentElement).toHaveStyle({
      backgroundColor: 'transparent',
      boxShadow: 'none',
      minHeight: 'calc(100vh - 430px)',
    });
  });
  it('updates the add modal background when choosing a color and resets on cancel', () => {
    render(<PostItNotes />);

    fireEvent.click(screen.getByRole('button', { name: 'Add post-it' }));
    const dialog = screen.getByRole('dialog');
    const form = within(dialog).getByLabelText('Title').closest('form');
    expect(form).toHaveStyle({ backgroundColor: '#fff59d' });

    fireEvent.click(within(dialog).getByRole('radio', { name: 'Pastel blue' }));
    expect(form).toHaveStyle({ backgroundColor: '#b9d9ff' });

    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add post-it' }));
    expect(
      within(screen.getByRole('dialog'))
        .getByLabelText('Title')
        .closest('form'),
    ).toHaveStyle({ backgroundColor: '#fff59d' });
  });
  it('uses the saved color in the edit modal and previews changes', () => {
    render(<PostItNotes />);

    fireEvent.click(screen.getByRole('button', { name: 'Open Buy groceries' }));
    const dialog = screen.getByRole('dialog');
    const form = within(dialog).getByLabelText('Title').closest('form');
    expect(form).toHaveStyle({ backgroundColor: '#b8e6d4' });

    fireEvent.click(within(dialog).getByRole('radio', { name: 'Pastel pink' }));
    expect(form).toHaveStyle({ backgroundColor: '#f8bfd2' });
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Save post-it' }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open Buy groceries' }));
    expect(
      within(screen.getByRole('dialog'))
        .getByLabelText('Title')
        .closest('form'),
    ).toHaveStyle({ backgroundColor: '#f8bfd2' });
  });
  it('opens the editor when a post-it is clicked, without a separate edit button', () => {
    render(<PostItNotes />);

    const note = screen.getByRole('button', { name: 'Open Daily meeting' });
    expect(within(note).queryByRole('button')).not.toBeInTheDocument();
    fireEvent.click(note);
    const dialog = screen.getByRole('dialog', { name: 'Edit post-it' });
    expect(within(dialog).getByLabelText('Title')).toHaveValue('Daily meeting');
    expect(within(dialog).getByLabelText('Description')).toHaveValue(
      'Prepare notes for the team meeting.',
    );
  });
  it.each(['Enter', ' '])('opens the editor with the %s key', key => {
    render(<PostItNotes />);

    fireEvent.keyDown(
      screen.getByRole('button', { name: 'Open Daily meeting' }),
      { key },
    );
    expect(
      screen.getByRole('dialog', { name: 'Edit post-it' }),
    ).toBeInTheDocument();
  });
  it('saves edits opened by clicking a post-it to local storage', () => {
    render(<PostItNotes />);
    fireEvent.click(screen.getByRole('button', { name: 'Open Daily meeting' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit post-it' });
    fireEvent.change(within(dialog).getByLabelText('Title'), {
      target: { value: 'Updated meeting' },
    });
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Save post-it' }),
    );
    expect(
      screen.getByRole('button', { name: 'Open Updated meeting' }),
    ).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('postItNotes')!)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: '1', title: 'Updated meeting' }),
      ]),
    );
  });
  it('does not open a note while dragging or immediately after dropping', () => {
    render(<PostItNotes />);
    act(() => sortable.instances[1].onStart());
    fireEvent.click(screen.getByRole('button', { name: 'Open Daily meeting' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    act(() => sortable.instances[1].onEnd({ oldIndex: 0, newIndex: 0 }));
    fireEvent.click(screen.getByRole('button', { name: 'Open Daily meeting' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('opens edit mode with the selected post-it values pre-filled', () => {
    render(<PostItNotes />);

    fireEvent.click(screen.getByRole('button', { name: 'Open Daily meeting' }));

    const dialog = screen.getByRole('dialog', { name: 'Edit post-it' });
    expect(within(dialog).queryByRole('heading')).not.toBeInTheDocument();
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

    fireEvent.click(screen.getByRole('button', { name: 'Open Daily meeting' }));

    const dialog = screen.getByRole('dialog');
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Delete post-it' }),
    );

    expect(screen.queryByText('Daily meeting')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('clears edit mode when the authenticated user changes', async () => {
    render(<PostItNotes />);
    fireEvent.click(screen.getByRole('button', { name: 'Open Daily meeting' }));
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response({ data: [] })),
    );
    act(() => useAuthStore.setState({ user }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Add post-it' })).toBeEnabled(),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Add post-it' }));
    const dialog = screen.getByRole('dialog', { name: 'Add post-it' });
    expect(within(dialog).queryByRole('heading')).not.toBeInTheDocument();
    expect(within(dialog).getByLabelText('Title')).toHaveValue('');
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

  it('keeps server position order when a note is unpinned after creating another note', async () => {
    useAuthStore.setState({ user });
    const other = { ...apiNotes[2], position: 3 };
    const pinned = { ...apiNotes[0], position: 5 };
    const created = { ...apiNotes[1], position: 2 };
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string | URL, options?: RequestInit) => {
        if (String(url).endsWith('/csrf'))
          return response({ csrf_token: 'token' });
        if (options?.method === 'POST') return response({ data: created });
        if (options?.method === 'PATCH') {
          return response({
            data: { ...pinned, is_pinned: false, lock_version: 3 },
          });
        }
        return response({ data: [other, pinned] });
      }),
    );

    render(<PostItNotes />);
    await screen.findByText('Pinned A');
    fireEvent.click(screen.getByRole('button', { name: 'Add post-it' }));
    let dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText('Title'), {
      target: { value: 'Pinned B' },
    });
    fireEvent.click(within(dialog).getByLabelText('Pinned'));
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Add post-it' }),
    );
    await screen.findByText('Pinned B');

    fireEvent.click(screen.getByRole('button', { name: 'Open Pinned A' }));
    dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByLabelText('Pinned'));
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Save post-it' }),
    );
    await waitFor(() =>
      expect(sectionTitles('Other notes')).toEqual(['Other A', 'Pinned A']),
    );
  });

  it('only persists actual local drops and restores the order after remount', () => {
    const saved = vi.spyOn(Storage.prototype, 'setItem');
    const view = render(<PostItNotes />);
    expect(saved).not.toHaveBeenCalled();
    drag(1, 0, 0);
    expect(saved).not.toHaveBeenCalled();

    drag(1, 0, 2);
    expect(saved).toHaveBeenCalledTimes(1);
    expect(sectionTitles('Other notes')).toEqual([
      'Review pull request',
      'Ideas for next feature',
      'Daily meeting',
    ]);
    expect(sectionTitles('Pinned notes')).toEqual(['Buy groceries']);
    const stored = JSON.parse(localStorage.getItem('postItNotes')!);
    expect(stored.map((note: SortableNote) => note.id)).toEqual([
      '2',
      '3',
      '4',
      '1',
    ]);
    expect(stored[0]).toMatchObject({ title: 'Buy groceries', pinned: true });
    view.unmount();
    render(<PostItNotes />);
    expect(sectionTitles('Other notes')).toEqual([
      'Review pull request',
      'Ideas for next feature',
      'Daily meeting',
    ]);
  });

  it('reverts a local drop when storage fails', () => {
    render(<PostItNotes />);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    drag(1, 0, 2);
    expect(sectionTitles('Other notes')).toEqual([
      'Daily meeting',
      'Review pull request',
      'Ideas for next feature',
    ]);
    expect(notifyError).toHaveBeenCalledWith('Could not save post-its.');
  });

  it('does not save intermediate list updates and preserves other notes when pinned notes move', () => {
    const stored = JSON.parse(localStorage.getItem('postItNotes')!);
    stored.push({
      id: '5',
      title: 'Pinned second',
      description: '',
      color: '#fff59d',
      pinned: true,
    });
    localStorage.setItem('postItNotes', JSON.stringify(stored));
    const saved = vi.spyOn(Storage.prototype, 'setItem');
    render(<PostItNotes />);
    act(() => sortable.instances[0].onStart());
    act(() =>
      sortable.instances[0].setList([...sortable.instances[0].list].reverse()),
    );
    expect(saved).not.toHaveBeenCalled();
    act(() => sortable.instances[0].onEnd({ oldIndex: 0, newIndex: 1 }));
    expect(saved).toHaveBeenCalledTimes(1);
    expect(sectionTitles('Pinned notes')).toEqual([
      'Pinned second',
      'Buy groceries',
    ]);
    expect(sectionTitles('Other notes')).toEqual([
      'Daily meeting',
      'Review pull request',
      'Ideas for next feature',
    ]);
  });

  it('sends one complete reorder, blocks concurrent changes and uses returned versions', async () => {
    useAuthStore.setState({ user });
    const firstReorder = deferred<Response>();
    const updated = [apiNotes[1], apiNotes[0], apiNotes[2], apiNotes[3]].map(
      note => ({ ...note, lock_version: note.lock_version + 1 }),
    );
    const fetchMock = vi.fn(
      async (url: string | URL, options?: RequestInit) => {
        if (String(url).endsWith('/csrf'))
          return response({ csrf_token: 'token' });
        if (options?.method === 'PATCH') {
          if (
            fetchMock.mock.calls.filter(call => call[1]?.method === 'PATCH')
              .length === 1
          )
            return firstReorder.promise;
          return response({ data: updated });
        }
        return response({ data: apiNotes });
      },
    );
    vi.stubGlobal('fetch', fetchMock);
    render(<PostItNotes />);
    await screen.findByText('Pinned A');
    drag(0, 0, 0);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    drag(0, 0, 1);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    const request = fetchMock.mock.calls[2];
    expect(String(request[0])).toMatch(/\/api\/v1\/postits\/reorder$/);
    expect(request[1]).toMatchObject({
      method: 'PATCH',
      credentials: 'include',
      headers: { 'X-CSRF-Token': 'token' },
    });
    expect(JSON.parse(String(request[1]?.body))).toEqual({
      postits: [
        { id: 2, lock_version: 4 },
        { id: 1, lock_version: 2 },
        { id: 3, lock_version: 6 },
        { id: 4, lock_version: 8 },
      ],
    });
    expect(screen.getByRole('button', { name: 'Add post-it' })).toBeDisabled();
    const note = screen.getByRole('button', { name: 'Open Other A' });
    expect(note).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(note);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sortable.instances.every(instance => instance.disabled)).toBe(true);
    expect(sectionTitles('Other notes')).toEqual(['Other A', 'Other B']);

    await act(async () => firstReorder.resolve(response({ data: updated })));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Add post-it' })).toBeEnabled(),
    );
    drag(1, 0, 1);
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.filter(call => call[1]?.method === 'PATCH'),
      ).toHaveLength(2),
    );
    const second = fetchMock.mock.calls.filter(
      call => call[1]?.method === 'PATCH',
    )[1];
    expect(JSON.parse(String(second[1]?.body))).toEqual({
      postits: [
        { id: 2, lock_version: 5 },
        { id: 1, lock_version: 3 },
        { id: 4, lock_version: 9 },
        { id: 3, lock_version: 7 },
      ],
    });
  });

  it.each([409, 500])(
    'reloads and warns after a reorder fails with %s',
    async status => {
      useAuthStore.setState({ user });
      const latest = [
        apiNotes[0],
        { ...apiNotes[1], title: 'Latest pinned', lock_version: 10 },
        apiNotes[2],
        apiNotes[3],
      ];
      let loads = 0;
      const fetchMock = vi.fn(
        async (url: string | URL, options?: RequestInit) => {
          if (String(url).endsWith('/csrf'))
            return response({ csrf_token: 'token' });
          if (options?.method === 'PATCH') return response({}, false, status);
          return response({ data: ++loads === 1 ? apiNotes : latest });
        },
      );
      vi.stubGlobal('fetch', fetchMock);
      render(<PostItNotes />);
      await screen.findByText('Pinned A');
      drag(0, 0, 1);
      expect(await screen.findByText('Latest pinned')).toBeInTheDocument();
      expect(sectionTitles('Pinned notes')).toEqual([
        'Pinned A',
        'Latest pinned',
      ]);
      expect(notifyError).toHaveBeenCalledWith(
        'Could not reorder post-its. Reloaded the latest data.',
      );
      expect(loads).toBe(2);
    },
  );

  it('restores the snapshot and warns when both reorder and reload fail', async () => {
    useAuthStore.setState({ user });
    let loads = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string | URL, options?: RequestInit) => {
        if (String(url).endsWith('/csrf'))
          return response({ csrf_token: 'token' });
        if (options?.method === 'PATCH') throw new Error('offline');
        return ++loads === 1
          ? response({ data: apiNotes })
          : response({}, false);
      }),
    );
    render(<PostItNotes />);
    await screen.findByText('Pinned A');
    drag(0, 0, 1);
    await waitFor(() =>
      expect(notifyError).toHaveBeenCalledWith(
        'Could not reorder or reload post-its. Restored the previous order.',
      ),
    );
    expect(sectionTitles('Pinned notes')).toEqual(['Pinned A', 'Pinned B']);
  });

  it.each(['logout', 'switch'])(
    'ignores a pending reorder response after %s',
    async change => {
      useAuthStore.setState({ user });
      const pending = deferred<Response>();
      const fetchMock = vi.fn(
        async (url: string | URL, options?: RequestInit) => {
          if (String(url).endsWith('/csrf'))
            return response({ csrf_token: 'token' });
          if (options?.method === 'PATCH') return pending.promise;
          return response({
            data:
              useAuthStore.getState().user?.id === 2
                ? [{ ...apiNotes[0], title: 'New user note' }]
                : apiNotes,
          });
        },
      );
      vi.stubGlobal('fetch', fetchMock);
      const saved = vi.spyOn(Storage.prototype, 'setItem');
      render(<PostItNotes />);
      await screen.findByText('Pinned A');
      drag(0, 0, 1);
      await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
      act(() =>
        useAuthStore.setState({
          user: change === 'logout' ? null : { ...user, id: 2 },
        }),
      );
      if (change === 'logout') await screen.findByText('Daily meeting');
      else await screen.findByText('New user note');
      await act(async () =>
        pending.resolve(
          response({ data: [{ ...apiNotes[0], title: 'Stale response' }] }),
        ),
      );
      expect(screen.queryByText('Stale response')).not.toBeInTheDocument();
      expect(saved).not.toHaveBeenCalled();
    },
  );

  it('does not send a reorder when the user changes while CSRF is pending', async () => {
    useAuthStore.setState({ user });
    const csrf = deferred<Response>();
    const fetchMock = vi.fn(async (url: string | URL) =>
      String(url).endsWith('/csrf')
        ? csrf.promise
        : response({ data: apiNotes }),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(<PostItNotes />);
    await screen.findByText('Pinned A');
    drag(0, 0, 1);
    act(() => useAuthStore.setState({ user: null }));
    await act(async () => csrf.resolve(response({ csrf_token: 'token' })));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Daily meeting')).toBeInTheDocument();
  });

  it('ignores a pending recovery reload after logout', async () => {
    useAuthStore.setState({ user });
    const reload = deferred<Response>();
    let loads = 0;
    const fetchMock = vi.fn(
      async (url: string | URL, options?: RequestInit) => {
        if (String(url).endsWith('/csrf'))
          return response({ csrf_token: 'token' });
        if (options?.method === 'PATCH') return response({}, false, 409);
        return ++loads === 1 ? response({ data: apiNotes }) : reload.promise;
      },
    );
    vi.stubGlobal('fetch', fetchMock);
    render(<PostItNotes />);
    await screen.findByText('Pinned A');
    drag(0, 0, 1);
    await waitFor(() => expect(loads).toBe(2));
    act(() => useAuthStore.setState({ user: null }));
    await screen.findByText('Daily meeting');
    await act(async () =>
      reload.resolve(
        response({ data: [{ ...apiNotes[0], title: 'Stale reload' }] }),
      ),
    );
    expect(screen.queryByText('Stale reload')).not.toBeInTheDocument();
    expect(notifyError).not.toHaveBeenCalled();
  });

  it('uses the returned reorder version when editing a note', async () => {
    useAuthStore.setState({ user });
    const updated = [apiNotes[1], apiNotes[0], apiNotes[2], apiNotes[3]].map(
      note => ({ ...note, lock_version: note.lock_version + 1 }),
    );
    const fetchMock = vi.fn(
      async (url: string | URL, options?: RequestInit) => {
        if (String(url).endsWith('/csrf'))
          return response({ csrf_token: 'token' });
        if (String(url).endsWith('/reorder'))
          return response({ data: updated });
        if (options?.method === 'PATCH') return response({ data: updated[1] });
        return response({ data: apiNotes });
      },
    );
    vi.stubGlobal('fetch', fetchMock);
    render(<PostItNotes />);
    await screen.findByText('Pinned A');
    drag(0, 0, 1);
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Open Pinned A' }),
      ).toHaveAttribute('aria-disabled', 'false'),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open Pinned A' }));
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Save post-it',
      }),
    );
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.some(call =>
          String(call[0]).endsWith('/postits/1'),
        ),
      ).toBe(true),
    );
    const edit = fetchMock.mock.calls.find(call =>
      String(call[0]).endsWith('/postits/1'),
    )!;
    expect(JSON.parse(String(edit[1]?.body)).postit.lock_version).toBe(3);
  });

  it('blocks reordering while an authenticated edit is pending', async () => {
    useAuthStore.setState({ user });
    const pending = deferred<Response>();
    const fetchMock = vi.fn(
      async (url: string | URL, options?: RequestInit) => {
        if (String(url).endsWith('/csrf'))
          return response({ csrf_token: 'token' });
        if (options?.method === 'PATCH' && !String(url).endsWith('/reorder'))
          return pending.promise;
        if (options?.method === 'PATCH') return response({ data: apiNotes });
        return response({ data: apiNotes });
      },
    );
    vi.stubGlobal('fetch', fetchMock);
    render(<PostItNotes />);
    await screen.findByText('Pinned A');
    fireEvent.click(screen.getByRole('button', { name: 'Open Pinned A' }));
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Save post-it',
      }),
    );
    expect(sortable.instances.every(instance => instance.disabled)).toBe(true);
    expect(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Save post-it',
      }),
    ).toBeDisabled();
    await act(async () =>
      pending.resolve(response({ data: { ...apiNotes[0], lock_version: 3 } })),
    );
    await waitFor(() =>
      expect(sortable.instances.every(instance => !instance.disabled)).toBe(
        true,
      ),
    );
    drag(0, 0, 1);
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.some(call => String(call[0]).endsWith('/reorder')),
      ).toBe(true),
    );
    const reorder = fetchMock.mock.calls.find(call =>
      String(call[0]).endsWith('/reorder'),
    )!;
    expect(JSON.parse(String(reorder[1]?.body)).postits).toEqual([
      { id: 2, lock_version: 4 },
      { id: 1, lock_version: 3 },
      { id: 3, lock_version: 6 },
      { id: 4, lock_version: 8 },
    ]);
  });
});
