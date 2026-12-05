import {Component, type ErrorInfo, type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (import.meta.env.PROD) {
  registerSW({immediate: true});
} else if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((regs) => {
      regs.forEach((reg) => {
        const scriptUrl =
          reg.active?.scriptURL ||
          reg.installing?.scriptURL ||
          reg.waiting?.scriptURL ||
          '';
        if (scriptUrl.includes('dev-sw.js') || scriptUrl.includes('sw.js')) {
          reg.unregister().catch(() => {});
        }
      });
    })
    .catch(() => {});
  if (typeof caches !== 'undefined') {
    caches
      .keys()
      .then((keys) => {
        keys.forEach((key) => {
          if (key.includes('workbox')) {
            caches.delete(key).catch(() => {});
          }
        });
      })
      .catch(() => {});
  }
}

interface BoundaryState {
  hasError: boolean;
}

class StudioErrorBoundary extends Component<
  {children: ReactNode},
  BoundaryState
> {
  state: BoundaryState = {hasError: false};

  static getDerivedStateFromError(): BoundaryState {
    return {hasError: true};
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Nihongo Studio render error:', error, info);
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
            padding: '24px',
            background: '#DFE1E5',
            color: '#262930',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: '420px',
              width: '100%',
              background: '#ECEEF2',
              borderRadius: '20px',
              padding: '28px',
              textAlign: 'center',
              boxShadow: '0 14px 30px rgba(0,0,0,0.12)',
            }}
          >
            <h1 style={{fontSize: '18px', fontWeight: 700, margin: '0 0 8px'}}>
              Nihongo Studio encountered a display issue
            </h1>
            <p
              style={{
                fontSize: '14px',
                opacity: 0.78,
                margin: '0 0 20px',
                lineHeight: 1.5,
              }}
            >
              Reload the studio to restore the workspace cleanly.
            </p>
            <div
              style={{
                display: 'flex',
                gap: '10px',
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={{
                  padding: '10px 18px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#262930',
                  color: '#FFFFFF',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Reload Studio
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.clear();
                  } catch {
                    // ignore
                  }
                  window.location.reload();
                }}
                style={{
                  padding: '10px 16px',
                  borderRadius: '10px',
                  border: '1px solid rgba(0,0,0,0.15)',
                  background: 'transparent',
                  color: '#262930',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Reset Saved State
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StudioErrorBoundary>
      <App />
    </StudioErrorBoundary>
  );
}
