import { fireEvent, render, screen } from '@testing-library/react';
import { CustomCheckbox } from './CustomCheckbox';

describe('CustomCheckbox', () => {
  it('renders a labeled checkbox and its icon', () => {
    render(
      <CustomCheckbox
        label="Enable feature"
        icon={<span>icon</span>}
        color="#16a34a"
      />,
    );

    expect(screen.getByRole('checkbox')).toBeInTheDocument();
    expect(screen.getByText('icon')).toBeInTheDocument();
  });

  it('supports checked and change interactions', () => {
    const onChange = vi.fn();
    render(<CustomCheckbox label="Feature" checked onChange={onChange} />);

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeChecked();

    fireEvent.click(checkbox);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
