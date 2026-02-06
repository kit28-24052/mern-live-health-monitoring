import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { GoogleOAuthProvider } from '@react-oauth/google';

import GlobalErrorBoundary from './components/GlobalErrorBoundary';

const clientId = "YOUR_GOOGLE_CLIENT_ID";
const isGoogleAuthEnabled = clientId !== "YOUR_GOOGLE_CLIENT_ID" && clientId !== "";

ReactDOM.createRoot(document.getElementById('root')).render(
  <GlobalErrorBoundary>
    {isGoogleAuthEnabled ? (
      <GoogleOAuthProvider clientId={clientId}>
        <App />
      </GoogleOAuthProvider>
    ) : (
      <App />
    )}
  </GlobalErrorBoundary>
)
