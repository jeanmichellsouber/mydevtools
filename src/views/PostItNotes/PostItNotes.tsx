import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button, TextArea, TextField } from '@radix-ui/themes';
import { LuPlus, LuPin } from 'react-icons/lu';
import { Center } from '@/components/Center';
import { Dialog } from '@/components/Dialog';
import { ReactSortable } from 'react-sortablejs';
import type { SortableEvent } from 'sortablejs';
import { StyledPostItNotes, StyledPostItForm } from './PostItNotes.styles';
import { useThemeStore } from '@/stores/theme.store';
import { API_BASE_URL, useAuthStore } from '@/stores/auth.store';
import { notifyError } from '@/utils/notifications';

const pastelColors = [
  { name: 'Pastel yellow', value: '#fff59d' },
  { name: 'Pastel mint', value: '#b8e6d4' },
  { name: 'Pastel blue', value: '#b9d9ff' },
  { name: 'Pastel peach', value: '#ffc7b8' },
  { name: 'Pastel lavender', value: '#d8c5ff' },
  { name: 'Pastel pink', value: '#f8bfd2' },
  { name: 'Pastel green', value: '#c9e7a6' },
  { name: 'Pastel orange', value: '#ffd6a5' },
  { name: 'Pastel cyan', value: '#b4e4ed' },
  { name: 'Pastel gray', value: '#d8dde2' },
];

interface PostItNote {
  id: string;
  title: string;
  description: string;
  color: string;
  pinned: boolean;
  lockVersion: number;
  position?: number;
}

interface ApiPostIt {
  id: number;
  title: string;
  content: unknown;
  color: string;
  is_pinned: boolean;
  lock_version: number;
  position: number;
}

const LOCAL_POSTITS_KEY = 'postItNotes';

const parsePostItDescription = (content: unknown) => {
  if (typeof content === 'object' && content !== null) {
    const value = content as { description?: unknown; text?: unknown };
    if (typeof value.description === 'string') return value.description;
    if (typeof value.text === 'string') return value.text;
  }
  return '';
};

const mapApiPostIt = (postit: ApiPostIt): PostItNote => ({
  id: String(postit.id),
  title: postit.title,
  description: parsePostItDescription(postit.content),
  color: postit.color,
  pinned: postit.is_pinned,
  lockVersion: postit.lock_version,
  position: postit.position,
});

const sortApiNotes = (notes: PostItNote[]) =>
  [...notes].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

const readLocalPostIts = (): PostItNote[] => {
  try {
    const value = JSON.parse(localStorage.getItem(LOCAL_POSTITS_KEY) || '[]');
    if (!Array.isArray(value)) return [];
    return value
      .filter(
        (note): note is Partial<PostItNote> =>
          typeof note === 'object' && note !== null,
      )
      .filter(
        note =>
          typeof note.id === 'string' &&
          typeof note.title === 'string' &&
          typeof note.description === 'string' &&
          typeof note.color === 'string' &&
          typeof note.pinned === 'boolean',
      )
      .map(note => ({
        id: note.id as string,
        title: note.title as string,
        description: note.description as string,
        color: note.color as string,
        pinned: note.pinned as boolean,
        lockVersion: 0,
      }));
  } catch {
    return [];
  }
};

const saveLocalPostIts = (nextNotes: PostItNote[]) => {
  try {
    localStorage.setItem(LOCAL_POSTITS_KEY, JSON.stringify(nextNotes));
    return true;
  } catch {
    notifyError('Could not save post-its.');
    return false;
  }
};

const PostItNotes = () => {
  const authenticatedUser = useAuthStore(state => state.user);
  const authLoading = useAuthStore(state => state.isLoading);
  const [notes, setNotes] = useState<PostItNote[]>(readLocalPostIts);
  const [postitsLoading, setPostitsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#fff59d');
  const [pinned, setPinned] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [mutationPending, setMutationPending] = useState(false);
  const draggingPostIt = useRef(false);
  const dragSnapshot = useRef<{
    notes: PostItNote[];
    pinned: boolean;
    userId: number | null;
  } | null>(null);
  const mutation = useRef<object | null>(null);
  const theme = useThemeStore(state => state.theme);

  useEffect(() => {
    const unsubscribe = useAuthStore.subscribe((state, previous) => {
      if (state.user?.id !== previous.user?.id) {
        mutation.current = null;
        dragSnapshot.current = null;
        setMutationPending(false);
        setDialogOpen(false);
        setEditingNoteId(null);
        setTitle('');
        setDescription('');
        setColor('#fff59d');
        setPinned(false);
      }
    });
    return () => {
      mutation.current = null;
      dragSnapshot.current = null;
      unsubscribe();
    };
  }, []);

  const beginMutation = () => {
    if (mutation.current) return null;
    const token = {};
    mutation.current = token;
    setMutationPending(true);
    return token;
  };

  const isCurrentMutation = (token: object, userId: number) =>
    mutation.current === token && useAuthStore.getState().user?.id === userId;

  const endMutation = (token: object) => {
    if (mutation.current === token) {
      mutation.current = null;
      setMutationPending(false);
    }
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setTitle('');
    setDescription('');
    setColor('#fff59d');
    setPinned(false);
    setEditingNoteId(null);
  };

  const addNote = async (event: FormEvent) => {
    event.preventDefault();

    if (
      mutation.current ||
      dragSnapshot.current ||
      draggingPostIt.current ||
      authenticatedUser?.id !== useAuthStore.getState().user?.id
    ) {
      return;
    }

    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    if (!authenticatedUser) {
      if (editingNoteId) {
        const nextNotes = notes
          .map(note =>
            note.id === editingNoteId
              ? {
                  ...note,
                  title: trimmedTitle,
                  description: description.trim(),
                  color,
                  pinned,
                }
              : note,
          )
          .sort((a, b) => Number(b.pinned) - Number(a.pinned));
        if (!saveLocalPostIts(nextNotes)) return;
        setNotes(nextNotes);
      } else {
        const newNote: PostItNote = {
          id: `${Date.now()}`,
          title: trimmedTitle,
          description: description.trim(),
          color,
          pinned,
          lockVersion: 0,
        };
        const nextNotes = pinned
          ? [
              newNote,
              ...notes.filter(note => note.pinned),
              ...notes.filter(note => !note.pinned),
            ]
          : [...notes, newNote];
        if (!saveLocalPostIts(nextNotes)) return;
        setNotes(nextNotes);
      }
      closeDialog();
      return;
    }

    const token = beginMutation();
    if (!token) return;
    const userId = authenticatedUser.id;
    try {
      const csrfToken = await getCsrfToken();
      if (!isCurrentMutation(token, userId)) return;

      if (editingNoteId) {
        const existingNote = notes.find(note => note.id === editingNoteId);
        if (!existingNote) return;

        const response = await fetch(
          `${API_BASE_URL}/api/v1/postits/${editingNoteId}`,
          {
            method: 'PATCH',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRF-Token': csrfToken,
            },
            body: JSON.stringify({
              postit: {
                title: trimmedTitle,
                content: { description: description.trim() },
                color,
                is_pinned: pinned,
                lock_version: existingNote.lockVersion,
              },
            }),
          },
        );

        if (!isCurrentMutation(token, userId)) return;
        if (response.status === 409) {
          const latestNotes = await reloadApiPostIts();
          if (!isCurrentMutation(token, userId)) return;
          setNotes(latestNotes);
          notifyError(
            'The post-it changed in another session. Reloaded the latest data.',
          );
          return;
        }
        if (!response.ok) throw new Error('Could not update post-it');

        const payload = (await response.json()) as { data: ApiPostIt };
        if (!isCurrentMutation(token, userId)) return;
        const updatedNote = mapApiPostIt(payload.data);
        setNotes(currentNotes =>
          sortApiNotes(
            currentNotes.map(note =>
              note.id === updatedNote.id ? updatedNote : note,
            ),
          ),
        );
      } else {
        const response = await fetch(`${API_BASE_URL}/api/v1/postits`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': csrfToken,
          },
          body: JSON.stringify({
            postit: {
              title: trimmedTitle,
              content: { description: description.trim() },
              color,
              is_pinned: pinned,
            },
          }),
        });
        if (!response.ok) throw new Error('Could not create post-it');

        const payload = (await response.json()) as { data: ApiPostIt };
        if (!isCurrentMutation(token, userId)) return;
        const createdNote = mapApiPostIt(payload.data);
        setNotes(currentNotes => sortApiNotes([...currentNotes, createdNote]));
      }
      closeDialog();
    } catch {
      if (isCurrentMutation(token, userId)) {
        notifyError(
          editingNoteId
            ? 'Could not update post-it.'
            : 'Could not create post-it.',
        );
      }
    } finally {
      endMutation(token);
    }
  };

  const openEditDialog = (note: PostItNote) => {
    if (
      mutation.current ||
      postitsLoading ||
      authLoading ||
      dialogOpen ||
      dragSnapshot.current ||
      draggingPostIt.current ||
      authenticatedUser?.id !== useAuthStore.getState().user?.id
    ) {
      return;
    }
    setEditingNoteId(note.id);
    setTitle(note.title);
    setDescription(note.description);
    setColor(note.color);
    setPinned(note.pinned);
    setDialogOpen(true);
  };

  const deleteEditingNote = async () => {
    if (
      !editingNoteId ||
      mutation.current ||
      dragSnapshot.current ||
      draggingPostIt.current ||
      authenticatedUser?.id !== useAuthStore.getState().user?.id
    ) {
      return;
    }

    if (!authenticatedUser) {
      const nextNotes = notes.filter(note => note.id !== editingNoteId);
      if (!saveLocalPostIts(nextNotes)) return;
      setNotes(nextNotes);
      closeDialog();
      return;
    }

    const token = beginMutation();
    if (!token) return;
    const userId = authenticatedUser.id;
    try {
      const csrfToken = await getCsrfToken();
      if (!isCurrentMutation(token, userId)) return;
      const response = await fetch(
        `${API_BASE_URL}/api/v1/postits/${editingNoteId}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'X-CSRF-Token': csrfToken,
          },
        },
      );
      if (!isCurrentMutation(token, userId)) return;
      if (!response.ok) throw new Error('Could not delete post-it');

      setNotes(currentNotes =>
        currentNotes.filter(note => note.id !== editingNoteId),
      );
      closeDialog();
    } catch {
      if (isCurrentMutation(token, userId)) {
        notifyError('Could not delete post-it.');
      }
    } finally {
      endMutation(token);
    }
  };

  const renderPostIt = (note: PostItNote) => (
    <article
      className="post-it"
      key={note.id}
      role="button"
      tabIndex={0}
      aria-label={`Open ${note.title}`}
      aria-disabled={mutationPending || postitsLoading || authLoading}
      style={{ backgroundColor: note.color }}
      onClick={() => openEditDialog(note)}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openEditDialog(note);
        }
      }}
    >
      {note.pinned && (
        <span className="pinned-label">
          <LuPin aria-hidden="true" /> Pinned
        </span>
      )}
      <h2>{note.title}</h2>
      <span
        className="folded-corner"
        aria-hidden="true"
        style={{
          background: `linear-gradient(135deg, ${note.color} 49%, rgba(90, 75, 20, 0.28) 50%, rgba(65, 55, 15, 0.38) 100%)`,
        }}
      />
    </article>
  );

  const pinnedNotes = notes.filter(note => note.pinned);
  const otherNotes = notes.filter(note => !note.pinned);

  const getCsrfToken = async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1/csrf`, {
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Could not initialize CSRF');
    const payload = (await response.json()) as { csrf_token: string };
    return payload.csrf_token;
  };

  const reloadApiPostIts = async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1/postits`, {
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Could not load post-its');
    const payload = (await response.json()) as { data: ApiPostIt[] };
    return payload.data.map(mapApiPostIt);
  };

  const startDrag = (isPinned: boolean) => {
    if (
      mutation.current ||
      dialogOpen ||
      postitsLoading ||
      authLoading ||
      authenticatedUser?.id !== useAuthStore.getState().user?.id
    ) {
      return;
    }
    draggingPostIt.current = true;
    dragSnapshot.current = {
      notes,
      pinned: isPinned,
      userId: authenticatedUser?.id ?? null,
    };
  };

  const previewDrag = (newGroup: PostItNote[], isPinned: boolean) => {
    const snapshot = dragSnapshot.current;
    if (!snapshot || snapshot.pinned !== isPinned || mutation.current) return;
    setNotes(
      isPinned
        ? [...newGroup, ...snapshot.notes.filter(note => !note.pinned)]
        : [...snapshot.notes.filter(note => note.pinned), ...newGroup],
    );
  };

  const endDrag = async (event: SortableEvent, isPinned: boolean) => {
    const snapshot = dragSnapshot.current;
    dragSnapshot.current = null;
    window.setTimeout(() => {
      draggingPostIt.current = false;
    }, 0);
    if (!snapshot || snapshot.pinned !== isPinned || mutation.current) return;
    if ((useAuthStore.getState().user?.id ?? null) !== snapshot.userId) return;

    const { oldIndex, newIndex } = event;
    const group = snapshot.notes.filter(note => note.pinned === isPinned);
    if (
      oldIndex === undefined ||
      newIndex === undefined ||
      oldIndex === newIndex ||
      oldIndex < 0 ||
      newIndex < 0 ||
      oldIndex >= group.length ||
      newIndex >= group.length
    ) {
      setNotes(snapshot.notes);
      return;
    }
    const [moved] = group.splice(oldIndex, 1);
    group.splice(newIndex, 0, moved);
    const nextNotes = isPinned
      ? [...group, ...snapshot.notes.filter(note => !note.pinned)]
      : [...snapshot.notes.filter(note => note.pinned), ...group];

    if (snapshot.userId === null) {
      setNotes(saveLocalPostIts(nextNotes) ? nextNotes : snapshot.notes);
      return;
    }

    const token = beginMutation();
    if (!token) return;
    const userId = snapshot.userId;
    setNotes(nextNotes);
    try {
      const csrfToken = await getCsrfToken();
      if (!isCurrentMutation(token, userId)) return;
      const response = await fetch(`${API_BASE_URL}/api/v1/postits/reorder`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          postits: nextNotes.map(note => ({
            id: Number(note.id),
            lock_version: note.lockVersion,
          })),
        }),
      });
      if (!isCurrentMutation(token, userId)) return;
      if (!response.ok) throw new Error('Could not reorder post-its');
      const payload = (await response.json()) as { data: ApiPostIt[] };
      if (isCurrentMutation(token, userId)) {
        setNotes(payload.data.map(mapApiPostIt));
      }
    } catch {
      if (!isCurrentMutation(token, userId)) return;
      try {
        const latestNotes = await reloadApiPostIts();
        if (!isCurrentMutation(token, userId)) return;
        setNotes(latestNotes);
        notifyError('Could not reorder post-its. Reloaded the latest data.');
      } catch {
        if (!isCurrentMutation(token, userId)) return;
        setNotes(snapshot.notes);
        notifyError(
          'Could not reorder or reload post-its. Restored the previous order.',
        );
      }
    } finally {
      endMutation(token);
    }
  };

  useEffect(() => {
    if (authLoading) return;

    if (!authenticatedUser) {
      setNotes(readLocalPostIts());
      setPostitsLoading(false);
      return;
    }

    let cancelled = false;
    setPostitsLoading(true);

    void (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/postits`, {
          credentials: 'include',
        });
        if (!response.ok) throw new Error('Could not load post-its');
        const payload = (await response.json()) as { data: ApiPostIt[] };
        if (!cancelled) setNotes(payload.data.map(mapApiPostIt));
      } catch {
        if (!cancelled) {
          notifyError('Could not load post-its.');
          setNotes([]);
        }
      } finally {
        if (!cancelled) setPostitsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authenticatedUser, authLoading]);

  return (
    <Center>
      <h1 className="gradientFont1">Post-it Notes</h1>

      <StyledPostItNotes>
        <section className="post-it-section">
          <h2 className="post-it-section-title">Pinned notes</h2>
          <div className="post-it-section-grid">
            <button
              className="add-post-it"
              type="button"
              aria-label="Add post-it"
              onClick={() => {
                if (
                  !mutation.current &&
                  !dragSnapshot.current &&
                  !draggingPostIt.current &&
                  authenticatedUser?.id === useAuthStore.getState().user?.id
                ) {
                  setDialogOpen(true);
                }
              }}
              disabled={postitsLoading || authLoading || mutationPending}
            >
              <LuPlus aria-hidden="true" />
              <span>Add note</span>
            </button>

            <ReactSortable<PostItNote>
              tag="div"
              className="post-it-grid"
              list={pinnedNotes.map(note => ({ ...note }))}
              setList={newPinnedNotes => previewDrag(newPinnedNotes, true)}
              animation={200}
              disabled={
                mutationPending || postitsLoading || authLoading || dialogOpen
              }
              onStart={() => startDrag(true)}
              onEnd={event => void endDrag(event, true)}
            >
              {pinnedNotes.map(note => renderPostIt(note))}
            </ReactSortable>
          </div>
        </section>

        <section className="post-it-section">
          <h2 className="post-it-section-title">Other notes</h2>
          <div className="post-it-section-grid">
            <ReactSortable<PostItNote>
              tag="div"
              className="post-it-grid"
              list={otherNotes.map(note => ({ ...note }))}
              setList={newOtherNotes => previewDrag(newOtherNotes, false)}
              animation={200}
              disabled={
                mutationPending || postitsLoading || authLoading || dialogOpen
              }
              onStart={() => startDrag(false)}
              onEnd={event => void endDrag(event, false)}
            >
              {otherNotes.map(note => renderPostIt(note))}
            </ReactSortable>
          </div>
        </section>
      </StyledPostItNotes>

      <Dialog
        open={dialogOpen}
        size="medium"
        variant="plain"
        ariaLabel={editingNoteId ? 'Edit post-it' : 'Add post-it'}
      >
        <StyledPostItForm onSubmit={addNote} style={{ backgroundColor: color }}>
          <TextField.Root
            id="post-it-title"
            className="post-it-title-field"
            aria-label="Title"
            size="3"
            placeholder="Title"
            value={title}
            onChange={event => setTitle(event.target.value)}
            disabled={mutationPending}
            required
          />

          <TextArea
            id="post-it-description"
            className="post-it-description-field"
            aria-label="Description"
            size="3"
            placeholder="Description"
            value={description}
            onChange={event => setDescription(event.target.value)}
            disabled={mutationPending}
            rows={5}
          />

          <label htmlFor="post-it-color">Post-it color</label>
          <div
            className="post-it-color-options"
            role="radiogroup"
            aria-labelledby="post-it-color-label"
          >
            {pastelColors.map(pastelColor => (
              <button
                key={pastelColor.value}
                type="button"
                role="radio"
                aria-label={pastelColor.name}
                aria-checked={color === pastelColor.value}
                className="post-it-color-option"
                style={{ backgroundColor: pastelColor.value }}
                onClick={() => setColor(pastelColor.value)}
                disabled={mutationPending}
              />
            ))}
          </div>

          <label className="pinned-check" htmlFor="post-it-pinned">
            <input
              id="post-it-pinned"
              type="checkbox"
              checked={pinned}
              onChange={event => setPinned(event.target.checked)}
              disabled={mutationPending}
            />
            <LuPin aria-hidden="true" />
            Pinned
          </label>

          <div className="post-it-form-actions">
            {editingNoteId && (
              <Button
                type="button"
                variant="solid"
                color="red"
                data-delete-post-it="true"
                onClick={deleteEditingNote}
                disabled={mutationPending}
              >
                Delete post-it
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              color="gray"
              className="post-it-form-cancel"
              onClick={closeDialog}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              color="blue"
              disabled={mutationPending}
              style={
                theme === 'dark'
                  ? { backgroundColor: '#195f72', color: '#ffffff' }
                  : undefined
              }
            >
              {editingNoteId ? 'Save post-it' : 'Add post-it'}
            </Button>
          </div>
        </StyledPostItForm>
      </Dialog>
    </Center>
  );
};

export default PostItNotes;
