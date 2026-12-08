import { createRoot } from 'react-dom/client';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
