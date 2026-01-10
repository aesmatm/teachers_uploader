import ReactDOM from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';
import './i18n';
import { initApi } from './utils/api';
import logger from './utils/logger';

async function bootstrap() {
  await initApi();

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

bootstrap().catch((error) => {
  logger.error('Failed to initialize API:', error);
  throw error;
});

