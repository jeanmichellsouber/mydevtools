import { fireEvent, render, screen } from '@testing-library/react';
import { CustomSelectbox } from './CustomSelectbox';

describe('CustomSelectbox', () => {
  it('renders options and selects the configured option', () => {
    render(
      <CustomSelectbox
        options={[
          { label: 'One', value: '1', selected: false },
          { label: 'Two', value: '2', selected: true },
        ]}
        onChange={() => undefined}
      />,
    );

    expect(screen.getByRole('option', { name: 'One' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Two' })).toHaveProperty(
      'selected',
      true,
    );
  });

  it('calls onChange when the selection changes', () => {
    const onChange = vi.fn();
    render(
      <CustomSelectbox
        options={[
          { label: 'One', value: '1', selected: true },
          { label: 'Two', value: '2', selected: false },
        ]}
        onChange={onChange}
      />,
    );

    fireEvent.change(screen.getByRole('combobox'), { target: { value: '2' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
