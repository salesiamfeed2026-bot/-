import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = parsed.error.includes('Missing or insufficient permissions')
          ? 'บัญชีของคุณไม่มีสิทธิ์เข้าถึงหรือแก้ไขข้อมูลส่วนนี้'
          : parsed.error;
      }
    } catch {
      // Keep original message
    }
    return { hasError: true, errorMessage: readable };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught app error:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-4 font-body">
          <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-7 flex flex-col items-center text-center gap-4">
            <div className="w-14 h-14 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center">
              <AlertCircle className="w-7 h-7" />
            </div>
            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-headline-md text-light-on-surface">
                ไม่สามารถแสดงหน้านี้ได้
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {this.state.errorMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-headline text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>โหลดหน้าใหม่</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
