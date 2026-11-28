import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fontsource-variable/montserrat';
import './styles.css';
import { App } from './App';
import { Provider } from 'react-redux';
import { store } from './store';
import { mockOnly } from './deployment';

const Router = mockOnly ? HashRouter : BrowserRouter;
createRoot(document.getElementById('root')!).render(
  <StrictMode><Provider store={store}><Router><App /></Router></Provider></StrictMode>,
);

if (mockOnly && import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(console.error);
  });
}
