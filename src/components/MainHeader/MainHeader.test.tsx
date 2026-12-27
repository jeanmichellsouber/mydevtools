import { fireEvent, render, screen } from '@testing-library/react';
import { MainHeader } from './MainHeader';
import { useThemeStore } from '@/stores/theme.store';

describe('MainHeader', () => {
  beforeEach(() => {
    useThemeStore.getState().setTheme('light');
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
});
