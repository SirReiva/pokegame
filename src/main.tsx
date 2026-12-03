import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { installGlobalErrorToasts } from './ui/globalErrors';

// Antes del render para que también avise de fallos durante el arranque.
installGlobalErrorToasts();

// Sin StrictMode: cada visita a /play monta y destruye su propio PlayCanvas.
createRoot(document.getElementById('root')!).render(<App />);
