import { fireEvent, render, screen } from '@testing-library/react';
import { ManagementButton } from './ManagementButton';

describe('ManagementButton', () => {
  it('renders label and icon', () => {
    render(
      <ManagementButton
        label="Add command"
        icon={<span>+</span>}
        color="#22c55e"
      />,
    );

    expect(
      screen.getByRole('button', { name: /Add command/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('+')).toBeInTheDocument();
  });

  it('calls onClick and supports disabled state', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <ManagementButton label="Action" color="#22c55e" onClick={onClick} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Action' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(<ManagementButton label="Action" color="#22c55e" disabled />);
    expect(screen.getByRole('button', { name: 'Action' })).toBeDisabled();
  });
});
