/// <reference types="@profitstudio/restaurant-engine/vite-env" />
/// <reference types="vite/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Darker Grotesque, very heavy, is the ink on the packet: every name and heading. DM Sans sets what
// is read at length. Both are OFL.
import '@fontsource/darker-grotesque/latin-800.css';
import '@fontsource/darker-grotesque/latin-900.css';
import '@fontsource-variable/dm-sans/index.css';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><App /></StrictMode>);
