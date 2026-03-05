import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

console.log("Build Render Start");
console.log("CONNECTED");

// Silence Vite websocket errors which are expected in this environment
window.addEventListener('unhandledrejection', (event) => {
  if (event.reason && (
    event.reason.message?.includes('WebSocket') || 
    event.reason.message?.includes('vite')
  )) {
    event.preventDefault();
  }
});

window.addEventListener('error', (event) => {
  if (event.message && (
    event.message.includes('WebSocket') || 
    event.message.includes('vite')
  )) {
    event.preventDefault();
  }
}, true);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

console.log("Build Render End");
