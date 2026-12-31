import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

it('navigates to each developer tool from the menu', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );

  const pages = [
    ['JSON', 'JSON'],
    ['Encoder / Decoder', 'Encoder / Decoder'],
    ['Regex Tester', 'Regex Tester'],
    ['Timestamps', 'Timestamp Converter'],
    ['UUID Generator', 'UUID Generator'],
    ['Hash Generator', 'Hash Generator'],
    ['Color Converter', 'Color Converter'],
    ['Text Formatter', 'Text Formatter'],
    ['Post-it Notes', 'Post-it Notes'],
  ];

  for (const [link, heading] of pages) {
    fireEvent.click(screen.getByRole('link', { name: link }));
    expect(
      screen.getByRole('heading', { name: heading, level: 1 }),
    ).toBeInTheDocument();
  }
}, 20000);
