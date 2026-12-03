import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ASR_DEMO_VEHICLES, VehicleListing } from '../config/asrConfig';
import { ThreeVehicleStage } from './ThreeVehicleStage';

interface VehicleCollectionSectionProps {
  onInspectVehicle: (vehicleId: string) => void;
  onContactVehicle: (vehicleLabel: string) => void;
}

export function VehicleCollectionSection({
  onInspectVehicle,
  onContactVehicle,
}: VehicleCollectionSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeVehicle: VehicleListing =
    ASR_DEMO_VEHICLES[activeIndex] || ASR_DEMO_VEHICLES[0];
  const nextVehicle =
    ASR_DEMO_VEHICLES[(activeIndex + 1) % ASR_DEMO_VEHICLES.length];

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + ASR_DEMO_VEHICLES.length) % ASR_DEMO_VEHICLES.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % ASR_DEMO_VEHICLES.length);
  };

  return (
    <section
      id="vehicules"
      aria-labelledby="collection-heading"
      className="scroll-mt-8 bg-white/40 pt-24 md:pt-32 pb-20 md:pb-28 border-t border-[#E8EDF1]/80 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10">
        {/* SECTION TITLE ONLY */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-end justify-between gap-6 pb-8 border-b border-[#DCEEFF]"
        >
          <h2
            id="collection-heading"
            className="font-display text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.2] tracking-[0.03em] text-[#18212B]"
          >
            NOTRE <span className="text-[#075BFF]">COLLECTION.</span>
          </h2>

          <span className="font-tech text-sm font-semibold tracking-[0.18em] text-[#063A9B]">
            0{activeIndex + 1} / 0{ASR_DEMO_VEHICLES.length}
          </span>
        </motion.div>

        {/* FULL-WIDTH 3D SHOWCASE WITH LEFT & RIGHT NAVIGATION BUTTONS ONLY (NO DETAILS BEFORE CLICK) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="relative mt-6"
        >
          {/* LEFT BUTTON */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Véhicule précédent"
            className="absolute left-1 sm:left-3 md:left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 md:w-14 md:h-14 flex items-center justify-center bg-white/90 hover:bg-[#075BFF] text-[#063A9B] hover:text-white border border-[#DCEEFF] hover:border-[#075BFF] shadow-[0_12px_30px_-10px_rgba(6,58,155,0.28)] transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075BFF]"
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>

          {/* CENTER 3D VEHICLE (CLICK DIRECTLY ON VEHICLE TO REVEAL NAME, CAPACITIES & PRICE) */}
          <div className="px-4 sm:px-12 md:px-16">
            <ThreeVehicleStage
              vehicle={activeVehicle}
              nextVehicleUrl={nextVehicle?.modelUrl}
              mode="showcase"
              onVehicleClick={() => onInspectVehicle(activeVehicle.id)}
              onContactFallback={() =>
                onContactVehicle(activeVehicle.name)
              }
            />
          </div>

          {/* RIGHT BUTTON */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Véhicule suivant"
            className="absolute right-1 sm:right-3 md:right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 md:w-14 md:h-14 flex items-center justify-center bg-white/90 hover:bg-[#075BFF] text-[#063A9B] hover:text-white border border-[#DCEEFF] hover:border-[#075BFF] shadow-[0_12px_30px_-10px_rgba(6,58,155,0.28)] transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075BFF]"
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
        </motion.div>

        {/* MINIMAL STEP BAR & CLICK INSTRUCTION (NO VEHICLE DETAILS) */}
        <div className="mt-4 flex flex-col items-center gap-4">
          <div
            role="tablist"
            aria-label="Position dans la collection 3D"
            className="flex items-center gap-2.5"
          >
            {ASR_DEMO_VEHICLES.map((vehicle, index) => {
              const isSelected = index === activeIndex;
              return (
                <button
                  key={vehicle.id}
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Afficher le véhicule ${index + 1}`}
                  type="button"
                  data-vehicle-id={vehicle.id}
                  onClick={() => setActiveIndex(index)}
                  className={`h-1.5 transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? 'w-10 bg-[#075BFF]'
                      : 'w-4 bg-[#C8D0DA] hover:bg-[#65B9F2]'
                  }`}
                />
              );
            })}
          </div>

          <p className="font-tech text-xs font-semibold tracking-[0.18em] uppercase text-[#063A9B]/75 text-center">
            Cliquez directement sur le véhicule pour afficher son nom, ses capacités et son prix
          </p>
        </div>
      </div>
    </section>
  );
}
