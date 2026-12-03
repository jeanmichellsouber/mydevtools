import { render, screen } from '@testing-library/react';
import { Main } from './Main';

describe('Main', () => {
  it('renders its children inside the main layout', () => {
    render(
      <Main>
        <span>Main content</span>
      </Main>,
    );

    expect(screen.getByText('Main content')).toBeInTheDocument();
  });
});
