import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ExternalLink,
  Film,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX
} from 'lucide-react';
import { BJP_REGIONAL_VIDEOS, BvaVideoRecord } from '../../data/dossier/bvaVideos';
import { Lang, t } from '../../data/dossier/types';
import { SectionHeader } from '../common/SectionHeader';
import { AmbientMotionBackdrop } from '../AmbientMotionBackdrop';
import {
  getYouTubeFallbackThumbnail,
  selectVideoTransition,
  shouldAllowMutedAutoplay
} from '../../utils/videoGalleryRules';

interface BvaVideoGalleryProps {
  currentLang: Lang;
  variant?: 'homepage' | 'media-page';
  onOpenMediaPage?: () => void;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (vol: number) => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById: (options: { videoId: string; startSeconds?: number } | string) => void;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (ev: { target: YTPlayerInstance }) => void;
        onStateChange?: (ev: { data: number; target: YTPlayerInstance }) => void;
        onError?: (ev: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeAPI(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window object'));
  }
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    const timeoutId = window.setTimeout(() => {
      reject(new Error('YouTube IFrame API load timeout'));
    }, 10000);

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeoutId);
      prevReady?.();
      if (window.YT && window.YT.Player) {
        resolve(window.YT);
      } else {
        reject(new Error('YT namespace missing after ready callback'));
      }
    };

    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => {
        window.clearTimeout(timeoutId);
        reject(new Error('Failed to load YouTube IFrame API script'));
      };
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const BvaVideoGallery: React.FC<BvaVideoGalleryProps> = ({
  currentLang,
  variant = 'homepage'
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const playerHostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const activeVideoRef = useRef<BvaVideoRecord>(BJP_REGIONAL_VIDEOS[0]);

  const [selectionState, setSelectionState] = useState({
    activeVideoId: BJP_REGIONAL_VIDEOS[0].id,
    isMuted: true,
    userManuallyPaused: false,
    embedError: false
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [isInViewport, setIsInViewport] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [hasActivatedPlayer, setHasActivatedPlayer] = useState(false);
  const [playerBootKey, setPlayerBootKey] = useState(0);

  const activeVideo =
    BJP_REGIONAL_VIDEOS.find((v) => v.id === selectionState.activeVideoId) ||
    BJP_REGIONAL_VIDEOS[0];
  activeVideoRef.current = activeVideo;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const saveData =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

  const autoplayEligible =
    !activeVideo.isReservedSlot &&
    Boolean(activeVideo.youtubeId) &&
    shouldAllowMutedAutoplay({
      isInViewport,
      isTabVisible,
      prefersReducedMotion,
      saveData,
      userManuallyPaused: selectionState.userManuallyPaused
    });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInViewport(true);
      setHasActivatedPlayer(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.25);
        setIsInViewport(visible);
        if (entry?.isIntersecting) {
          setHasActivatedPlayer(true);
        }
      },
      { threshold: [0, 0.25, 0.5] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (!hasActivatedPlayer || !playerHostRef.current) return;
    if (activeVideoRef.current.isReservedSlot || !activeVideoRef.current.youtubeId) return;
    let cancelled = false;

    const bootPlayer = async () => {
      try {
        const YT = await loadYouTubeIframeAPI();
        if (cancelled || !playerHostRef.current) return;

        const mountDiv = document.createElement('div');
        mountDiv.className = 'w-full h-full';
        playerHostRef.current.innerHTML = '';
        playerHostRef.current.appendChild(mountDiv);

        const initialVideoId = activeVideoRef.current.youtubeId;
        const player = new YT.Player(mountDiv, {
          videoId: initialVideoId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 0,
            mute: 1,
            loop: 1,
            playlist: initialVideoId,
            controls: 1,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin
          },
          events: {
            onReady: (ev) => {
              if (cancelled) return;
              const p = ev.target;
              playerRef.current = p;
              p.mute();
              setPlayerReady(true);
              setSelectionState((prev) => ({ ...prev, isMuted: true, embedError: false }));

              const iframe = playerHostRef.current?.querySelector('iframe');
              if (iframe) {
                iframe.setAttribute('title', activeVideoRef.current.officialTitle);
                iframe.setAttribute(
                  'allow',
                  'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
                );
                iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
                iframe.style.width = '100%';
                iframe.style.height = '100%';
                iframe.style.border = '0';
              }
            },
            onStateChange: (ev) => {
              if (cancelled) return;
              const state = ev.data;
              if (state === YT.PlayerState.ENDED) {
                try {
                  ev.target.seekTo(0, true);
                  ev.target.playVideo();
                } catch {
                  // ignore
                }
                return;
              }
              if (state === YT.PlayerState.PLAYING) {
                setIsPlaying(true);
                try {
                  const realMuted = ev.target.isMuted();
                  setSelectionState((prev) =>
                    prev.isMuted === realMuted ? prev : { ...prev, isMuted: realMuted }
                  );
                } catch {
                  // ignore
                }
              } else if (state === YT.PlayerState.PAUSED || state === YT.PlayerState.CUED) {
                setIsPlaying(false);
              }
            },
            onError: () => {
              if (cancelled) return;
              try {
                playerRef.current?.destroy();
              } catch {
                // ignore
              }
              playerRef.current = null;
              if (playerHostRef.current) playerHostRef.current.innerHTML = '';
              setPlayerReady(false);
              setIsPlaying(false);
              setSelectionState((prev) => ({ ...prev, embedError: true }));
            }
          }
        });
        playerRef.current = player;
      } catch {
        if (!cancelled) {
          if (playerHostRef.current) playerHostRef.current.innerHTML = '';
          setPlayerReady(false);
          setSelectionState((prev) => ({ ...prev, embedError: true }));
        }
      }
    };

    bootPlayer();

    return () => {
      cancelled = true;
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
      if (playerHostRef.current) playerHostRef.current.innerHTML = '';
      setPlayerReady(false);
    };
  }, [hasActivatedPlayer, playerBootKey]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !playerReady || selectionState.embedError || activeVideo.isReservedSlot) return;

    try {
      if (autoplayEligible) {
        if (selectionState.isMuted) player.mute();
        player.playVideo();
      } else {
        player.pauseVideo();
      }
    } catch {
      // ignore
    }
  }, [autoplayEligible, playerReady, selectionState.embedError, activeVideo.isReservedSlot]);

  const handleSelectVideo = (video: BvaVideoRecord) => {
    const wasInError = selectionState.embedError;
    const nextState = selectVideoTransition(selectionState, video.id);
    activeVideoRef.current = video;
    setSelectionState(nextState);

    if (video.isReservedSlot || !video.youtubeId) {
      try {
        playerRef.current?.pauseVideo();
      } catch {
        // ignore
      }
      setIsPlaying(false);
      return;
    }

    const player = playerRef.current;
    if (!wasInError && player && playerReady) {
      try {
        player.mute();
        player.loadVideoById({ videoId: video.youtubeId, startSeconds: 0 });
        const iframe = playerHostRef.current?.querySelector('iframe');
        if (iframe) iframe.setAttribute('title', video.officialTitle);
      } catch {
        if (playerHostRef.current) playerHostRef.current.innerHTML = '';
        setPlayerReady(false);
        setSelectionState((prev) => ({ ...prev, embedError: true }));
      }
    } else {
      setHasActivatedPlayer(true);
      setPlayerBootKey((k) => k + 1);
    }
  };

  const handleToggleMute = () => {
    const player = playerRef.current;
    if (!player || !playerReady) return;
    try {
      const currentlyMuted = player.isMuted();
      if (currentlyMuted) {
        player.unMute();
        player.setVolume(100);
        if (!isPlaying) player.playVideo();
      } else {
        player.mute();
      }
      window.setTimeout(() => {
        try {
          const verifiedMuted = playerRef.current?.isMuted() ?? true;
          setSelectionState((prev) => ({
            ...prev,
            isMuted: verifiedMuted,
            userManuallyPaused: false
          }));
        } catch {
          // ignore
        }
      }, 60);
    } catch {
      // ignore
    }
  };

  const handleTogglePlayPause = () => {
    if (activeVideo.isReservedSlot) return;
    const player = playerRef.current;
    if (!player || !playerReady) {
      setHasActivatedPlayer(true);
      return;
    }
    try {
      if (isPlaying) {
        player.pauseVideo();
        setSelectionState((prev) => ({ ...prev, userManuallyPaused: true }));
      } else {
        player.playVideo();
        setSelectionState((prev) => ({ ...prev, userManuallyPaused: false }));
      }
    } catch {
      // ignore
    }
  };

  const handleRetryEmbed = () => {
    setSelectionState((prev) => ({ ...prev, embedError: false, isMuted: true }));
    setHasActivatedPlayer(true);
    setPlayerBootKey((k) => k + 1);
  };

  const sectionEyebrow =
    currentLang === 'mr'
      ? 'भाजप वसई–विरार–पालघर · प्रादेशिक चित्रफीत संग्रह'
      : currentLang === 'hi'
      ? 'भाजपा वसई–विरार–पालघर · क्षेत्रीय वीडियो संग्रह'
      : 'BJP VASAI VIRAR PALGHAR · REGIONAL VIDEO GALLERY';

  const sectionHeading =
    currentLang === 'mr'
      ? 'प्रादेशिक व्हिडिओ संदर्भ व माध्यम संग्रह'
      : currentLang === 'hi'
      ? 'क्षेत्रीय वीडियो संदर्भ एवं मीडिया संग्रह'
      : 'Regional Video Showcase & Reference Links';

  const sectionSubtitle =
    currentLang === 'mr'
      ? 'पालघर लोकसभा प्रतिनिधित्व, वसई जनसंपर्क कार्यालय उद्घाटन, जानेवारी २०२६ महापालिका निकाल आणि रेल्वे पायाभूत प्रकल्पांवरील संशोधन व्हिडिओ संदर्भ (तसेच २ राखीव प्रादेशिक स्लॉट).'
      : currentLang === 'hi'
      ? 'पालघर सांसद परिचय, वसई जनसंपर्क कार्यालय उद्घाटन, जनवरी 2026 नगर निगम परिणाम एवं क्षेत्रीय रेल परियोजनाओं के शोध वीडियो लिंक (साथ में 2 आरक्षित स्लॉट)।'
      : 'Four regional YouTube research links covering Palghar MP representation, Vasai office inauguration, Jan 2026 municipal coverage, and regional railway projects, plus two reserved slots for approved local recordings.';

  const muteLabel = selectionState.isMuted
    ? currentLang === 'mr'
      ? 'आवाज सुरू करा (UNMUTE)'
      : 'UNMUTE'
    : currentLang === 'mr'
    ? 'आवाज बंद करा (MUTE)'
    : 'MUTE';

  return (
    <section
      ref={sectionRef}
      id={variant === 'homepage' ? 'home-videos' : 'bjp-video-gallery'}
      data-testid="bjp-video-gallery"
      className="bva-section scroll-mt-24 bg-[#FAF9F5]/55 text-[#111827]"
    >
      <AmbientMotionBackdrop variant="warm" />

      <div className="bva-container relative z-10 space-y-6">
        <SectionHeader
          eyebrow={sectionEyebrow}
          title={sectionHeading}
          summary={sectionSubtitle}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
          {/* LEFT: Featured Video Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="lg:col-span-8 h-full flex flex-col rounded-3xl overflow-hidden bg-white border border-[#E5E7EB] shadow-[0_14px_36px_rgba(17,24,39,0.06)]"
          >
            <div className="relative w-full aspect-video bg-[#111827] overflow-hidden">
              {activeVideo.isReservedSlot ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-gradient-to-br from-[#FFF7ED] via-[#FAF9F5] to-[#ECFDF5] text-[#111827]">
                  <Film className="w-10 h-10 text-[#FF6B00] mb-3" />
                  <p className="text-xs font-mono font-bold uppercase tracking-widest text-[#B44300]">
                    RESERVED REGIONAL SLOT 0{activeVideo.order}
                  </p>
                  <h3 className="mt-2 text-lg sm:text-xl font-black font-marathi max-w-md">
                    {t(activeVideo.localizedSubtitle, currentLang)}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#475569] max-w-md font-marathi">
                    {t(activeVideo.summary, currentLang)}
                  </p>
                </div>
              ) : (
                <>
                  <div
                    key="yt-player-stage"
                    data-testid="featured-youtube-player"
                    data-active-youtube-id={activeVideo.youtubeId}
                    data-is-muted={selectionState.isMuted ? 'true' : 'false'}
                    data-is-playing={isPlaying ? 'true' : 'false'}
                    data-embed-error={selectionState.embedError ? 'true' : 'false'}
                    className={
                      selectionState.embedError ? 'hidden' : 'absolute inset-0 w-full h-full'
                    }
                  >
                    <div ref={playerHostRef} className="w-full h-full" />

                    {!playerReady && (
                      <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#111827]">
                        <img
                          src={activeVideo.thumbnailUrl}
                          onError={(e) => {
                            e.currentTarget.src = getYouTubeFallbackThumbnail(activeVideo.youtubeId);
                          }}
                          alt={activeVideo.officialTitle}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-80"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                        <button
                          type="button"
                          onClick={() => setHasActivatedPlayer(true)}
                          className="relative z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#FF6B00] text-white ring-2 ring-white flex items-center justify-center shadow-2xl hover:scale-105 transition-transform cursor-pointer"
                          aria-label={`Play ${activeVideo.officialTitle}`}
                        >
                          <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-0.5" />
                        </button>
                      </div>
                    )}

                    <div className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5 z-20 flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="video-mute-toggle"
                        onClick={handleToggleMute}
                        disabled={!playerReady}
                        aria-pressed={!selectionState.isMuted}
                        aria-label={muteLabel}
                        className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs font-extrabold tracking-wider shadow-lg transition-all cursor-pointer ${
                          selectionState.isMuted
                            ? 'bg-[#FF6B00] hover:bg-[#B44300] text-white'
                            : 'bg-white hover:bg-[#FAF9F5] text-[#111827] border border-[#E5E7EB]'
                        } disabled:opacity-60`}
                      >
                        {selectionState.isMuted ? (
                          <VolumeX className="w-4 h-4 shrink-0" />
                        ) : (
                          <Volume2 className="w-4 h-4 shrink-0 text-[#FF6B00]" />
                        )}
                        <span className="whitespace-nowrap">{muteLabel}</span>
                      </button>
                    </div>
                  </div>

                  {selectionState.embedError && (
                    <div
                      key="yt-embed-fallback"
                      data-testid="video-embed-fallback"
                      className="absolute inset-0 z-30 flex flex-col items-center justify-center text-center p-4 sm:p-6 bg-[#111827]"
                    >
                      <AlertCircle className="w-8 h-8 text-[#FF6B00] mb-2" />
                      <h3 className="text-sm sm:text-lg font-black text-white font-marathi max-w-md">
                        {activeVideo.officialTitle}
                      </h3>
                      <div className="flex flex-wrap items-center justify-center gap-2.5 mt-3">
                        <button
                          type="button"
                          onClick={handleRetryEmbed}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Retry Player</span>
                        </button>
                        <a
                          href={activeVideo.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs font-extrabold"
                        >
                          <span>Watch on YouTube</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Metadata & Controls */}
            <div className="p-5 sm:p-6 bg-white border-t border-[#E5E7EB] flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-[#64748B]">
                  <span className="font-extrabold text-[#B44300]">
                    0{activeVideo.order} / 0{BJP_REGIONAL_VIDEOS.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t(activeVideo.categoryLabel, currentLang)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeVideo.publisherName}</span>
                </div>

                <h3
                  data-testid="featured-video-title"
                  className="text-lg sm:text-xl font-black text-[#111827] font-marathi leading-snug"
                >
                  {activeVideo.officialTitle}
                </h3>

                <p className="bva-body-text font-marathi">
                  {t(activeVideo.summary, currentLang)}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                {!activeVideo.isReservedSlot ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        data-testid="video-play-toggle"
                        onClick={handleTogglePlayPause}
                        className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs font-extrabold cursor-pointer transition-colors"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>{currentLang === 'mr' ? 'थांबवा' : 'Pause'}</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>{currentLang === 'mr' ? 'चालवा' : 'Play Video'}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleToggleMute}
                        disabled={!playerReady}
                        className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-xl bg-[#FAF9F5] hover:bg-white border border-[#E5E7EB] text-[#111827] text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        {selectionState.isMuted ? (
                          <VolumeX className="w-3.5 h-3.5 text-[#FF6B00]" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 text-[#FF6B00]" />
                        )}
                        <span>{selectionState.isMuted ? 'UNMUTE' : 'MUTE'}</span>
                      </button>
                    </div>

                    <a
                      href={activeVideo.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B44300] hover:underline"
                    >
                      <span>{currentLang === 'mr' ? 'YouTube वर पहा' : 'Open on YouTube'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </>
                ) : (
                  <span className="text-xs font-mono text-[#64748B]">
                    Editable slot awaiting approved regional BJP Vasai–Virar–Palghar video URL.
                  </span>
                )}
              </div>
            </div>
          </motion.div>

          {/* RIGHT: 6-Slot Playlist Panel */}
          <div className="lg:col-span-4 h-full flex flex-col min-w-0 rounded-3xl bg-white border border-[#E5E7EB] p-4 sm:p-5 shadow-[0_14px_36px_rgba(17,24,39,0.05)]">
            <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-[#E5E7EB]">
              <p className="text-xs font-mono font-extrabold uppercase tracking-wider text-[#B44300]">
                {currentLang === 'mr'
                  ? `व्हिडिओ यादी (${BJP_REGIONAL_VIDEOS.length} स्लॉट)`
                  : `Playlist · ${BJP_REGIONAL_VIDEOS.length} Slots`}
              </p>
              <span className="text-[11px] font-mono text-[#64748B]">
                {currentLang === 'mr' ? 'निवडून पहा' : 'Select'}
              </span>
            </div>

            <div
              role="listbox"
              aria-label="Regional Video Selection"
              className="flex lg:flex-col flex-1 justify-between gap-2.5 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto pb-2 lg:pb-0 snap-x snap-mandatory lg:snap-none"
            >
              {BJP_REGIONAL_VIDEOS.map((video) => {
                const isSelected = video.id === activeVideo.id;
                return (
                  <button
                    key={video.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-testid={`video-card-${video.order}`}
                    onClick={() => handleSelectVideo(video)}
                    className={`group text-left shrink-0 w-[265px] sm:w-[290px] lg:w-full snap-start rounded-2xl p-2.5 flex flex-col sm:flex-row lg:flex-row gap-3 items-stretch transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFF7ED] border-2 border-[#FF6B00] shadow-sm'
                        : 'bg-[#FAF9F5] hover:bg-white border border-[#E5E7EB] hover:border-[#FF6B00]/45'
                    }`}
                  >
                    <div className="relative w-full sm:w-[112px] lg:w-[116px] aspect-video rounded-xl overflow-hidden bg-[#111827] shrink-0 flex items-center justify-center">
                      {video.isReservedSlot ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#FAF9F5] border border-dashed border-[#FF6B00]/40 text-[#B44300]">
                          <Film className="w-5 h-5" />
                          <span className="text-[9px] font-mono font-bold mt-0.5">RESERVED</span>
                        </div>
                      ) : (
                        <>
                          <img
                            src={video.thumbnailUrl}
                            onError={(e) => {
                              e.currentTarget.src = getYouTubeFallbackThumbnail(video.youtubeId);
                            }}
                            alt={video.officialTitle}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                        </>
                      )}
                      {isSelected && (
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#FF6B00] text-white text-[9px] font-mono font-black uppercase">
                          {currentLang === 'mr' ? 'सुरू' : 'ACTIVE'}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5 gap-1">
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-mono font-bold uppercase tracking-wider truncate text-[#0E6B45]">
                          0{video.order} · {t(video.categoryLabel, currentLang)}
                        </p>
                        <h4 className="text-xs sm:text-[13px] font-extrabold text-[#111827] font-marathi leading-snug line-clamp-2">
                          {video.officialTitle}
                        </h4>
                      </div>
                      <p className="text-[11px] text-[#64748B] line-clamp-1 font-marathi">
                        {t(video.localizedSubtitle, currentLang)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="text-xs text-[#64748B] leading-relaxed pt-3 border-t border-[#E5E7EB] text-center max-w-4xl mx-auto font-marathi">
          {currentLang === 'mr'
            ? 'सूचना: पहिल्या ४ चित्रफिती प्रादेशिक सार्वजनिक माहिती व वृत्तसंदर्भासाठी संशोधन दुवे आहेत (स्रोत पडताळणीच्या अधीन). उर्वरित २ स्लॉट अधिकृत भाजप वसई–विरार–पालघर व्हिडिओंसाठी राखीव आहेत.'
            : 'Notice: The four embedded videos are regional public-reference YouTube research links subject to validation. Two additional slots remain reserved for authorised BJP Vasai–Virar–Palghar district media.'}
        </p>
      </div>
    </section>
  );
};
