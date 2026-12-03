import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { ASR_VIDEO_CONFIG } from '../config/asrConfig';
import { ResilientImage } from './ResilientImage';

interface HeroVideoSectionProps {
  onExploreVehicles: () => void;
  onOpenContact: () => void;
}

export function HeroVideoSection({
  onExploreVehicles,
  onOpenContact,
}: HeroVideoSectionProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const videoSources = useMemo(
    () =>
      [ASR_VIDEO_CONFIG.src, ASR_VIDEO_CONFIG.fallbackSrc].filter((item): item is string =>
        Boolean(item)
      ),
    []
  );

  const [sourceIndex, setSourceIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const [allVideosFailed, setAllVideosFailed] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const targetTimeRef = useRef(0);
  const currentTimeRef = useRef(0);
  const durationRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const lastSeekTimestampRef = useRef(0);

  const activeVideoSrc = videoSources[sourceIndex] || '';

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  // Scroll listener mapping scroll position across the sticky container to [0, 1]
  useEffect(() => {
    const updateScrollProgress = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const stickyHeight = stickyRef.current?.offsetHeight || window.innerHeight;
      const maxScroll = Math.max(container.offsetHeight - stickyHeight, 1);
      const raw = -rect.top / maxScroll;
      const clamped = Math.max(0, Math.min(1, raw));

      scrollProgressRef.current = clamped;
      setScrollProgress(clamped);

      if (durationRef.current > 0) {
        targetTimeRef.current = clamped * durationRef.current;
      }
    };

    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
    };
  }, []);

  // Video metadata, mobile decoder unlock & smooth requestAnimationFrame interpolation loop
  useEffect(() => {
    const video = videoRef.current;
    if (!video || allVideosFailed || !activeVideoSrc) {
      return;
    }

    setVideoReady(false);
    durationRef.current = 0;

    // Ensure mobile browsers treat video as inline & muted before priming decoder
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');

    let unlocked = false;
    let priming = false;

    const removeGestureListeners = () => {
      window.removeEventListener('touchstart', onUserGesture);
      window.removeEventListener('touchend', onUserGesture);
      window.removeEventListener('pointerup', onUserGesture);
      window.removeEventListener('click', onUserGesture);
    };

    const unlockMobileDecoder = () => {
      if (unlocked || priming) return;
      priming = true;
      try {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              video.pause();
              unlocked = true;
              priming = false;
              removeGestureListeners();
              if (Number.isFinite(video.duration) && video.duration > 0) {
                durationRef.current = video.duration;
                if (video.readyState >= 2) {
                  setVideoReady(true);
                }
              }
            })
            .catch(() => {
              priming = false;
            });
        } else {
          priming = false;
        }
      } catch {
        priming = false;
      }
    };

    const onUserGesture = () => {
      unlockMobileDecoder();
    };

    // Keep video strictly paused; prime once and retry on real user gesture if mobile blocks mount play()
    video.pause();
    if (video.readyState === 0) {
      video.load();
    }
    unlockMobileDecoder();

    window.addEventListener('touchstart', onUserGesture, { passive: true });
    window.addEventListener('touchend', onUserGesture, { passive: true });
    window.addEventListener('pointerup', onUserGesture, { passive: true });
    window.addEventListener('click', onUserGesture, { passive: true });

    const syncMetadataAndFirstFrame = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        durationRef.current = video.duration;
        const initialTarget = prefersReducedMotion
          ? 0.05
          : scrollProgressRef.current * video.duration;
        targetTimeRef.current = initialTarget;
        currentTimeRef.current = initialTarget;

        try {
          video.currentTime = Math.max(
            0.04,
            Math.min(initialTarget, Math.max(0.04, video.duration - 0.04))
          );
        } catch {
          // Ignore seek if decoder is still initializing
        }
        if (video.readyState >= 2) {
          setVideoReady(true);
        }
      }
    };

    const handleFrameDecoded = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        durationRef.current = video.duration;
        if (video.readyState >= 2) {
          setVideoReady(true);
        }
      }
    };

    if (video.readyState >= 1) {
      syncMetadataAndFirstFrame();
    }

    video.addEventListener('loadedmetadata', syncMetadataAndFirstFrame);
    video.addEventListener('loadeddata', handleFrameDecoded);
    video.addEventListener('canplay', handleFrameDecoded);
    video.addEventListener('seeked', handleFrameDecoded);
    video.addEventListener('durationchange', syncMetadataAndFirstFrame);

    let rafId = 0;
    let lastFrameTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      const duration = durationRef.current;
      if (duration > 0 && !prefersReducedMotion) {
        const target = scrollProgressRef.current * duration;
        targetTimeRef.current = target;

        // Smooth exponential damping in both scroll directions
        currentTimeRef.current +=
          (targetTimeRef.current - currentTimeRef.current) * (1 - Math.exp(-dt * 10));

        const safeTarget = Math.max(
          0,
          Math.min(currentTimeRef.current, Math.max(0, duration - 0.02))
        );

        const diff = Math.abs(video.currentTime - safeTarget);
        const seekStalled = now - lastSeekTimestampRef.current > 900;

        // Only issue a seek when the decoder is idle (or recovered from a stall)
        if (diff > 0.02 && (!video.seeking || seekStalled)) {
          try {
            video.currentTime = safeTarget;
            lastSeekTimestampRef.current = now;
          } catch {
            // Browser temporarily unavailable for seek
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      removeGestureListeners();
      video.removeEventListener('loadedmetadata', syncMetadataAndFirstFrame);
      video.removeEventListener('loadeddata', handleFrameDecoded);
      video.removeEventListener('canplay', handleFrameDecoded);
      video.removeEventListener('seeked', handleFrameDecoded);
      video.removeEventListener('durationchange', syncMetadataAndFirstFrame);
    };
  }, [activeVideoSrc, prefersReducedMotion, allVideosFailed]);

  const handleVideoError = () => {
    if (sourceIndex + 1 < videoSources.length) {
      setSourceIndex((prev) => prev + 1);
    } else {
      setAllVideosFailed(true);
    }
  };

  // Reveal the two large modern CTA buttons with a crisp cinematic animation at the end of the sequence
  const showEndCtas = prefersReducedMotion || scrollProgress >= 0.65;

  return (
    <section
      id="accueil"
      ref={containerRef}
      aria-label="Expérience cinématique ASR"
      className="relative h-[195vh] md:h-[310vh] w-full bg-white"
    >
      <div
        ref={stickyRef}
        className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#F5F7F9]"
      >
        {/* Poster background visible only until video frame decodes or if video fails */}
        {(!videoReady || allVideosFailed) && (
          <ResilientImage
            src={ASR_VIDEO_CONFIG.fallbackPoster}
            alt={ASR_VIDEO_CONFIG.fallbackAlt}
            loading="eager"
            fallbackLabel="ASR"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}

        {/* Full-screen scroll-controlled MP4 video */}
        {!allVideosFailed && activeVideoSrc && (
          <video
            key={activeVideoSrc}
            ref={videoRef}
            src={activeVideoSrc}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            aria-hidden="true"
            onError={handleVideoError}
            className={`absolute inset-0 w-full h-full object-cover object-center pointer-events-none transition-opacity duration-300 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Subtle bottom atmospheric scrim appearing only with the finale CTAs */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ opacity: showEndCtas ? 1 : 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#061836]/60 via-[#061836]/20 to-transparent"
        />

        {/* Large modern CTAs revealed via targeted micro-animation at the finale of the video scroll */}
        <div className="relative z-10 h-full max-w-[1440px] mx-auto px-6 md:px-10 pb-10 sm:pb-14 md:pb-16 flex items-end justify-center pointer-events-none">
          <motion.div
            initial={false}
            animate={
              showEndCtas
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 32, scale: 0.94 }
            }
            transition={{ type: 'spring', stiffness: 210, damping: 24 }}
            aria-hidden={!showEndCtas}
            className={`w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-5 ${
              showEndCtas ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <motion.button
              type="button"
              tabIndex={showEndCtas ? 0 : -1}
              onClick={onExploreVehicles}
              initial={false}
              animate={
                showEndCtas
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 20, scale: 0.96 }
              }
              transition={{
                duration: 0.45,
                delay: showEndCtas ? 0.04 : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group relative overflow-hidden inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-4 sm:py-5 bg-gradient-to-r from-[#075BFF] to-[#063A9B] text-white font-heading text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_18px_40px_-10px_rgba(7,91,255,0.65)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075BFF]"
            >
              <span>DÉCOUVRIR NOS VÉHICULES</span>
              <ArrowUpRight
                className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </motion.button>

            <motion.button
              type="button"
              tabIndex={showEndCtas ? 0 : -1}
              onClick={onOpenContact}
              initial={false}
              animate={
                showEndCtas
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 20, scale: 0.96 }
              }
              transition={{
                duration: 0.45,
                delay: showEndCtas ? 0.14 : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center justify-center px-8 sm:px-10 py-4 sm:py-5 bg-white/92 backdrop-blur-md hover:bg-white text-[#063A9B] border border-white hover:border-[#075BFF] font-heading text-xs sm:text-[13px] font-bold tracking-[0.16em] uppercase transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_18px_40px_-12px_rgba(6,24,54,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075BFF]"
            >
              CONTACTER ASR
            </motion.button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
