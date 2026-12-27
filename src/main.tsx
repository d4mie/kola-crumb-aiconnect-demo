import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@fontsource/fraunces/500.css';
import '@fontsource/fraunces/600.css';
import '@fontsource/outfit/400.css';
import '@fontsource/outfit/500.css';
import '@fontsource/outfit/600.css';
import '@tensorpass/aiconnect-react/styles.css';
import './ai/theme.css';
import './styles.css';
import { App } from './App.tsx';
import { aiClient } from './ai/client.ts';
import { shopPickerMessages } from './ai/messages.ts';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AiConnectProvider client={aiClient} locale="en" messages={shopPickerMessages}>
      <App />
    </AiConnectProvider>
  </StrictMode>,
);
