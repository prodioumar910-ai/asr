import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { ThreeErrorBoundary } from './ThreeErrorBoundary';
import type { ThreeVehicleCanvasProps } from './ThreeVehicleCanvas';

const LazyThreeVehicleCanvas = lazy(() =>
  import('./ThreeVehicleCanvas').then((mod) => ({
    default: mod.ThreeVehicleCanvas,
  }))
);

interface ThreeVehicleStageProps extends ThreeVehicleCanvasProps {
  onContactFallback?: () => void;
}

export function ThreeVehicleStage({
  onContactFallback,
  ...props
}: ThreeVehicleStageProps) {
  return (
    <ThreeErrorBoundary onContactFallback={onContactFallback}>
      <Suspense
        fallback={
          <div className="w-full h-[400px] sm:h-[470px] lg:h-[550px] flex items-center justify-center bg-white/40 border border-[#DCEEFF]/70">
            <div className="flex items-center gap-2.5 text-[#063A9B]">
              <Loader2 className="w-4 h-4 animate-spin text-[#075BFF]" aria-hidden="true" />
              <span className="font-tech text-xs font-semibold tracking-[0.18em] uppercase">
                Initialisation du showroom 3D...
              </span>
            </div>
          </div>
        }
      >
        <LazyThreeVehicleCanvas {...props} />
      </Suspense>
    </ThreeErrorBoundary>
  );
}
