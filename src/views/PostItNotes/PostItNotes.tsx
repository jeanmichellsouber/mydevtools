import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button, TextArea, TextField } from '@radix-ui/themes';
import { LuPlus, LuPin, LuPencil } from 'react-icons/lu';
import { Center } from '@/components/Center';
import { Dialog } from '@/components/Dialog';
import { ReactSortable } from 'react-sortablejs';
import {
  StyledPostItNotes,
  StyledPostItForm,
  StyledPostItDetail,
} from './PostItNotes.styles';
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
}

interface ApiPostIt {
  id: number;
  title: string;
  content: unknown;
  color: string;
  is_pinned: boolean;
  lock_version: number;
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
});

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
  const [selectedNote, setSelectedNote] = useState<PostItNote | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const draggingPostIt = useRef(false);
  const theme = useThemeStore(state => state.theme);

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

    try {
      const csrfToken = await getCsrfToken();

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

        if (response.status === 409) {
          await reloadApiPostIts();
          notifyError(
            'The post-it changed in another session. Reloaded the latest data.',
          );
          return;
        }
        if (!response.ok) throw new Error('Could not update post-it');

        const payload = (await response.json()) as { data: ApiPostIt };
        const updatedNote = mapApiPostIt(payload.data);
        setNotes(currentNotes => {
          const nextNotes = currentNotes.map(note =>
            note.id === updatedNote.id ? updatedNote : note,
          );
          return [
            ...nextNotes.filter(note => note.pinned),
            ...nextNotes.filter(note => !note.pinned),
          ];
        });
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
        const createdNote = mapApiPostIt(payload.data);
        setNotes(currentNotes =>
          createdNote.pinned
            ? [
                createdNote,
                ...currentNotes.filter(note => note.pinned),
                ...currentNotes.filter(note => !note.pinned),
              ]
            : [...currentNotes, createdNote],
        );
      }
      closeDialog();
    } catch {
      notifyError(
        editingNoteId
          ? 'Could not update post-it.'
          : 'Could not create post-it.',
      );
    }
  };

  const openEditDialog = (note: PostItNote) => {
    setEditingNoteId(note.id);
    setTitle(note.title);
    setDescription(note.description);
    setColor(note.color);
    setPinned(note.pinned);
    setDialogOpen(true);
  };

  const deleteEditingNote = async () => {
    if (!editingNoteId) return;

    if (!authenticatedUser) {
      const nextNotes = notes.filter(note => note.id !== editingNoteId);
      if (!saveLocalPostIts(nextNotes)) return;
      setNotes(nextNotes);
      closeDialog();
      return;
    }

    try {
      const csrfToken = await getCsrfToken();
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
      if (!response.ok) throw new Error('Could not delete post-it');

      setNotes(currentNotes =>
        currentNotes.filter(note => note.id !== editingNoteId),
      );
      closeDialog();
    } catch {
      notifyError('Could not delete post-it.');
    }
  };

  const renderPostIt = (note: PostItNote) => (
    <article
      className="post-it"
      key={note.id}
      role="button"
      tabIndex={0}
      aria-label={`Open ${note.title}`}
      style={{ backgroundColor: note.color }}
      onClick={() => {
        if (!draggingPostIt.current) setSelectedNote(note);
      }}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          setSelectedNote(note);
        }
      }}
    >
      {note.pinned && (
        <span className="pinned-label">
          <LuPin aria-hidden="true" /> Pinned
        </span>
      )}
      <h2>{note.title}</h2>
      <button
        type="button"
        className="edit-post-it"
        aria-label={`Edit ${note.title}`}
        onClick={event => {
          event.stopPropagation();
          openEditDialog(note);
        }}
        onKeyDown={event => event.stopPropagation()}
      >
        <LuPencil aria-hidden="true" />
        Edit
      </button>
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
    setNotes(payload.data.map(mapApiPostIt));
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
              onClick={() => setDialogOpen(true)}
              disabled={postitsLoading || authLoading}
            >
              <LuPlus aria-hidden="true" />
              <span>Add note</span>
            </button>

            <ReactSortable<PostItNote>
              tag="div"
              className="post-it-grid"
              list={pinnedNotes}
              setList={newPinnedNotes => {
                const nextNotes = [
                  ...newPinnedNotes,
                  ...notes.filter(note => !note.pinned),
                ];
                setNotes(nextNotes);
                if (!authenticatedUser) saveLocalPostIts(nextNotes);
              }}
              animation={200}
              onStart={() => {
                draggingPostIt.current = true;
              }}
              onEnd={() => {
                window.setTimeout(() => {
                  draggingPostIt.current = false;
                }, 0);
              }}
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
              list={otherNotes}
              setList={newOtherNotes => {
                const nextNotes = [
                  ...notes.filter(note => note.pinned),
                  ...newOtherNotes,
                ];
                setNotes(nextNotes);
                if (!authenticatedUser) saveLocalPostIts(nextNotes);
              }}
              animation={200}
              onStart={() => {
                draggingPostIt.current = true;
              }}
              onEnd={() => {
                window.setTimeout(() => {
                  draggingPostIt.current = false;
                }, 0);
              }}
            >
              {otherNotes.map(note => renderPostIt(note))}
            </ReactSortable>
          </div>
        </section>
      </StyledPostItNotes>

      <Dialog open={dialogOpen} size="medium">
        <StyledPostItForm onSubmit={addNote}>
          <h3 className="gradientFont1">
            {editingNoteId ? 'Edit post-it' : 'Add post-it'}
          </h3>

          <label htmlFor="post-it-title">Title</label>
          <TextField.Root
            id="post-it-title"
            size="3"
            placeholder="Title"
            value={title}
            onChange={event => setTitle(event.target.value)}
            required
          />

          <label htmlFor="post-it-description">Description</label>
          <TextArea
            id="post-it-description"
            size="3"
            placeholder="Description"
            value={description}
            onChange={event => setDescription(event.target.value)}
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
              />
            ))}
          </div>

          <label className="pinned-check" htmlFor="post-it-pinned">
            <input
              id="post-it-pinned"
              type="checkbox"
              checked={pinned}
              onChange={event => setPinned(event.target.checked)}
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
              >
                Delete post-it
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              color="gray"
              onClick={closeDialog}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              color="blue"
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

      <Dialog open={selectedNote !== null} size="medium" variant="plain">
        {selectedNote && (
          <StyledPostItDetail style={{ backgroundColor: selectedNote.color }}>
            {selectedNote.pinned && (
              <span className="detail-pinned">
                <LuPin aria-hidden="true" /> Pinned
              </span>
            )}
            <h3>{selectedNote.title}</h3>
            <p>{selectedNote.description || 'No description.'}</p>
            <div className="detail-actions">
              <Button
                className="post-it-detail-close"
                type="button"
                variant="outline"
                color="gray"
                style={{
                  backgroundColor: 'transparent',
                  borderColor: '#4a4321',
                  color: '#4a4321',
                }}
                onClick={() => setSelectedNote(null)}
              >
                Close
              </Button>
            </div>
          </StyledPostItDetail>
        )}
      </Dialog>
    </Center>
  );
};

export default PostItNotes;
