import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

interface OrderProcessSectionProps {
  onOpenContact: (subject?: string) => void;
}

const ORDER_STEPS = [
  {
    number: '01',
    title: 'CHOIX DU VÉHICULE',
    description:
      'Parcourez notre showroom 3D interactif, comparez les silhouettes et sélectionnez le véhicule qui correspond à vos attentes.',
  },
  {
    number: '02',
    title: 'VALIDATION & CONSEIL',
    description:
      'Un conseiller ASR à Bamako confirme les capacités, les finitions et les modalités adaptées à votre trajet.',
  },
  {
    number: '03',
    title: 'COMMANDE & REMISE',
    description:
      'Finalisation transparente de votre dossier et livraison sécurisée ou remise de votre véhicule au showroom ASR.',
  },
];

export function OrderProcessSection({ onOpenContact }: OrderProcessSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  // Horizontal scroll glide on BOTH mobile and desktop while scrolling vertically
  const desktopTrackX = useTransform(smoothProgress, [0, 1], ['2%', '-16%']);
  const mobileTrackX = useTransform(smoothProgress, [0, 1], ['0%', '-66%']);

  // Top road progress car position & spinning wheels (active on mobile & desktop)
  const roadCarX = useTransform(smoothProgress, [0, 1], ['0%', '82%']);
  const roadLineScale = useTransform(smoothProgress, [0, 1], [0.06, 1]);

  // Dedicated mechanical animations for each step driven by scroll
  const tireSpinDeg = useTransform(smoothProgress, [0, 1], [0, 720]);
  const tireTravelX = useTransform(smoothProgress, [0, 0.55, 1], [-18, 14, 24]);

  const steeringTurnDeg = useTransform(
    smoothProgress,
    [0, 0.35, 0.65, 1],
    [-42, 48, -22, 0]
  );

  const stepCarDriveX = useTransform(smoothProgress, [0.15, 0.85, 1], [-34, 18, 30]);

  return (
    <section
      ref={sectionRef}
      id="commander"
      aria-labelledby="order-heading"
      className="relative bg-white/75 backdrop-blur-[2px] border-t border-[#E8EDF1]/80 h-[220vh]"
    >
      <div className="sticky top-0 min-h-screen flex flex-col justify-center py-16 md:py-16 overflow-hidden">
        <div className="max-w-[1440px] w-full mx-auto px-6 md:px-10">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 pb-6 md:pb-8 border-b border-[#DCEEFF]">
            <h2
              id="order-heading"
              className="font-display text-[clamp(1.4rem,2.8vw,2.5rem)] leading-[1.2] tracking-[0.03em] text-[#18212B]"
            >
              COMMENT <span className="text-[#075BFF]">COMMANDER.</span>
            </h2>

            <button
              type="button"
              onClick={() => onOpenContact('Nouvelle commande ASR')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#075BFF] hover:bg-[#063A9B] text-white font-heading text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
            >
              <span>PASSER COMMANDE</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Scroll-Linked Miniature Driving Car Track */}
          <div aria-hidden="true" className="mt-5 mb-6 md:mt-6 md:mb-8 relative h-11 flex items-end">
            {/* Road Base Line */}
            <div className="absolute bottom-1 left-0 right-0 h-[2px] bg-[#DCEEFF]" />
            <motion.div
              style={{ scaleX: roadLineScale }}
              className="absolute bottom-1 left-0 right-0 h-[2px] origin-left bg-[#075BFF]"
            />

            {/* Miniature Car Gliding Along Track */}
            <motion.div
              style={{ left: roadCarX }}
              className="absolute bottom-1.5 w-20 sm:w-24 h-9 sm:h-10"
            >
              <svg
                viewBox="0 0 120 48"
                fill="none"
                className="w-full h-full overflow-visible"
              >
                <path
                  d="M8 33 L12 22 L28 19 L46 9 L82 9 L98 20 L112 24 L114 33 Z"
                  fill="#FFFFFF"
                  stroke="#063A9B"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M34 19 L48 12 L79 12 L92 19 Z"
                  fill="#DCEEFF"
                  stroke="#075BFF"
                  strokeWidth="1.4"
                />
                <path d="M112 25 L120 25" stroke="#075BFF" strokeWidth="2.5" />
                <g transform="translate(30, 34)">
                  <motion.g style={{ rotate: tireSpinDeg }}>
                    <circle r="8.5" fill="#18212B" stroke="#075BFF" strokeWidth="1.5" />
                    <circle r="4.5" fill="#DCEEFF" />
                    <line x1="-4.5" y1="0" x2="4.5" y2="0" stroke="#063A9B" strokeWidth="1.2" />
                    <line x1="0" y1="-4.5" x2="0" y2="4.5" stroke="#063A9B" strokeWidth="1.2" />
                  </motion.g>
                </g>
                <g transform="translate(90, 34)">
                  <motion.g style={{ rotate: tireSpinDeg }}>
                    <circle r="8.5" fill="#18212B" stroke="#075BFF" strokeWidth="1.5" />
                    <circle r="4.5" fill="#DCEEFF" />
                    <line x1="-4.5" y1="0" x2="4.5" y2="0" stroke="#063A9B" strokeWidth="1.2" />
                    <line x1="0" y1="-4.5" x2="0" y2="4.5" stroke="#063A9B" strokeWidth="1.2" />
                  </motion.g>
                </g>
              </svg>
            </motion.div>
          </div>

          {/* 3 HORIZONTAL STEPS THAT SCROLL SMOOTHLY WITH VERTICAL SCROLLING ON MOBILE & DESKTOP */}
          <div className="overflow-hidden">
            <motion.div
              style={{ x: isDesktop ? desktopTrackX : mobileTrackX }}
              className="flex flex-row gap-5 md:gap-8 w-[264vw] md:w-[114%]"
            >
              {ORDER_STEPS.map((step, index) => (
                <article
                  key={step.number}
                  className="w-[84vw] md:w-1/3 shrink-0 bg-white/90 backdrop-blur-sm border border-[#DCEEFF] p-5 sm:p-6 md:p-8 flex flex-col justify-between shadow-[0_20px_50px_-24px_rgba(6,58,155,0.14)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-tech text-2xl sm:text-3xl font-semibold tracking-[0.06em] text-[#075BFF]">
                        {step.number}
                      </span>
                      <span className="h-[1.5px] flex-1 bg-[#DCEEFF]" aria-hidden="true" />
                    </div>

                    {/* VISIBLE AUTOMOTIVE ANIMATION UNIQUE TO EACH STEP */}
                    <div
                      aria-hidden="true"
                      className="my-4 sm:my-6 h-28 sm:h-32 bg-[#F5F7F9]/90 border border-[#DCEEFF] flex items-center justify-center relative overflow-hidden"
                    >
                      {/* STEP 01 ANIMATION: SPINNING TIRE & ALLOY WHEEL (PNEU) */}
                      {index === 0 && (
                        <div className="relative w-full h-full flex items-center justify-center">
                          <div className="absolute bottom-4 left-6 right-6 h-[1.5px] bg-[#C8D0DA]" />
                          <motion.div
                            style={{ x: tireTravelX }}
                            className="w-24 h-24 flex items-center justify-center"
                          >
                            <svg viewBox="0 0 100 100" className="w-full h-full">
                              <path
                                d="M68 35 A22 22 0 0 1 68 65"
                                fill="none"
                                stroke="#075BFF"
                                strokeWidth="5"
                                strokeLinecap="round"
                              />
                              <motion.g
                                style={{ rotate: tireSpinDeg, originX: '50px', originY: '50px' }}
                              >
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="38"
                                  fill="none"
                                  stroke="#18212B"
                                  strokeWidth="12"
                                />
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="43"
                                  fill="none"
                                  stroke="#075BFF"
                                  strokeWidth="1.5"
                                  strokeDasharray="6 8"
                                />
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="29"
                                  fill="#FFFFFF"
                                  stroke="#C8D0DA"
                                  strokeWidth="2.5"
                                />
                                {[0, 72, 144, 216, 288].map((angle) => (
                                  <g key={angle} transform={`rotate(${angle} 50 50)`}>
                                    <line
                                      x1="50"
                                      y1="50"
                                      x2="50"
                                      y2="23"
                                      stroke="#063A9B"
                                      strokeWidth="3"
                                      strokeLinecap="round"
                                    />
                                    <line
                                      x1="50"
                                      y1="50"
                                      x2="56"
                                      y2="24"
                                      stroke="#65B9F2"
                                      strokeWidth="1.6"
                                      strokeLinecap="round"
                                    />
                                  </g>
                                ))}
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="7"
                                  fill="#075BFF"
                                  stroke="#FFFFFF"
                                  strokeWidth="2"
                                />
                              </motion.g>
                            </svg>
                          </motion.div>
                        </div>
                      )}

                      {/* STEP 02 ANIMATION: LUXURY STEERING WHEEL (VOLANT) */}
                      {index === 1 && (
                        <div className="relative w-full h-full flex items-center justify-center">
                          <svg
                            viewBox="0 0 120 120"
                            className="absolute w-28 h-28 pointer-events-none"
                          >
                            <path
                              d="M22 40 A44 44 0 0 1 98 40"
                              fill="none"
                              stroke="#65B9F2"
                              strokeWidth="1.5"
                              strokeDasharray="4 4"
                            />
                          </svg>

                          <motion.div
                            style={{ rotate: steeringTurnDeg }}
                            className="w-24 h-24 flex items-center justify-center"
                          >
                            <svg viewBox="0 0 100 100" className="w-full h-full">
                              <circle
                                cx="50"
                                cy="50"
                                r="38"
                                fill="none"
                                stroke="#18212B"
                                strokeWidth="8.5"
                              />
                              <circle
                                cx="50"
                                cy="50"
                                r="38"
                                fill="none"
                                stroke="#C8D0DA"
                                strokeWidth="1.2"
                              />
                              <rect
                                x="47.5"
                                y="8"
                                width="5"
                                height="8.5"
                                rx="1"
                                fill="#075BFF"
                              />
                              <path
                                d="M16 48 L36 48 L36 53 L16 53 Z"
                                fill="#063A9B"
                              />
                              <path
                                d="M64 48 L84 48 L84 53 L64 53 Z"
                                fill="#063A9B"
                              />
                              <path
                                d="M46 62 L54 62 L52 86 L48 86 Z"
                                fill="#063A9B"
                              />
                              <circle
                                cx="50"
                                cy="51"
                                r="14"
                                fill="#FFFFFF"
                                stroke="#075BFF"
                                strokeWidth="2.5"
                              />
                              <text
                                x="50"
                                y="54"
                                textAnchor="middle"
                                fill="#063A9B"
                                fontSize="8.5"
                                fontWeight="700"
                                letterSpacing="1"
                              >
                                ASR
                              </text>
                            </svg>
                          </motion.div>
                        </div>
                      )}

                      {/* STEP 03 ANIMATION: MOVING CAR WITH SPINNING TIRES (VOITURE) */}
                      {index === 2 && (
                        <div className="relative w-full h-full flex items-center justify-center">
                          <div className="absolute bottom-5 left-5 right-5 h-[1.5px] bg-[#075BFF]/40" />
                          <motion.div
                            style={{ x: stepCarDriveX }}
                            className="w-44 sm:w-48 h-24 flex items-center justify-center"
                          >
                            <svg viewBox="0 0 180 78" className="w-full h-full overflow-visible">
                              <line
                                x1="-10"
                                y1="38"
                                x2="10"
                                y2="38"
                                stroke="#65B9F2"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                              <line
                                x1="-4"
                                y1="46"
                                x2="14"
                                y2="46"
                                stroke="#075BFF"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                              />
                              <path
                                d="M18 52 L22 35 L42 30 L64 16 L118 16 L142 31 L162 36 L165 52 Z"
                                fill="#FFFFFF"
                                stroke="#063A9B"
                                strokeWidth="2.4"
                                strokeLinejoin="round"
                              />
                              <path
                                d="M49 30 L67 20 L114 20 L133 30 Z"
                                fill="#DCEEFF"
                                stroke="#075BFF"
                                strokeWidth="1.5"
                              />
                              <line
                                x1="90"
                                y1="20"
                                x2="90"
                                y2="30"
                                stroke="#063A9B"
                                strokeWidth="1.5"
                              />
                              <path
                                d="M158 38 L166 38"
                                stroke="#075BFF"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                              />
                              <path
                                d="M19 38 L24 38"
                                stroke="#1675C5"
                                strokeWidth="3"
                                strokeLinecap="round"
                              />
                              <g transform="translate(46, 54)">
                                <motion.g style={{ rotate: tireSpinDeg }}>
                                  <circle
                                    r="13"
                                    fill="#18212B"
                                    stroke="#075BFF"
                                    strokeWidth="2"
                                  />
                                  <circle r="7.5" fill="#FFFFFF" />
                                  <line
                                    x1="-7"
                                    y1="0"
                                    x2="7"
                                    y2="0"
                                    stroke="#063A9B"
                                    strokeWidth="1.8"
                                  />
                                  <line
                                    x1="0"
                                    y1="-7"
                                    x2="0"
                                    y2="7"
                                    stroke="#063A9B"
                                    strokeWidth="1.8"
                                  />
                                  <circle r="2.5" fill="#075BFF" />
                                </motion.g>
                              </g>
                              <g transform="translate(136, 54)">
                                <motion.g style={{ rotate: tireSpinDeg }}>
                                  <circle
                                    r="13"
                                    fill="#18212B"
                                    stroke="#075BFF"
                                    strokeWidth="2"
                                  />
                                  <circle r="7.5" fill="#FFFFFF" />
                                  <line
                                    x1="-7"
                                    y1="0"
                                    x2="7"
                                    y2="0"
                                    stroke="#063A9B"
                                    strokeWidth="1.8"
                                  />
                                  <line
                                    x1="0"
                                    y1="-7"
                                    x2="0"
                                    y2="7"
                                    stroke="#063A9B"
                                    strokeWidth="1.8"
                                  />
                                  <circle r="2.5" fill="#075BFF" />
                                </motion.g>
                              </g>
                            </svg>
                          </motion.div>
                        </div>
                      )}
                    </div>

                    <h3 className="font-heading text-sm sm:text-base font-semibold tracking-[0.08em] text-[#18212B]">
                      {step.title}
                    </h3>

                    <p className="mt-2.5 sm:mt-3 font-sans-body text-xs sm:text-sm leading-[1.7] text-[#18212B]/75">
                      {step.description}
                    </p>
                  </div>
                </article>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
