import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { toast } from 'react-toastify/unstyled';
import { CopyCommandButton } from './CopyCommandButton';

vi.mock('react-toastify/unstyled', () => ({ toast: vi.fn() }));

describe('CopyCommandButton', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it('shows an error notification if copying fails', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('Denied')) },
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<CopyCommandButton label="npm install" type="command" />);
    fireEvent.click(screen.getByRole('button', { name: /npm install/i }));

    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith('Could not copy to clipboard.', {
        type: 'error',
      }),
    );
    expect(toast).not.toHaveBeenCalledWith('Copied to clipboard!', {
      type: 'success',
    });
  });
  it('renders command button correctly', () => {
    // Render the component with type 'command'
    const { getByText } = render(
      <CopyCommandButton
        label="npm install"
        type="command"
        hint="Copy the command to install"
      />,
    );
    // Assert that the button is rendered with the correct label and hint
    expect(getByText('npm install')).toBeInTheDocument();
    expect(getByText('Copy the command to install')).toBeInTheDocument();
  });

  it.each([
    '/home/ana/Documentos',
    'C:\\Users\\Ana\\Documents',
    '\\\\server\\share\\folder',
  ])('shows a folder icon for the path %s', label => {
    const { getByRole } = render(
      <CopyCommandButton label={label} type="command" />,
    );

    expect(getByRole('img', { name: 'Pasta' })).toBeInTheDocument();
  });

  it('shows an email icon for email-like labels', () => {
    const { getByRole } = render(
      <CopyCommandButton label="ana.silva+work@example.com" type="command" />,
    );

    expect(getByRole('img', { name: 'E-mail' })).toBeInTheDocument();
  });

  it('keeps the forward arrow for labels that do not look like paths', () => {
    const { getByRole } = render(
      <CopyCommandButton label="npm install" type="command" />,
    );

    expect(getByRole('img', { name: 'Avançar' })).toBeInTheDocument();
  });

  it('renders link button correctly', () => {
    // Render the component with type 'link'
    const { getByText } = render(
      <CopyCommandButton
        label="https://example.com"
        type="link"
        hint="Visit the example website"
      />,
    );

    // Assert that the link is rendered with the correct label and hint
    expect(getByText('https://example.com')).toBeInTheDocument();
    expect(getByText('Visit the example website')).toBeInTheDocument();
  });
});
