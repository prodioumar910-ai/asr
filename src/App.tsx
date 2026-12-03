import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ASR_DEMO_VEHICLES, ASR_EDITORIAL_IMAGES } from './config/asrConfig';
import { Navbar } from './components/Navbar';
import { HeroVideoSection } from './components/HeroVideoSection';
import { AboutSection } from './components/AboutSection';
import { VehicleCollectionSection } from './components/VehicleCollectionSection';
import { OrderProcessSection } from './components/OrderProcessSection';
import { LocationMapSection } from './components/LocationMapSection';
import { SectionTransition } from './components/SectionTransition';
import { Footer } from './components/Footer';
import { VehicleDiscoveryView } from './components/VehicleDiscoveryView';
import { ContactModal } from './components/ContactModal';

export default function App() {
  const [discoveryOpen, setDiscoveryOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    ASR_DEMO_VEHICLES[0].id
  );

  const [contactOpen, setContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState('');
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const handleInspectVehicle = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    setDiscoveryOpen(true);
  };

  const handleScrollToCollection = () => {
    const el = document.querySelector('#vehicules');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenContact = (subject = '') => {
    setDiscoveryOpen(false);
    setContactSubject(subject);
    setContactOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#18212B]">
        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <Navbar onOpenContact={() => handleOpenContact('')} />

        <main>
          {/* SECTION 01 — HERO VIDÉO */}
          <HeroVideoSection
            onExploreVehicles={handleScrollToCollection}
            onOpenContact={() => handleOpenContact('')}
          />

          {/* ARRIÈRE-PLAN ARCHITECTURAL EN VERRE ASR POUR LES SECTIONS 2 À 5 */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="sticky top-0 h-[100dvh] w-full overflow-hidden pointer-events-none select-none z-0"
            >
              <img
                src={ASR_EDITORIAL_IMAGES.glassBackground}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-white/45" />
            </div>

            <div className="relative z-10 -mt-[100dvh]">
              <SectionTransition fromLabel="01 · ACCUEIL" toLabel="02 · À PROPOS" />

              {/* SECTION 02 — À PROPOS D'ASR */}
              <AboutSection />

              <SectionTransition fromLabel="02 · À PROPOS" toLabel="03 · COLLECTION 3D" />

              {/* SECTION 03 — COLLECTION 3D INTERACTIVE */}
              <VehicleCollectionSection
                onInspectVehicle={handleInspectVehicle}
                onContactVehicle={(label) => handleOpenContact(label)}
              />

              <SectionTransition fromLabel="03 · COLLECTION 3D" toLabel="04 · COMMANDER" />

              {/* SECTION 04 — COMMENT COMMANDER */}
              <OrderProcessSection onOpenContact={(subject) => handleOpenContact(subject)} />

              <SectionTransition fromLabel="04 · COMMANDER" toLabel="05 · LOCALISATION" />

              {/* SECTION 05 — LOCALISATION GOOGLE MAPS */}
              <LocationMapSection onOpenContact={() => handleOpenContact('')} />

              <Footer />
            </div>
          </div>
        </main>

        {/* Dedicated Vehicle Discovery & Editable Fiche View */}
        <VehicleDiscoveryView
          isOpen={discoveryOpen}
          initialVehicleId={selectedVehicleId}
          onClose={() => setDiscoveryOpen(false)}
          onInquireVehicle={(label) => handleOpenContact(label)}
        />

        {/* Contact & Vehicle Inquiry Modal */}
        <ContactModal
          isOpen={contactOpen}
          initialSubject={contactSubject}
          onClose={() => setContactOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
