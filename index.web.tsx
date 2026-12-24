import { createRoot } from 'react-dom/client';

import App from './App.web';

const rootElement = document.getElementById('root');
if (rootElement === null) {
  throw new Error('Web root element was not found');
}

createRoot(rootElement).render(<App />);
