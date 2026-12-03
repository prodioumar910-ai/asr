import { useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { ASR_CONTACT_CONFIG, ASR_LOCATION_CONFIG } from '../config/asrConfig';

interface LocationMapSectionProps {
  onOpenContact: () => void;
}

function ShowroomMapCanvas() {
  const status = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#F5F7F9] border border-[#E8EDF1] p-8 text-center">
        <MapPin className="w-8 h-8 text-[#1675C5] mb-3" strokeWidth={1.5} aria-hidden="true" />
        <p className="font-heading text-sm font-semibold tracking-[0.08em] text-[#18212B]">
          Carte Google Maps momentanément indisponible
        </p>
        <p className="mt-2 font-sans-body text-xs text-[#18212B]/70 max-w-md">
          Vérifiez la configuration de la clé Google Maps Platform ou votre connexion réseau.
        </p>
      </div>
    );
  }

  return (
    <GoogleMap
      mapId={ASR_LOCATION_CONFIG.mapId}
      defaultCenter={ASR_LOCATION_CONFIG.center}
      defaultZoom={ASR_LOCATION_CONFIG.zoom}
      gestureHandling="cooperative"
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      style={{ width: '100%', height: '100%' }}
    >
      <AdvancedMarker
        ref={markerRef}
        position={ASR_LOCATION_CONFIG.center}
        title={ASR_LOCATION_CONFIG.title}
        onClick={() => setInfoOpen(true)}
      >
        <Pin background="#1675C5" borderColor="#12518A" glyphColor="#FFFFFF" />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={() => setInfoOpen(false)} maxWidth={240}>
          <div className="p-1">
            <p className="font-heading text-xs font-semibold tracking-[0.12em] text-[#18212B]">
              {ASR_LOCATION_CONFIG.title}
            </p>
            <p className="mt-1 font-sans-body text-xs text-[#18212B]/75">
              {ASR_LOCATION_CONFIG.addressPlaceholder}
            </p>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export function LocationMapSection({ onOpenContact }: LocationMapSectionProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${ASR_LOCATION_CONFIG.center.lat},${ASR_LOCATION_CONFIG.center.lng}`;

  return (
    <section
      id="localisation"
      aria-labelledby="location-heading"
      className="bg-white/50 py-20 md:py-28 border-t border-[#E8EDF1]/80"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-10 border-b border-[#E8EDF1]">
          <h2
            id="location-heading"
            className="font-display text-[clamp(1.6rem,2.8vw,2.5rem)] leading-[1.2] tracking-[0.03em] text-[#18212B]"
          >
            NOUS <span className="text-[#65B9F2]">LOCALISER.</span>
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white hover:bg-[#E8EDF1]/50 text-[#18212B] border border-[#E8EDF1] hover:border-[#65B9F2] font-heading text-[11px] font-semibold tracking-[0.12em] transition-colors whitespace-nowrap"
            >
              <span>OUVRIR DANS MAPS</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#1675C5]" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onOpenContact}
              className="inline-flex items-center justify-center px-4 py-2 bg-[#1675C5] hover:bg-[#12518A] text-white font-heading text-[11px] font-semibold tracking-[0.12em] transition-colors whitespace-nowrap cursor-pointer"
            >
              CONTACTER ASR
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Google Map Container (explicit height required) */}
          <div className="lg:col-span-8 h-[380px] md:h-[460px] w-full border border-[#E8EDF1] bg-white overflow-hidden">
            {apiKey ? (
              <APIProvider apiKey={apiKey} libraries={['marker']} language="fr">
                <ShowroomMapCanvas />
              </APIProvider>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-white p-8 text-center">
                <MapPin className="w-8 h-8 text-[#1675C5] mb-3" strokeWidth={1.5} aria-hidden="true" />
                <p className="font-heading text-sm font-semibold tracking-[0.08em] text-[#18212B]">
                  {ASR_LOCATION_CONFIG.title}
                </p>
                <p className="mt-2 font-sans-body text-xs text-[#18212B]/70 max-w-md">
                  Clé Google Maps non détectée (`VITE_GOOGLE_MAPS_API_KEY`).
                </p>
              </div>
            )}
          </div>

          {/* Concise Showroom Info Panel */}
          <div className="lg:col-span-4 bg-white border border-[#E8EDF1] p-8 md:p-10 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <h3 className="font-heading text-xs font-semibold tracking-[0.16em] text-[#1675C5] mb-2">
                  SHOWROOM
                </h3>
                <p className="font-sans-body text-sm text-[#18212B]/85">
                  {ASR_LOCATION_CONFIG.addressPlaceholder}
                </p>
              </div>

              <div className="pt-5 border-t border-[#E8EDF1]">
                <h3 className="font-heading text-xs font-semibold tracking-[0.16em] text-[#1675C5] mb-2">
                  TÉLÉPHONE
                </h3>
                <p className="font-sans-body text-sm text-[#18212B]/85">
                  {ASR_CONTACT_CONFIG.phoneDisplay}
                </p>
              </div>

              <div className="pt-5 border-t border-[#E8EDF1]">
                <h3 className="font-heading text-xs font-semibold tracking-[0.16em] text-[#1675C5] mb-2">
                  E-MAIL
                </h3>
                <p className="font-sans-body text-sm text-[#18212B]/85">
                  {ASR_CONTACT_CONFIG.emailDisplay}
                </p>
              </div>

              <div className="pt-5 border-t border-[#E8EDF1]">
                <h3 className="font-heading text-xs font-semibold tracking-[0.16em] text-[#1675C5] mb-2">
                  HORAIRES
                </h3>
                <p className="font-sans-body text-sm text-[#18212B]/85">
                  {ASR_CONTACT_CONFIG.hoursDisplay}
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E8EDF1]">
              <p className="font-tech text-xs tracking-[0.08em] text-[#12518A]">
                Coordonnées modifiables dans src/config/asrConfig.ts
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
