import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router';
import App from './App.tsx';
import { onStorageError } from './lib/persistStorage.ts';
import { requestPersist } from './lib/storage.ts';
import { useStore } from './store/useStore.ts';
import { useToast } from './store/useToast.ts';
import './index.css';

// Surface failed writes (e.g. storage full) instead of silently losing data.
onStorageError(() =>
  useToast.getState().show({ message: 'Could not save: device storage is full. Export a backup and remove some photos.' }),
);

// Ask the browser to keep our data: on launch, and again when the first shot is logged.
void requestPersist();
useStore.subscribe((s, prev) => {
  if (prev.shots.length === 0 && s.shots.length > 0) void requestPersist();
});

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element missing');

createRoot(rootEl).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
