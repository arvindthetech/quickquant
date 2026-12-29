import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

// react-scripts 5 (Jest 27) cannot resolve react-router-dom v7 package exports
// or transform ESM-only lucide-react modules out of the box.
jest.mock(
  'react-router-dom',
  () => ({
    BrowserRouter: ({ children }) => <div>{children}</div>,
    Routes: ({ children }) => <div>{children}</div>,
    Route: ({ path, element }) => (path === '/' ? element : null),
    Link: ({ to, children, ...rest }) => (
      <a href={to} {...rest}>
        {children}
      </a>
    ),
    Navigate: ({ to }) => <div data-testid={`navigate-${to}`} />,
    useNavigate: () => jest.fn(),
    useSearchParams: () => [new URLSearchParams(), jest.fn()],
  }),
  { virtual: true }
);

jest.mock(
  'lucide-react',
  () =>
    new Proxy(
      {},
      {
        get: (_, iconName) => (props) => <span data-icon={String(iconName)} {...props} />,
      }
    ),
  { virtual: true }
);

jest.mock('./api/client', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    interceptors: { request: { use: jest.fn() } },
  },
  API_BASE_URL: 'https://quickquant-backend.onrender.com',
  getAuthToken: () => null,
  setAuthToken: jest.fn(),
  clearAuthToken: jest.fn(),
}));

test('renders QuickQuant home tabs and header brand', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /quickquant/i })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: /speed-up calculation/i })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: /quantitative aptitude/i })).toBeInTheDocument();
});
