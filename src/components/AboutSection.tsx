import { motion } from 'motion/react';
import { ArrowRight, Gem, Handshake, Headphones } from 'lucide-react';

const ABOUT_PILLARS = [
  {
    id: 'quality',
    icon: Gem,
    title: 'Qualité Premium',
    subtitle: 'Véhicules d’exception',
  },
  {
    id: 'trust',
    icon: Handshake,
    title: 'Confiance Absolue',
    subtitle: 'Engagement durable',
  },
  {
    id: 'support',
    icon: Headphones,
    title: 'Accompagnement',
    subtitle: 'Service sur mesure',
  },
];

export function AboutSection() {
  const scrollToTarget = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="apropos"
      aria-labelledby="about-heading"
      className="relative bg-gradient-to-br from-white/80 via-[#DCEEFF]/40 to-white/75 backdrop-blur-[3px] py-20 md:py-28 border-t border-[#E8EDF1]/80 overflow-hidden"
    >
      {/* Ambient Electric Blue Atmospheric Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] w-[520px] h-[520px] rounded-full bg-[#65B9F2]/20 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[-8%] w-[420px] h-[420px] rounded-full bg-[#075BFF]/10 blur-[90px]"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* LEFT: EDITORIAL COPY & SINGLE PRIMARY ACTION */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-4 w-full max-w-sm"
            >
              <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#DCEEFF] shadow-[0_6px_20px_-6px_rgba(7,91,255,0.2)] font-heading text-[11px] font-semibold tracking-[0.14em] uppercase text-[#075BFF]">
                À PROPOS D&apos;ASR
              </span>
              <span
                aria-hidden="true"
                className="h-[1px] flex-1 bg-gradient-to-r from-[#075BFF]/60 to-transparent"
              />
            </motion.div>

            <motion.h2
              id="about-heading"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 font-heading font-extrabold text-[clamp(2rem,3.8vw,3.35rem)] leading-[1.08] tracking-[-0.02em] text-[#0F1A2A]"
            >
              Plus Qu&apos;une Auto,
              <span className="block text-[#075BFF]">
                Un Partenaire
              </span>
              <span className="block text-[#075BFF]">
                de Confiance
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 font-sans-body text-sm sm:text-base leading-[1.75] text-[#18212B]/80 max-w-lg"
            >
              ASR – Auto Service La Référence est votre partenaire automobile premium à
              Bamako. Nous nous engageons à vous offrir l&apos;excellence,
              l&apos;innovation et une satisfaction client sans compromis.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8"
            >
              <button
                type="button"
                onClick={() => scrollToTarget('#vehicules')}
                className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#075BFF] to-[#063A9B] hover:from-[#063A9B] hover:to-[#075BFF] text-white font-heading text-xs font-semibold tracking-[0.06em] shadow-[0_14px_32px_-10px_rgba(7,91,255,0.55)] transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075BFF]"
              >
                <span>Découvrir Notre Histoire</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </motion.div>
          </div>

          {/* RIGHT: FLOATING 3D METALLIC ASR SCULPTURAL TEXT + GLASS PEDESTAL */}
          <div className="lg:col-span-6 relative flex flex-col items-center justify-center py-6 md:py-10 min-h-[300px] sm:min-h-[380px]">
            {/* Orbital Architectural Glass Rings */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="w-[290px] sm:w-[400px] h-[290px] sm:h-[400px] rounded-full border-2 border-[#65B9F2]/45 shadow-[0_0_60px_rgba(101,185,242,0.28)] rotate-[-14deg] scale-y-[0.52]" />
              <div className="absolute w-[330px] sm:w-[460px] h-[330px] sm:h-[460px] rounded-full border border-[#075BFF]/25 rotate-[10deg] scale-y-[0.42]" />
            </div>

            {/* Levitating Floating ASR Text & Signature */}
            <motion.div
              animate={{ y: [0, -14, 0] }}
              transition={{
                duration: 4.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="relative z-10 flex flex-col items-center select-none"
            >
              <div className="relative flex items-baseline font-display font-black tracking-[-0.04em] text-[5.25rem] sm:text-[7.25rem] md:text-[8.25rem] leading-none">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 blur-2xl bg-gradient-to-r from-[#075BFF]/30 via-[#65B9F2]/35 to-white/40 scale-110"
                />

                <span className="relative bg-gradient-to-b from-[#3BA3FF] via-[#075BFF] to-[#063A9B] bg-clip-text text-transparent drop-shadow-[0_14px_24px_rgba(6,58,155,0.35)]">
                  AS
                </span>
                <span className="relative bg-gradient-to-b from-[#FFFFFF] via-[#DCEEFF] to-[#8DA6C4] bg-clip-text text-transparent drop-shadow-[0_14px_24px_rgba(6,58,155,0.28)]">
                  R
                </span>
              </div>

              <div className="mt-3 px-6 sm:px-8 py-2 bg-gradient-to-r from-[#063A9B] via-[#075BFF] to-[#063A9B] border border-[#65B9F2]/60 shadow-[0_16px_38px_-10px_rgba(7,91,255,0.55)]">
                <p className="font-heading text-[11px] sm:text-xs font-bold tracking-[0.24em] text-white uppercase whitespace-nowrap">
                  AUTO SERVICE LA RÉFÉRENCE
                </p>
              </div>
            </motion.div>

            {/* Illuminated Circular Glass Plinth Reflection Below Floating Text */}
            <motion.div
              aria-hidden="true"
              animate={{ scale: [1, 0.92, 1], opacity: [0.85, 0.55, 0.85] }}
              transition={{
                duration: 4.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="mt-8 w-[280px] sm:w-[390px] h-14 rounded-[100%] bg-gradient-to-b from-[#DCEEFF]/90 to-[#65B9F2]/35 border border-white shadow-[0_12px_40px_rgba(7,91,255,0.28)] backdrop-blur-md flex items-center justify-center"
            >
              <div className="w-[72%] h-6 rounded-[100%] border border-[#075BFF]/40 bg-white/55" />
            </motion.div>
          </div>
        </div>

        {/* BOTTOM 3 TRANSLUCENT GLASS CARDS — HORIZONTAL ON BOTH MOBILE AND DESKTOP */}
        <div className="mt-10 md:mt-16 grid grid-cols-3 gap-2 sm:gap-4 md:gap-7">
          {ABOUT_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex flex-col md:flex-row items-center text-center md:text-left gap-2 sm:gap-3 md:gap-4 px-1.5 py-3 sm:px-4 sm:py-4 md:px-6 md:py-5 rounded-xl md:rounded-2xl bg-white/75 backdrop-blur-md border border-white shadow-[0_20px_45px_-20px_rgba(6,58,155,0.22)] ring-1 ring-[#DCEEFF] overflow-hidden"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-white to-[#DCEEFF] border border-white shadow-[0_8px_20px_-6px_rgba(7,91,255,0.25)] flex items-center justify-center shrink-0">
                  <Icon
                    className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-[#075BFF]"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </div>

                <div
                  className="hidden md:block h-10 w-[1px] bg-[#C8D0DA]/70 shrink-0"
                  aria-hidden="true"
                />

                <div className="min-w-0 w-full">
                  <h3 className="font-heading text-[9.5px] sm:text-xs md:text-base font-bold leading-tight text-[#0F1A2A]">
                    {pillar.title}
                  </h3>
                  <p className="mt-0.5 font-sans-body text-[9px] sm:text-xs md:text-sm leading-tight text-[#18212B]/70">
                    {pillar.subtitle}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
