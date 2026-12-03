import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ThreeErrorBoundaryProps {
  children: ReactNode;
  onContactFallback?: () => void;
}

interface ThreeErrorBoundaryState {
  hasError: boolean;
}

export class ThreeErrorBoundary extends Component<
  ThreeErrorBoundaryProps,
  ThreeErrorBoundaryState
> {
  state: ThreeErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ThreeErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully by fallback UI
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-[400px] sm:h-[470px] lg:h-[550px] flex flex-col items-center justify-center bg-white/80 backdrop-blur-md border border-[#DCEEFF] p-8 text-center">
          <AlertCircle
            className="w-8 h-8 text-[#075BFF] mb-3"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <p className="font-heading text-sm font-semibold tracking-[0.12em] uppercase text-[#18212B]">
            Affichage 3D momentanément interrompu
          </p>
          <p className="mt-2 font-sans-body text-xs text-[#18212B]/70 max-w-md">
            Votre navigateur ou contexte graphique a interrompu le rendu WebGL.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#075BFF] hover:bg-[#063A9B] text-white font-heading text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>RÉESSAYER</span>
            </button>
            {this.props.onContactFallback && (
              <button
                type="button"
                onClick={this.props.onContactFallback}
                className="px-5 py-2.5 border border-[#C8D0DA] hover:border-[#075BFF] text-[#063A9B] font-heading text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
              >
                CONTACTER ASR
              </button>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
