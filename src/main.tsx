import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider } from './AuthContext';
import { DataProvider } from './DataContext';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error?: any }> {
  state = { hasError: false, error: undefined as any };

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, info: any) {
    // Keep console evidence for debugging production issues.
    console.error('App crashed:', error);
    console.error('Component stack:', info?.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif',
            background: '#0f172a',
            color: '#fff',
          }}
        >
          <div style={{ maxWidth: 520, width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 24, padding: 24 }}>
            <div style={{ fontWeight: 900, fontSize: 20, marginBottom: 8 }}>Something went wrong</div>
            <div style={{ opacity: 0.75, fontWeight: 700, fontSize: 13, lineHeight: 1.5 }}>
              The app hit a runtime error and could not render. Please refresh the page. If it keeps happening, the details are in DevTools Console.
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              <button
                onClick={() => window.location.reload()}
                style={{
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 14,
                  padding: '10px 14px',
                  fontWeight: 900,
                  cursor: 'pointer',
                }}
              >
                Reload
              </button>
              <button
                onClick={() => {
                  try {
                    localStorage.removeItem('staff_token');
                    localStorage.removeItem('staff_data');
                    localStorage.removeItem('token');
                    localStorage.removeItem('user_token');
                    localStorage.removeItem('user_data');
                  } catch {}
                  window.location.reload();
                }}
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.18)',
                  borderRadius: 14,
                  padding: '10px 14px',
                  fontWeight: 900,
                  cursor: 'pointer',
                }}
              >
                Clear login & reload
              </button>
            </div>
            <pre style={{ marginTop: 16, whiteSpace: 'pre-wrap', opacity: 0.75, fontSize: 11, fontWeight: 700 }}>
              {String(this.state.error?.message || this.state.error || '')}
            </pre>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <DataProvider>
          <App />
        </DataProvider>
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>,
);
