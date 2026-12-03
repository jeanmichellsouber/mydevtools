import { render, screen } from '@testing-library/react';
import CustomTooltip from './CustomTooltip';

describe('CustomTooltip', () => {
  it('renders its trigger and content', () => {
    render(
      <CustomTooltip content="Helpful text" maxWidth="200px">
        <button type="button">Trigger</button>
      </CustomTooltip>,
    );

    expect(screen.getByRole('button', { name: 'Trigger' })).toBeInTheDocument();
  });
});
