import React from 'react';
import { RefreshCw } from 'lucide-react';
import {
  attemptStaleChunkRecovery,
  clearChunkReloadMarker,
  isDynamicImportError
} from '../../utils/lazyWithRetry';

interface AppErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false, isChunkError: false };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { hasError: true, isChunkError: isDynamicImportError(error) };
  }

  componentDidCatch(error: Error) {
    if (attemptStaleChunkRecovery(error)) {
      return;
    }
    console.error('[BJP VVP Portal] Unhandled UI error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-[#FAF9F5] text-[#111827] flex items-center justify-center p-5">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5E7EB] shadow-md p-6 text-center space-y-4">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#FF6B00] font-display">
              BJP Vasai Virar Palghar
            </p>
            <h1 className="text-xl font-black text-[#111827] font-marathi">
              We hit a temporary display hiccup
            </h1>
            <p className="text-sm text-[#64748B] leading-relaxed">
              {this.state.isChunkError
                ? 'A newer version of the page is available or a module failed to load. Please reload to fetch the latest view.'
                : 'Please reload the page to continue. Your language preference and sample preview settings remain intact.'}
            </p>
            <button
              type="button"
              onClick={() => {
                clearChunkReloadMarker();
                window.location.reload();
              }}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
