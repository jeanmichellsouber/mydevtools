import { render, screen } from '@testing-library/react';
import { BlankWrapper } from './BlankWrapper';

describe('BlankWrapper', () => {
  it('renders children', () => {
    render(
      <BlankWrapper>
        <span>Wrapped content</span>
      </BlankWrapper>,
    );

    expect(screen.getByText('Wrapped content')).toBeInTheDocument();
  });
});
