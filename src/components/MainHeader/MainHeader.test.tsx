import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { MainHeader } from './MainHeader';
import { useThemeStore } from '@/stores/theme.store';
import { useAuthStore } from '@/stores/auth.store';

describe('MainHeader', () => {
  beforeEach(() => {
    useThemeStore.getState().setTheme('light');
    useAuthStore.getState().clearUser();
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders the logo and theme options', () => {
    render(<MainHeader />);

    expect(screen.getByTitle('MY_DEV Tools')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Go to Copy Commands' }),
    ).toHaveAttribute('href', '#/');
    expect(
      screen.getByRole('option', { name: 'Light mode 💡' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: 'Dark mode 🌙' }),
    ).toBeInTheDocument();
  });

  it('changes the theme from the select box', () => {
    render(<MainHeader />);

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'dark' },
    });

    expect(useThemeStore.getState().theme).toBe('dark');
  });

  it('opens the account dialog with login and sign-up forms', () => {
    render(<MainHeader />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Open login and sign up' }),
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Account' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Sign Up' }),
    ).toBeInTheDocument();
    expect(screen.getAllByLabelText('Email')).toHaveLength(2);
    expect(screen.getAllByLabelText('Password')).toHaveLength(2);
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Repeat Password')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close login dialog' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the authenticated user from the auth store', () => {
    useAuthStore.getState().setUser({
      id: 1,
      name: 'Jean Michell',
      email_address: 'jean@example.com',
    });

    render(<MainHeader />);

    expect(screen.getByText('Jean Michell')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Log out Jean Michell' }),
    ).toBeInTheDocument();
  });

  it('disables all auth inputs while login is submitting', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => undefined)),
    );
    const { container } = render(<MainHeader />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Open login and sign up' }),
    );

    const emails = screen.getAllByLabelText('Email');
    const passwords = screen.getAllByLabelText('Password');
    fireEvent.change(emails[0], { target: { value: 'user@example.com' } });
    fireEvent.change(passwords[0], { target: { value: 'secret123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    await waitFor(() => {
      const inputs = Array.from(container.querySelectorAll('input'));
      expect(inputs.every(input => input.disabled)).toBe(true);
      expect(
        screen.getByRole('button', { name: 'Logging in...' }),
      ).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Sign up' })).toBeDisabled();
    });
  });

  it('uses the application blue for auth buttons in dark mode', () => {
    useThemeStore.getState().setTheme('dark');
    render(<MainHeader />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Open login and sign up' }),
    );

    expect(screen.getByRole('button', { name: 'Log in' })).toHaveStyle({
      backgroundColor: '#195f72',
    });
    expect(screen.getByRole('button', { name: 'Sign up' })).toHaveStyle({
      backgroundColor: '#195f72',
    });
  });
});
