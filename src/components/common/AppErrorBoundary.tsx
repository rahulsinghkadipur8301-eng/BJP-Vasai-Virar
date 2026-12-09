import React from 'react';
import { RefreshCw } from 'lucide-react';

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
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
              Please reload the page to continue. Your language preference and sample preview settings remain intact.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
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
