import { render, screen } from '@testing-library/react';
import Flexplanation from './Flexplanation';

describe('Flexplanation', () => {
  it('renders the Flex explanation view', () => {
    render(<Flexplanation />);

    expect(
      screen.getByRole('heading', { name: 'Flexplanation' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/FLEX CSS property/i)).toBeInTheDocument();
  });
});
