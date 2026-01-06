import ReactDOM from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';
import './i18n';
import { initApi } from './utils/api';
import logger from './utils/logger';

initApi().catch((error) => {
  logger.error('Failed to initialize API:', error);
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

