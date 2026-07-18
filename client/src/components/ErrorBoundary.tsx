import { Component, ErrorInfo, ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error in boundary:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="bg-[#0b101c] border border-red-500/35 p-6 rounded-xl text-center text-sm space-y-4 max-w-md mx-auto my-6 shadow-2xl">
          <div className="text-rose-500 flex items-center justify-center space-x-2">
            <ShieldAlert size={24} className="animate-bounce" />
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-white">Case Record Details Failed</h3>
          </div>
          <p className="text-gray-300 text-xs leading-relaxed">
            The selected case profile does not contain complete Catalyst reference hooks. A friendly placeholder is rendered to prevent client system failure.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
