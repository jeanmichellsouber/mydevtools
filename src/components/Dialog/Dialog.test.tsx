import { render, screen } from '@testing-library/react';
import { Dialog } from './Dialog';

describe('Dialog', () => {
  it('renders children when open', () => {
    render(
      <Dialog open size="medium">
        <span>Dialog content</span>
      </Dialog>,
    );

    expect(screen.getByText('Dialog content')).toBeInTheDocument();
    expect(screen.getByText('Dialog content').closest('.content')).toHaveStyle({
      width: '500px',
    });
  });

  it('is hidden when closed', () => {
    const { container } = render(<Dialog open={false}>Closed content</Dialog>);

    expect(container.firstElementChild).not.toBeVisible();
  });

  it.each([
    ['small', '300px'],
    ['medium', '500px'],
    ['large', '800px'],
  ] as const)('uses %s size', (size, width) => {
    render(
      <Dialog open size={size}>
        <span>{size} content</span>
      </Dialog>,
    );

    expect(screen.getByText(`${size} content`).closest('.content')).toHaveStyle(
      {
        width,
      },
    );
  });
});
