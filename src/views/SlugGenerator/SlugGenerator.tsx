import { Button, Flex, Radio, Text, TextField } from '@radix-ui/themes';
import { BlankWrapper } from '@/components/BlankWrapper';
import { generateSlug } from '@/utils/utils';
import { copyWithNotification, notifyError } from '@/utils/notifications';
import { BsCopy, BsTrash } from 'react-icons/bs';
import { useEffect, useRef, useState } from 'react';
import CustomTooltip from '@/components/CustomTooltip/CustomTooltip';
import { toast } from 'react-toastify/unstyled';
import { Center } from '@/components/Center';
import { Dialog } from '@/components/Dialog/Dialog';
import { RiDeleteBin7Line } from 'react-icons/ri';
import { API_BASE_URL, useAuthStore } from '@/stores/auth.store';

const SlugGenerator = () => {
  const authenticatedUser = useAuthStore(state => state.user);
  const authLoading = useAuthStore(state => state.isLoading);
  const [inputText, setInputText] = useState<string>('');
  const [separator, setSeparator] = useState<string>('-');
  const [listOfSlugs, setListOfSlugs] = useState<string[]>([]);
  const [slugsLoading, setSlugsLoading] = useState(true);
  const [removeSlugs_Dialog, setRemoveSlugs_Dialog] = useState(false);
  const [slugToDelete, setSlugToDelete] = useState<{
    slug: string;
    index: number;
  } | null>(null);
  const lockVersion = useRef<number | null>(null);

  const invalidInput =
    !inputText || (inputText.trim().length === 0 && inputText.length > 0);

  const arrayOfPossibilities = ['-', '_', '/', '—', '.', '+'];

  const saveSlugHistory = async (slugs: string[]) => {
    if (!authenticatedUser) {
      try {
        localStorage.setItem('lastSlugs', JSON.stringify(slugs));
        return true;
      } catch {
        notifyError('Could not save slug history.');
        return false;
      }
    }

    if (slugsLoading) return false;

    try {
      const csrfResponse = await fetch(`${API_BASE_URL}/api/v1/csrf`, {
        credentials: 'include',
      });
      if (!csrfResponse.ok) throw new Error('Could not initialize CSRF');

      const csrfPayload = (await csrfResponse.json()) as { csrf_token: string };
      const response = await fetch(`${API_BASE_URL}/api/v1/slugs`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfPayload.csrf_token,
        },
        body: JSON.stringify({
          data: slugs,
          lock_version: lockVersion.current,
        }),
      });

      if (!response.ok) {
        if (response.status === 409) {
          const reloadResponse = await fetch(`${API_BASE_URL}/api/v1/slugs`, {
            credentials: 'include',
          });
          if (reloadResponse.ok) {
            const reloaded = (await reloadResponse.json()) as {
              data: string[];
              lock_version: number | null;
            };
            lockVersion.current = reloaded.lock_version;
            setListOfSlugs(reloaded.data);
          }
          notifyError(
            'Slug history changed in another session. Reloaded the latest history.',
          );
        } else {
          notifyError('Could not save slug history.');
        }
        return false;
      }

      const payload = (await response.json()) as {
        data: string[];
        lock_version: number;
      };
      lockVersion.current = payload.lock_version;
      return true;
    } catch {
      notifyError('Could not save slug history.');
      return false;
    }
  };

  useEffect(() => {
    if (authLoading) return;

    if (!authenticatedUser) {
      try {
        const savedSlugs = localStorage.getItem('lastSlugs');
        setListOfSlugs(savedSlugs ? (JSON.parse(savedSlugs) as string[]) : []);
      } catch {
        setListOfSlugs([]);
        notifyError('Could not read slug history.');
      }
      lockVersion.current = null;
      setSlugsLoading(false);
      return;
    }

    let cancelled = false;
    setSlugsLoading(true);

    void fetch(`${API_BASE_URL}/api/v1/slugs`, { credentials: 'include' })
      .then(async response => {
        if (!response.ok) throw new Error('Could not load slug history');
        return (await response.json()) as {
          data: string[];
          lock_version: number | null;
        };
      })
      .then(payload => {
        if (cancelled) return;
        lockVersion.current = payload.lock_version;
        setListOfSlugs(payload.data);
      })
      .catch(() => {
        if (cancelled) return;
        notifyError('Could not load slug history.');
        setListOfSlugs([]);
      })
      .finally(() => {
        if (!cancelled) setSlugsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authenticatedUser, authLoading]);

  return (
    <>
      <Center>
        <h1 className="gradientFont1">Slug Generator</h1>
        <p>Create slugs based on your text. Perfect for URLs and branches.</p>
        <p>
          Storing slugs in:{' '}
          <strong className="colorGreen1">
            {authenticatedUser ? 'User Account' : 'Local Storage'}
          </strong>
          {slugsLoading ? ' (loading...)' : '.'}
        </p>

        <BlankWrapper>
          <h3 className="smallerHeading">Generate your slug</h3>

          <Flex direction="column" my="6">
            <TextField.Root
              autoFocus
              size="3"
              placeholder="JIRA-000000 [Bug] A bug was found in the application"
              onChange={input => {
                setInputText(input.target.value);
              }}
            />
            <p>
              <small className="colorGray1">
                Blog posts title, Jira tickets title, etc.
              </small>
            </p>
          </Flex>

          <Flex align="start" my="6" wrap="wrap">
            {arrayOfPossibilities.map((separator, index) => (
              <Flex
                asChild
                gap="2"
                key={separator + index}
                style={{ width: '50%' }}
              >
                <Text as="label" size="3">
                  <Radio
                    disabled={invalidInput}
                    size="3"
                    name="separator"
                    value={separator}
                    defaultChecked={separator === '-'}
                    onChange={input => {
                      setSeparator(input.target.value);
                    }}
                  />
                  Use <span className="highlightedText1">{separator}</span> as
                  separator
                </Text>
              </Flex>
            ))}
          </Flex>

          <CustomTooltip content="Click to copy to your clipboard area">
            <Button
              size="3"
              variant="solid"
              color="blue"
              className="gradient1"
              style={{
                width: '100%',
                minHeight: '45px',
              }}
              disabled={invalidInput || slugsLoading}
              onClick={async () => {
                const newSlug = generateSlug(inputText, separator);
                void copyWithNotification(newSlug);
                const filteredSlugs = listOfSlugs.filter(
                  slug => slug !== newSlug,
                );
                const updatedSlugs = [newSlug, ...filteredSlugs];
                if (await saveSlugHistory(updatedSlugs)) {
                  setListOfSlugs(updatedSlugs);
                }
              }}
            >
              <span>
                {inputText && separator
                  ? generateSlug(inputText, separator)
                  : 'Generate a slug'}
              </span>
              <BsCopy />
            </Button>
          </CustomTooltip>
        </BlankWrapper>
      </Center>

      {listOfSlugs.length > 0 && (
        <Center>
          <h1 className="gradientFont1">Last used slugs</h1>
          <p>
            Your last generated slugs will be stored here for easy access. Click
            to copy to clipboard.
          </p>

          <BlankWrapper style={{ minHeight: 'auto' }}>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {listOfSlugs.map((slug, index) => (
                <li key={`${slug}-${index}`} style={{ marginBottom: '10px' }}>
                  <Flex gap="2">
                    <CustomTooltip content="Click to copy to your clipboard area">
                      <Button
                        size="3"
                        variant="outline"
                        color="gray"
                        style={{
                          flex: 1,
                          minWidth: 0,
                          minHeight: '45px',
                        }}
                        onClick={() => {
                          void copyWithNotification(slug);
                        }}
                      >
                        {slug} <BsCopy />
                      </Button>
                    </CustomTooltip>
                    <Button
                      size="3"
                      variant="outline"
                      color="red"
                      aria-label={`Delete ${slug}`}
                      title={`Delete ${slug}`}
                      style={{ minHeight: '45px' }}
                      onClick={() => setSlugToDelete({ slug, index })}
                    >
                      <BsTrash />
                    </Button>
                  </Flex>
                </li>
              ))}
            </ul>
            <Button
              size="3"
              variant="outline"
              color="red"
              style={{
                width: '100%',
                minHeight: '45px',
              }}
              onClick={() => {
                setRemoveSlugs_Dialog(true);
              }}
            >
              Clear history <BsTrash />
            </Button>
          </BlankWrapper>
        </Center>
      )}

      <Dialog open={removeSlugs_Dialog}>
        <h3 className="gradientFont1">Delete all slugs</h3>
        <p>
          Are you sure you want to delete all slugs? This action cannot be
          undone.
        </p>
        <hr />
        <div className="d-flex1" style={{ justifyContent: 'flex-end' }}>
          <Button
            size="2"
            variant="solid"
            color="red"
            onClick={async () => {
              if (!(await saveSlugHistory([]))) return;
              setListOfSlugs([]);
              setRemoveSlugs_Dialog(false);
            }}
          >
            <RiDeleteBin7Line /> Yes, delete all
          </Button>
          <Button
            size="2"
            variant="outline"
            color="gray"
            onClick={() => {
              setRemoveSlugs_Dialog(false);
            }}
          >
            Cancel
          </Button>
        </div>
      </Dialog>

      <Dialog open={slugToDelete !== null}>
        <h3 className="gradientFont1">Delete "{slugToDelete?.slug}"</h3>
        <p>
          Are you sure you want to delete this slug? This action cannot be
          undone.
        </p>
        <hr />
        <div className="d-flex1" style={{ justifyContent: 'flex-end' }}>
          <Button
            size="2"
            variant="solid"
            color="red"
            onClick={async () => {
              if (!slugToDelete) {
                return;
              }

              const updatedSlugs = listOfSlugs.filter(
                (_, index) => index !== slugToDelete.index,
              );
              if (!(await saveSlugHistory(updatedSlugs))) return;
              setListOfSlugs(updatedSlugs);
              setSlugToDelete(null);
              toast('Slug deleted successfully!', { type: 'success' });
            }}
          >
            <RiDeleteBin7Line /> Yes, delete it
          </Button>
          <Button
            size="2"
            variant="outline"
            color="gray"
            onClick={() => setSlugToDelete(null)}
          >
            Cancel
          </Button>
        </div>
      </Dialog>
    </>
  );
};

export default SlugGenerator;
