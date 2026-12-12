import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {setupAutoUpdate} from './utils/autoUpdate.ts';

setupAutoUpdate();

createRoot(document.getElementById('root')!).render(<App />);
