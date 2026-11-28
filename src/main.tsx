import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {initTrustedTypesPolicy} from './utils/security';

initTrustedTypesPolicy();

createRoot(document.getElementById('root')!).render(<App />);
