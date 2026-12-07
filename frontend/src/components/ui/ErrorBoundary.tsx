import { Component, type ReactNode } from "react";
import { Icon } from "@iconify/react";

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Icon
            icon="mingcute:warning-line"
            className="h-10 w-10 text-red-300"
          />
          <p className="mt-3 text-sm font-medium text-gray-700">
            Something went wrong
          </p>
          {/* <p className="mt-1 text-xs text-gray-400 max-w-xs">
            {this.state.error.message}
          </p> */}
          <button
            onClick={() => this.setState({ error: null })}
            className="mt-4 text-xs text-brand-600 hover:underline"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
