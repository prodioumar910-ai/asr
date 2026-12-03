import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowUpRight, MessageSquare, X } from 'lucide-react';
import {
  ASR_DEMO_VEHICLES,
  ASR_EDITORIAL_IMAGES,
  buildWhatsAppUrl,
} from '../config/asrConfig';
import { ThreeVehicleStage } from './ThreeVehicleStage';

interface VehicleDiscoveryViewProps {
  isOpen: boolean;
  initialVehicleId: string;
  onClose: () => void;
  onInquireVehicle: (vehicleLabel: string) => void;
}

export function VehicleDiscoveryView({
  isOpen,
  initialVehicleId,
  onClose,
  onInquireVehicle,
}: VehicleDiscoveryViewProps) {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(initialVehicleId);

  useEffect(() => {
    const matched =
      ASR_DEMO_VEHICLES.find((v) => v.id === initialVehicleId) ||
      ASR_DEMO_VEHICLES[0];
    setSelectedVehicleId(matched.id);
  }, [initialVehicleId, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const activeIndex = Math.max(
    0,
    ASR_DEMO_VEHICLES.findIndex((v) => v.id === selectedVehicleId)
  );
  const activeVehicle = ASR_DEMO_VEHICLES[activeIndex] || ASR_DEMO_VEHICLES[0];
  const nextVehicle =
    ASR_DEMO_VEHICLES[(activeIndex + 1) % ASR_DEMO_VEHICLES.length];

  const whatsappHref = buildWhatsAppUrl(
    `Bonjour ASR, je souhaite obtenir des informations concernant le véhicule ${activeVehicle.name} (${activeVehicle.categoryLabel}).`
  );

  const capacityItems = [
    { label: 'Places / Capacité', value: activeVehicle.capacities.seats },
    { label: 'Motorisation', value: activeVehicle.capacities.engine },
    { label: 'Transmission', value: activeVehicle.capacities.transmission },
    { label: 'Carburant', value: activeVehicle.capacities.fuelType },
    { label: 'Motricité', value: activeVehicle.capacities.driveType },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="discovery-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-white overflow-y-auto"
        >
          {/* Subtle ASR Architectural Glass Backdrop */}
          <div
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none select-none z-0"
          >
            <img
              src={ASR_EDITORIAL_IMAGES.glassBackground}
              alt=""
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-white/75" />
          </div>

          <div className="relative z-10 min-h-screen flex flex-col">
            {/* Sticky Translucent Header Bar */}
            <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-[#DCEEFF]">
              <div className="max-w-[1440px] mx-auto px-6 md:px-10 h-16 md:h-20 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-display text-base md:text-lg tracking-[0.24em] text-[#18212B] shrink-0">
                    ASR
                  </span>
                  <span aria-hidden="true" className="text-[#C8D0DA]">
                    |
                  </span>
                  <span className="font-heading text-[11px] md:text-xs font-semibold tracking-[0.16em] uppercase text-[#075BFF] truncate">
                    {activeVehicle.name}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white/90 border border-[#C8D0DA] hover:border-[#075BFF] text-[#18212B] hover:text-[#075BFF] font-heading text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#075BFF]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">RETOUR À LA COLLECTION</span>
                  <X className="w-4 h-4 sm:hidden" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Main Detail Presentation (Revealed ONLY on Vehicle Click) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-[1440px] w-full mx-auto px-6 md:px-10 py-8 md:py-12 flex-1 flex flex-col justify-between"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* LEFT SIDE: LARGE INTERACTIVE 3D GLB VEHICLE */}
                <div className="lg:col-span-7">
                  <ThreeVehicleStage
                    vehicle={activeVehicle}
                    nextVehicleUrl={nextVehicle?.modelUrl}
                    mode="detail"
                    onContactFallback={() =>
                      onInquireVehicle(activeVehicle.name)
                    }
                  />
                </div>

                {/* RIGHT SIDE: NAME, PRICE & CAPACITIES PANEL */}
                <div className="lg:col-span-5 bg-white/82 backdrop-blur-md border border-[#DCEEFF] p-6 sm:p-8 md:p-10 shadow-[0_28px_70px_-24px_rgba(6,58,155,0.18)]">
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className="inline-block w-7 h-[1.5px] bg-[#075BFF]"
                      aria-hidden="true"
                    />
                    <span className="font-heading text-xs font-semibold tracking-[0.2em] uppercase text-[#075BFF]">
                      {activeVehicle.categoryLabel}
                    </span>
                  </div>

                  {/* NOM DE LA VOITURE */}
                  <h2
                    id="discovery-title"
                    className="font-display text-xl sm:text-2xl md:text-[1.75rem] leading-[1.25] text-[#18212B]"
                  >
                    {activeVehicle.name}
                  </h2>

                  {/* PRIX DE LA VOITURE */}
                  <div className="mt-5 p-4 bg-[#DCEEFF]/45 border-l-2 border-[#075BFF]">
                    <span className="block font-heading text-[10px] font-semibold tracking-[0.18em] uppercase text-[#063A9B]/75">
                      PRIX DU VÉHICULE
                    </span>
                    <span className="mt-1 block font-tech text-xl sm:text-2xl font-bold text-[#075BFF]">
                      {activeVehicle.price}
                    </span>
                  </div>

                  <p className="mt-4 font-sans-body text-sm leading-[1.7] text-[#18212B]/80">
                    {activeVehicle.summary}
                  </p>

                  {/* ACTION BUTTONS */}
                  <div className="mt-7 flex flex-col gap-3">
                    {whatsappHref ? (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#075BFF] hover:bg-[#063A9B] text-white font-heading text-xs font-semibold tracking-[0.14em] uppercase transition-colors"
                      >
                        <MessageSquare className="w-4 h-4" aria-hidden="true" />
                        <span>CONTACTER ASR</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onInquireVehicle(activeVehicle.name)}
                        className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#075BFF] hover:bg-[#063A9B] text-white font-heading text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4" aria-hidden="true" />
                        <span>CONTACTER ASR</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        onInquireVehicle(
                          `Demande de renseignements : ${activeVehicle.name}`
                        )
                      }
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white/90 hover:bg-[#DCEEFF]/50 border border-[#C8D0DA] hover:border-[#075BFF] text-[#063A9B] font-heading text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
                    >
                      <span>DEMANDER DES INFORMATIONS</span>
                      <ArrowUpRight className="w-4 h-4 text-[#075BFF]" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-[#18212B]/70 hover:text-[#075BFF] font-heading text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>RETOUR À LA COLLECTION</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* BELOW: CAPACITÉS DU VÉHICULE (HORIZONTAL) */}
              <div className="mt-10 pt-8 border-t border-[#DCEEFF]">
                <div className="flex items-center gap-3 mb-5">
                  <span
                    aria-hidden="true"
                    className="w-6 h-[1.5px] bg-[#075BFF]"
                  />
                  <h3 className="font-heading text-xs font-semibold tracking-[0.2em] uppercase text-[#063A9B]">
                    CAPACITÉS &amp; CARACTÉRISTIQUES
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {capacityItems.map((spec) => (
                    <div
                      key={spec.label}
                      className="bg-white/75 backdrop-blur-sm border border-[#DCEEFF] p-5 border-t-2 border-t-[#075BFF]"
                    >
                      <p className="font-heading text-[10px] font-semibold tracking-[0.16em] uppercase text-[#063A9B]/70">
                        {spec.label}
                      </p>
                      <p className="mt-2 font-tech text-sm md:text-base font-semibold leading-[1.35] text-[#18212B]">
                        {spec.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
