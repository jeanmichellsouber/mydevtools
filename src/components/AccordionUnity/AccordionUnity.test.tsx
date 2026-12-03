import { fireEvent, render, screen } from '@testing-library/react';
import { Accordion } from 'radix-ui';
import { AccordionUnity } from './AccordionUnity';

describe('AccordionUnity', () => {
  it('renders the title and children in an accordion item', () => {
    render(
      <Accordion.Root type="single" collapsible>
        <AccordionUnity
          id="group-1"
          value="group-1"
          headerTitle="Development"
          deleteSpecificFn={vi.fn()}
          duplicateFn={vi.fn()}
          editSpecificFn={vi.fn()}
        >
          <span>Accordion content</span>
        </AccordionUnity>
      </Accordion.Root>,
    );

    expect(screen.getByText('Development')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /development/i }));
    expect(screen.getByText('Accordion content')).toBeInTheDocument();
  });

  it('exposes context actions', () => {
    const edit = vi.fn();
    const duplicate = vi.fn();
    const remove = vi.fn();

    render(
      <Accordion.Root type="single" collapsible>
        <AccordionUnity
          id="group-2"
          value="group-2"
          headerTitle="Actions"
          deleteSpecificFn={remove}
          duplicateFn={duplicate}
          editSpecificFn={edit}
        >
          Content
        </AccordionUnity>
      </Accordion.Root>,
    );

    const trigger = screen.getByTitle('Right click for actions');
    fireEvent.contextMenu(trigger);

    expect(screen.getByText('Edit group')).toBeInTheDocument();
    expect(screen.getByText('Duplicate group')).toBeInTheDocument();
    expect(screen.getByText('Delete group')).toBeInTheDocument();
  });
});
