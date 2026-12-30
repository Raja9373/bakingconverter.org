import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {initOptionalAnalytics} from './utils/analytics';
import './index.css';

initOptionalAnalytics();
createRoot(document.getElementById('root')!).render(<App />);
