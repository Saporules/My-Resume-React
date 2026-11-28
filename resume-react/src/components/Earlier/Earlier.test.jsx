import { render, screen } from '@testing-library/react';
import Earlier from './Earlier';
import { LanguageProvider } from '../../i18n/LanguageContext';

test.each([
  ['en', 'Currently deepening my knowledge in', 'Software Architecture · AI Engineering · Node.js'],
  ['es', 'Actualmente profundizando en', 'Arquitectura de Software · AI Engineering · Node.js'],
])('shows the current study topics in %s', (lang, heading, topics) => {
  localStorage.setItem('lang', lang);
  render(<LanguageProvider><Earlier /></LanguageProvider>);
  expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
  expect(screen.getByText(topics)).toBeInTheDocument();
});
