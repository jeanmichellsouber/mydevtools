export type CommandIconType = 'email' | 'folder' | 'arrow';

const isValidWindowsPathSegment = (segment: string) =>
  segment === '.' ||
  segment === '..' ||
  (segment !== '' &&
    !/[<>:"|?*]/.test(segment) &&
    ![...segment].some(character => character.charCodeAt(0) < 32) &&
    !/[. ]$/.test(segment));

const looksLikeFolderPath = (value: string) => {
  if (value.trim() === '' || value.includes('\0')) {
    return false;
  }

  const normalizedPath = value.replace(/\\/g, '/');

  if (/^[A-Za-z]:\//.test(normalizedPath)) {
    return normalizedPath
      .slice(3)
      .split('/')
      .filter(Boolean)
      .every(isValidWindowsPathSegment);
  }

  if (normalizedPath.startsWith('//')) {
    const segments = normalizedPath.slice(2).split('/').filter(Boolean);

    if (segments.length >= 2 && segments.every(isValidWindowsPathSegment)) {
      return true;
    }
  }

  return value.startsWith('/') && !value.includes('\\');
};

const looksLikeEmail = (value: string) =>
  /^[^\s@]+@(?:[^.\s@]+\.)+[^.\s@]+$/.test(value);

export const getCommandIconType = (value: string): CommandIconType => {
  if (looksLikeEmail(value)) {
    return 'email';
  }

  if (looksLikeFolderPath(value)) {
    return 'folder';
  }

  return 'arrow';
};

export const generateSlug = (text: string, separator: string) => {
  return text
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, separator)
    .replace(/^[-]+|[-]+$/g, '');
};

export const copyToClipboard = (text: string): void => {
  navigator.clipboard.writeText(text).catch(err => {
    console.error('Could not copy text: ', err);
  });
};

export const headerHeight = 60; // Example header height in pixels
