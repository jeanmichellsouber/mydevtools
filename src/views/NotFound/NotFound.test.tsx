import { render, screen } from '@testing-library/react';
import NotFound from './NotFound';

describe('NotFound', () => {
  it('renders the not-found message and navigation guidance', () => {
    render(<NotFound />);

    expect(
      screen.getByRole('heading', { name: 'Oops! This page doesn’t exist.' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/use the menu in the left/i)).toBeInTheDocument();
  });
});
