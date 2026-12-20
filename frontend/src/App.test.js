import { render, screen } from '@testing-library/react';
import App from './App';

test('renders app shell with header', () => {
  render(<App />);
  expect(screen.getByText('Arcadea')).toBeInTheDocument();
});

test('renders a main landmark', () => {
  render(<App />);
  expect(screen.getByRole('main')).toBeInTheDocument();
});

test('header has no placeholder profile button', () => {
  render(<App />);
  expect(screen.queryByLabelText(/User profile/i)).toBeNull();
});

test('footer links to the source repo', () => {
  render(<App />);
  expect(screen.getByRole('link', { name: /source on github/i })).toHaveAttribute(
    'href',
    'https://github.com/mark-wytiu/arcadea-capstone'
  );
});
