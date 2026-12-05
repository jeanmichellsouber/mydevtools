import { fireEvent, render, screen, within } from '@testing-library/react';
import Diff from './Diff';

describe('Diff', () => {
  it('renders the page title and description', () => {
    render(<Diff />);

    expect(
      screen.getByRole('heading', { name: 'Diff', level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Compare two text values and review their differences.'),
    ).toBeInTheDocument();
  });

  it('highlights removed and added text on their respective sides', () => {
    render(<Diff />);

    fireEvent.change(screen.getByLabelText('Original text'), {
      target: { value: 'Hello old world' },
    });
    fireEvent.change(screen.getByLabelText('Modified text'), {
      target: { value: 'Hello new world' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Compare texts' }));

    const original = screen.getByRole('region', {
      name: 'Original differences',
    });
    const modified = screen.getByRole('region', {
      name: 'Modified differences',
    });
    expect(screen.getByRole('status')).toHaveTextContent(
      'The texts are different.',
    );
    expect(within(original).getByText('old').tagName).toBe('MARK');
    expect(within(modified).getByText('new').tagName).toBe('MARK');
  });

  it('reports identical texts and clears stale results when edited', () => {
    render(<Diff />);

    const original = screen.getByLabelText('Original text');
    const modified = screen.getByLabelText('Modified text');
    fireEvent.change(original, { target: { value: 'same text' } });
    fireEvent.change(modified, { target: { value: 'same text' } });
    fireEvent.click(screen.getByRole('button', { name: 'Compare texts' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'The texts are identical.',
    );

    fireEvent.change(modified, { target: { value: 'different text' } });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows one-sided changes and makes changed line breaks visible', () => {
    render(<Diff />);

    const compare = screen.getByRole('button', { name: 'Compare texts' });
    expect(compare).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Modified text'), {
      target: { value: 'first\nsecond' },
    });
    fireEvent.click(compare);

    expect(screen.getByRole('status')).toHaveTextContent(
      'The texts are different.',
    );
    expect(
      within(screen.getByRole('region', { name: 'Original differences' }))
        .getByText('(empty)'),
    ).toBeInTheDocument();
    const modified = screen.getByRole('region', {
      name: 'Modified differences',
    });
    expect(modified.querySelector('mark')).toHaveTextContent('first↵ second');
  });
});
