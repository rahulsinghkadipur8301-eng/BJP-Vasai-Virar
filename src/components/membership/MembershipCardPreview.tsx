import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Lock } from 'lucide-react';
import {
  CARD_HEIGHT_MM,
  CARD_LOGICAL_HEIGHT,
  CARD_LOGICAL_WIDTH,
  CARD_WIDTH_MM,
  CardFocusField,
  CardSide,
  MembershipCardModel
} from '../../utils/membershipRules';

export interface MembershipCardPreviewProps {
  model: MembershipCardModel;
  activeSide: CardSide;
  focusedField?: CardFocusField | null;
  isFormFocused?: boolean;
  prefersReducedMotion?: boolean;
  issuanceSweepKey?: number;
  compact?: boolean;
}

const EASE_CONTROLLED = 'cubic-bezier(0.22, 1, 0.36, 1)';

const LEADER_ASSETS = {
  logo: '/bjp_logo.svg',
  modiShah: '/images/leaders/modi_shah_cutout.png',
  fadnavis: '/images/leaders/devendra_fadnavis.png',
  rajanNaik: '/images/leaders/rajan_naik.png',
  snehaDube: '/images/leaders/sneha_dube_pandit.png'
} as const;

export const MembershipCardPreview: React.FC<MembershipCardPreviewProps> = ({
  model,
  activeSide,
  focusedField = null,
  isFormFocused = false,
  prefersReducedMotion = false,
  compact = false
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.45);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [photoLoaded, setPhotoLoaded] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) setScale(width / CARD_LOGICAL_WIDTH);
    };
    updateScale();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateScale);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        setIsVisible(false);
        setTilt({ rx: 0, ry: 0 });
      } else {
        setIsVisible(true);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (isFormFocused || prefersReducedMotion || !isVisible) {
      setTilt({ rx: 0, ry: 0 });
    }
  }, [isFormFocused, prefersReducedMotion, isVisible]);

  useEffect(() => {
    if (!model.photoDataUrl) {
      setPhotoLoaded(false);
      return;
    }
    setPhotoLoaded(false);
    const id = window.requestAnimationFrame(() => setPhotoLoaded(true));
    return () => window.cancelAnimationFrame(id);
  }, [model.photoDataUrl]);

  useEffect(() => {
    let cancelled = false;
    if (!model.qrUrl) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(model.qrUrl, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 440,
      color: { dark: '#111827', light: '#FFFFFF' }
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [model.qrUrl]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact || prefersReducedMotion || isFormFocused || !isVisible || e.pointerType !== 'mouse') {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 5.5).toFixed(2)),
      ry: Number((nx * 6.5).toFixed(2))
    });
  };

  const isDevCard = model.cardLanguage !== 'en';
  const focusRingStyle = (field: CardFocusField): React.CSSProperties => {
    const active = focusedField === field;
    return {
      outline: active ? '2px solid #FF6B00' : '2px solid transparent',
      backgroundColor: active ? 'rgba(255, 107, 0, 0.08)' : 'transparent',
      borderRadius: 10,
      transition: prefersReducedMotion ? 'none' : `outline-color 180ms ${EASE_CONTROLLED}`
    };
  };

  const renderCardBackgroundGraphics = () => (
    <>
      {/* Subtle curved saffron decorative waves on warm ivory body */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1080 681"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 1
        }}
      >
        <path
          d="M 0 174 Q 340 242 740 198 T 1080 220 L 1080 174 Z"
          fill="rgba(255, 107, 0, 0.07)"
        />
        <path
          d="M 0 583 Q 360 515 760 552 T 1080 526 L 1080 583 Z"
          fill="rgba(7, 90, 57, 0.055)"
        />
        <circle cx="965" cy="495" r="185" fill="rgba(244, 211, 145, 0.14)" />
      </svg>

      {/* Low-opacity official BJP lotus watermark */}
      <img
        src={LEADER_ASSETS.logo}
        alt=""
        aria-hidden="true"
        draggable={false}
        style={{
          position: 'absolute',
          left: '50%',
          top: '55%',
          transform: 'translate(-50%, -50%)',
          width: 270,
          height: 270,
          objectFit: 'contain',
          opacity: 0.05,
          pointerEvents: 'none',
          zIndex: 1
        }}
      />

      {/* Thin golden inner rounded decorative frame */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 10,
          borderRadius: 22,
          border: '2px solid #F4D391',
          pointerEvents: 'none',
          zIndex: 12
        }}
      />
    </>
  );

  const renderHeader = (side: CardSide) => (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 174,
        background: 'linear-gradient(118deg, #B44300 0%, #FF6B00 54%, #F47216 100%)',
        borderBottom: '3px solid #F4D391',
        overflow: 'hidden',
        zIndex: 3
      }}
    >
      {/* Subtle curved golden highlight arc inside header */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1080 174"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none'
        }}
      >
        <path
          d="M 0 0 L 660 0 Q 590 120 420 174 L 0 174 Z"
          fill="rgba(180, 67, 0, 0.24)"
        />
        <ellipse cx="890" cy="18" rx="280" ry="96" fill="rgba(244, 211, 145, 0.14)" />
      </svg>

      {/* Left: Official BJP Vector SVG Logo + 3-line Vasai-Virar Header (zero truncation) */}
      <div
        style={{
          position: 'absolute',
          left: 34,
          top: 24,
          bottom: 20,
          width: 660,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          zIndex: 4
        }}
      >
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: 20,
            backgroundColor: '#FFFFFF',
            border: '2.5px solid #F4D391',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 8,
            flexShrink: 0,
            boxShadow: '0 6px 16px rgba(0,0,0,0.2)'
          }}
        >
          <img
            src={LEADER_ASSETS.logo}
            alt="BJP Official Lotus Emblem"
            draggable={false}
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            data-testid={`card-${side}-party-primary`}
            style={{
              color: '#FFFFFF',
              fontFamily: isDevCard
                ? "'Mukta', 'Noto Sans Devanagari', sans-serif"
                : "'Outfit', 'Inter', sans-serif",
              fontSize: isDevCard ? 33 : 32,
              fontWeight: 800,
              lineHeight: 1.12,
              textShadow: '0 1px 2px rgba(0,0,0,0.22)'
            }}
          >
            {model.labels.partyPrimary}
          </div>
          <div
            style={{
              color: '#FFF8EB',
              fontFamily: isDevCard
                ? "'Mukta', 'Noto Sans Devanagari', sans-serif"
                : "'Outfit', 'Inter', sans-serif",
              fontSize: 18,
              fontWeight: 600,
              lineHeight: 1.25,
              marginTop: 3
            }}
          >
            {model.labels.partySecondary}
          </div>
          <div
            style={{
              display: 'inline-block',
              marginTop: 6,
              padding: '3px 11px',
              borderRadius: 8,
              backgroundColor: 'rgba(7, 90, 57, 0.9)',
              border: '1px solid #F4D391',
              color: '#F4D391',
              fontFamily: isDevCard
                ? "'Mukta', 'Noto Sans Devanagari', sans-serif"
                : "'Outfit', 'Inter', sans-serif",
              fontSize: 15,
              fontWeight: 700,
              lineHeight: 1.25
            }}
          >
            {model.labels.cardHeading}
          </div>
        </div>
      </div>

      {/* Top-Right Leadership Portraits */}
      {side === 'front' ? (
        <div
          aria-label="National and State BJP Leadership"
          style={{
            position: 'absolute',
            right: 22,
            top: 8,
            bottom: 0,
            width: 342,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
            pointerEvents: 'none',
            zIndex: 4
          }}
        >
          <img
            src={LEADER_ASSETS.modiShah}
            alt="PM Narendra Modi and Amit Shah"
            draggable={false}
            style={{
              height: 158,
              width: 222,
              objectFit: 'contain',
              objectPosition: 'bottom right',
              marginRight: -24,
              filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.24))'
            }}
          />
          <img
            src={LEADER_ASSETS.fadnavis}
            alt="CM Devendra Fadnavis"
            draggable={false}
            style={{
              height: 150,
              width: 132,
              objectFit: 'contain',
              objectPosition: 'bottom center',
              filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.24))'
            }}
          />
        </div>
      ) : (
        <div
          aria-label="Vasai-Virar Local MLAs"
          style={{
            position: 'absolute',
            right: 24,
            top: 10,
            bottom: 4,
            width: 348,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
            gap: 10,
            pointerEvents: 'none',
            zIndex: 4
          }}
        >
          {/* MLA Rajan Balkrishna Naik */}
          <div style={{ width: 164, height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end' }}>
            <img
              src={LEADER_ASSETS.rajanNaik}
              alt="MLA Rajan Balkrishna Naik"
              draggable={false}
              style={{
                height: 132,
                width: 126,
                objectFit: 'contain',
                objectPosition: 'bottom center',
                filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.25))'
              }}
            />
            <div
              style={{
                width: '100%',
                textAlign: 'center',
                backgroundColor: 'rgba(17,24,39,0.78)',
                border: '1px solid #F4D391',
                borderRadius: 6,
                padding: '2px 5px',
                color: '#FFFFFF',
                fontFamily: "'Outfit', 'Inter', sans-serif",
                fontSize: 10.5,
                fontWeight: 700,
                lineHeight: 1.2,
                whiteSpace: 'nowrap'
              }}
            >
              MLA Rajan Naik · Nalasopara
            </div>
          </div>

          {/* MLA Adv. Sneha Dube Pandit */}
          <div style={{ width: 174, height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end' }}>
            <img
              src={LEADER_ASSETS.snehaDube}
              alt="MLA Adv. Sneha Dube Pandit"
              draggable={false}
              style={{
                height: 132,
                width: 126,
                objectFit: 'contain',
                objectPosition: 'bottom center',
                filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.25))'
              }}
            />
            <div
              style={{
                width: '100%',
                textAlign: 'center',
                backgroundColor: 'rgba(17,24,39,0.78)',
                border: '1px solid #F4D391',
                borderRadius: 6,
                padding: '2px 5px',
                color: '#FFFFFF',
                fontFamily: "'Outfit', 'Inter', sans-serif",
                fontSize: 10.5,
                fontWeight: 700,
                lineHeight: 1.2,
                whiteSpace: 'nowrap'
              }}
            >
              MLA Sneha Dube Pandit · Vasai
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderFooter = (side: CardSide) => (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 98,
        backgroundColor: '#075A39',
        backgroundImage: 'linear-gradient(90deg, #075A39 0%, #0A6F46 50%, #075A39 100%)',
        borderTop: '3.5px solid #F4D391',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 28px',
        boxSizing: 'border-box',
        zIndex: 4
      }}
    >
      {side === 'front' ? (
        <>
          <div
            style={{
              color: '#FFFFFF',
              fontFamily: isDevCard
                ? "'Mukta', 'Noto Sans Devanagari', sans-serif"
                : "'Outfit', 'Inter', sans-serif",
              fontSize: isDevCard ? 24 : 21,
              fontWeight: 800,
              letterSpacing: '0.01em'
            }}
          >
            {model.labels.tagline}
          </div>
          <div
            style={{
              color: '#F4D391',
              fontFamily: isDevCard
                ? "'Mukta', 'Noto Sans Devanagari', sans-serif"
                : "'Outfit', 'Inter', sans-serif",
              fontSize: 16.5,
              fontWeight: 700,
              marginTop: 3
            }}
          >
            {model.labels.regionLine}
          </div>
        </>
      ) : (
        <>
          <div
            data-testid="card-back-org-line"
            style={{
              color: '#F4D391',
              fontFamily: isDevCard
                ? "'Mukta', 'Noto Sans Devanagari', sans-serif"
                : "'Outfit', 'Inter', sans-serif",
              fontSize: isDevCard ? 22 : 19,
              fontWeight: 800
            }}
          >
            {model.labels.appaLine}
          </div>
          <div
            style={{
              color: 'rgba(255,255,255,0.92)',
              fontFamily: "'Outfit', 'Inter', sans-serif",
              fontSize: 15,
              fontWeight: 600,
              marginTop: 3
            }}
          >
            Vasai · Virar · Nalasopara · Naigaon · Palghar | National BJP: bjp.org
          </div>
        </>
      )}
    </div>
  );

  const renderFrontFace = () => (
    <div
      data-testid="membership-card-front"
      aria-hidden={activeSide !== 'front'}
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 28,
        overflow: 'hidden',
        backgroundColor: '#FAF9F5',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        transform: 'rotateY(0deg)'
      }}
    >
      {renderCardBackgroundGraphics()}
      {renderHeader('front')}

      {/* Left Gold & Saffron Framed Member Photograph */}
      <div
        data-testid="card-front-photo-area"
        style={{
          position: 'absolute',
          top: 202,
          left: 42,
          width: 204,
          height: 300,
          borderRadius: 16,
          backgroundColor: '#FFFFFF',
          border: focusedField === 'photo' ? '3px solid #B44300' : '2.5px solid #FF6B00',
          boxShadow: '0 0 0 3px #F4D391, 0 8px 20px rgba(180, 67, 0, 0.12)',
          padding: 9,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
          zIndex: 3
        }}
      >
        <div
          style={{
            width: '100%',
            height: model.photoDataUrl ? '100%' : 238,
            borderRadius: 10,
            backgroundColor: '#F3EFE6',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {model.photoDataUrl ? (
            <img
              src={model.photoDataUrl}
              alt={model.fullName ? `${model.fullName} portrait` : model.labels.photoCaption}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center top',
                display: 'block',
                opacity: photoLoaded ? 1 : 0,
                transition: prefersReducedMotion ? 'none' : 'opacity 220ms ease'
              }}
            />
          ) : (
            <img
              src={LEADER_ASSETS.logo}
              alt=""
              aria-hidden="true"
              style={{ width: 68, height: 68, opacity: 0.22, objectFit: 'contain' }}
            />
          )}
        </div>
        {!model.photoDataUrl && (
          <div
            style={{
              textAlign: 'center',
              color: '#7C2D12',
              fontFamily: isDevCard
                ? "'Mukta', 'Noto Sans Devanagari', sans-serif"
                : "'Outfit', 'Inter', sans-serif",
              fontSize: 15,
              fontWeight: 700,
              paddingTop: 4
            }}
          >
            {model.labels.photoCaption}
          </div>
        )}
      </div>

      {/* Center Member Details Stack */}
      <div
        style={{
          position: 'absolute',
          top: 200,
          left: 268,
          width: 472,
          bottom: 112,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          zIndex: 3
        }}
      >
        <div
          data-testid="card-front-fullname"
          style={{
            padding: '2px 8px 6px',
            borderBottom: '1.5px solid rgba(244, 211, 145, 0.85)',
            ...focusRingStyle('fullName')
          }}
        >
          <div style={{ color: '#9A3412', fontSize: 15, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {model.labels.fullName}
          </div>
          <div
            style={{
              color: '#111827',
              fontFamily: "'Mukta', 'Noto Sans Devanagari', 'Inter', sans-serif",
              fontSize: 27,
              fontWeight: 800,
              lineHeight: 1.18,
              minHeight: 34,
              wordBreak: 'break-word'
            }}
          >
            {model.fullName || '—'}
          </div>
        </div>

        <div
          data-testid="card-front-number"
          style={{
            padding: '2px 8px 6px',
            borderBottom: '1.5px solid rgba(244, 211, 145, 0.7)'
          }}
        >
          <div style={{ color: '#9A3412', fontSize: 15, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {model.labels.memberNumber}
          </div>
          <div
            style={{
              color: '#B44300',
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 25,
              fontWeight: 800,
              letterSpacing: '0.03em',
              marginTop: 1
            }}
          >
            {model.membershipCode || 'BJPVV-XXXXX'}
          </div>
        </div>

        <div
          data-testid="card-front-station"
          style={{
            padding: '2px 8px 6px',
            borderBottom: '1.5px solid rgba(244, 211, 145, 0.7)',
            ...focusRingStyle('stationTown')
          }}
        >
          <div style={{ color: '#9A3412', fontSize: 15, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {model.labels.stationTown}
          </div>
          <div
            style={{
              color: '#111827',
              fontFamily: "'Mukta', 'Noto Sans Devanagari', 'Inter', sans-serif",
              fontSize: 22,
              fontWeight: 700,
              marginTop: 1
            }}
          >
            {model.stationTown || '—'}
          </div>
        </div>

        <div data-testid="card-front-issuedate" style={{ padding: '2px 8px' }}>
          <div style={{ color: '#9A3412', fontSize: 15, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {model.labels.issueDate}
          </div>
          <div style={{ color: '#075A39', fontSize: 20, fontWeight: 800, marginTop: 1 }}>
            {model.issueDateFormatted || '—'}
          </div>
        </div>
      </div>

      {/* Right Live Verification QR Code Box */}
      <div
        data-testid="card-front-qr-panel"
        style={{
          position: 'absolute',
          top: 206,
          right: 42,
          width: 268,
          height: 296,
          borderRadius: 16,
          backgroundColor: '#FFFFFF',
          border: '2px solid #F4D391',
          boxShadow: '0 8px 20px rgba(17,24,39,0.08)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 14,
          boxSizing: 'border-box',
          zIndex: 3
        }}
      >
        {qrDataUrl ? (
          <>
            <img
              src={qrDataUrl}
              alt={`Verification QR for ${model.membershipCode}`}
              draggable={false}
              style={{ width: 224, height: 224, display: 'block', imageRendering: 'pixelated' }}
            />
            <div
              style={{
                marginTop: 8,
                color: '#075A39',
                fontFamily: "'Outfit', 'Inter', sans-serif",
                fontSize: 13.5,
                fontWeight: 800,
                letterSpacing: '0.05em',
                textTransform: 'uppercase'
              }}
            >
              Scan to Verify
            </div>
          </>
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 12,
              border: '2px dashed #F4D391',
              backgroundColor: '#FFFBF5',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: 16,
              boxSizing: 'border-box'
            }}
          >
            <img
              src={LEADER_ASSETS.logo}
              alt=""
              aria-hidden="true"
              style={{ width: 54, height: 54, opacity: 0.35, objectFit: 'contain', marginBottom: 10 }}
            />
            <div
              style={{
                color: '#B44300',
                fontFamily: "'Outfit', 'Inter', sans-serif",
                fontSize: 16,
                fontWeight: 800,
                letterSpacing: '0.04em'
              }}
            >
              VERIFICATION QR
            </div>
            <div
              style={{
                color: '#64748B',
                fontFamily: isDevCard
                  ? "'Mukta', 'Noto Sans Devanagari', sans-serif"
                  : "'Outfit', 'Inter', sans-serif",
                fontSize: 13.5,
                fontWeight: 600,
                marginTop: 6,
                lineHeight: 1.35
              }}
            >
              {model.cardLanguage === 'mr'
                ? 'नोंदणीनंतर थेट QR तयार होईल'
                : model.cardLanguage === 'hi'
                ? 'पंजीकरण के बाद लाइव QR बनेगा'
                : 'Generated live upon registration'}
            </div>
          </div>
        )}
      </div>

      {renderFooter('front')}
    </div>
  );

  const renderBackFace = (flatReducedMotion = false) => {
    const isLockedPublic = model.isIssued && !model.hasPersonalAccess;
    return (
      <div
        data-testid="membership-card-back"
        aria-hidden={activeSide !== 'back'}
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 28,
          overflow: 'hidden',
          backgroundColor: '#FAF9F5',
          backfaceVisibility: flatReducedMotion ? 'visible' : 'hidden',
          WebkitBackfaceVisibility: flatReducedMotion ? 'visible' : 'hidden',
          transform: flatReducedMotion ? 'none' : 'rotateY(180deg)'
        }}
      >
        {renderCardBackgroundGraphics()}
        {renderHeader('back')}

        <div
          style={{
            position: 'absolute',
            top: 202,
            left: 46,
            right: 46,
            bottom: 112,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 14,
            zIndex: 3
          }}
        >
          {isLockedPublic ? (
            <div
              data-testid="card-back-locked-panel"
              style={{
                flex: 1,
                borderRadius: 18,
                backgroundColor: '#FFFFFF',
                border: '2px solid #F4D391',
                padding: '26px 32px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                gap: 12
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  backgroundColor: '#FFF7ED',
                  border: '2px solid #FF6B00',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#B44300'
                }}
              >
                <Lock style={{ width: 28, height: 28 }} />
              </div>
              <div
                style={{
                  color: '#111827',
                  fontFamily: isDevCard
                    ? "'Mukta', 'Noto Sans Devanagari', sans-serif"
                    : "'Outfit', 'Inter', sans-serif",
                  fontSize: 25,
                  fontWeight: 800
                }}
              >
                {model.labels.protectedReverseTitle}
              </div>
              <div
                style={{
                  color: '#475569',
                  fontFamily: isDevCard
                    ? "'Mukta', 'Noto Sans Devanagari', sans-serif"
                    : "'Outfit', 'Inter', sans-serif",
                  fontSize: 18,
                  fontWeight: 600,
                  maxWidth: 740,
                  lineHeight: 1.4
                }}
              >
                {model.cardLanguage === 'mr'
                  ? 'जन्मतारीख आणि निवासी पत्ता गोपनीयतेसाठी संरक्षित आहे. पाहण्यासाठी व प्रिंट डाउनलोड करण्यासाठी तुमचा नोंदणीकृत १०-अंकी मोबाईल क्रमांक पडताळा.'
                  : model.cardLanguage === 'hi'
                  ? 'जन्म तिथि और निवासी पता गोपनीयता के लिए सुरक्षित है। देखने और प्रिंट डाउनलोड करने के लिए अपना पंजीकृत 10-अंकीय मोबाइल नंबर सत्यापित करें।'
                  : 'Date of Birth and Full Residential Address are protected for member privacy. Verify your registered 10-digit mobile number to unlock the Back side and 600 DPI exports.'}
              </div>
              {model.wardNumberDisplay && (
                <div
                  style={{
                    marginTop: 4,
                    padding: '6px 16px',
                    borderRadius: 10,
                    backgroundColor: '#ECFDF5',
                    border: '1.5px solid #075A39',
                    color: '#075A39',
                    fontSize: 18,
                    fontWeight: 800
                  }}
                >
                  {model.labels.wardNumber}: {model.wardNumberDisplay}
                </div>
              )}
            </div>
          ) : (
            <>
              <div
                style={{
                  display: 'flex',
                  gap: 28,
                  paddingBottom: 12,
                  borderBottom: '1.5px solid rgba(244, 211, 145, 0.9)'
                }}
              >
                <div
                  data-testid="card-back-dob"
                  style={{ flex: 1, padding: '4px 10px', ...focusRingStyle('dateOfBirth') }}
                >
                  <div style={{ color: '#9A3412', fontSize: 16, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {model.labels.dateOfBirth}
                  </div>
                  <div style={{ color: '#111827', fontSize: 26, fontWeight: 800, marginTop: 4 }}>
                    {model.dateOfBirthFormatted || '—'}
                  </div>
                </div>

                <div
                  data-testid="card-back-ward"
                  style={{ flex: 1, padding: '4px 10px', ...focusRingStyle('ward') }}
                >
                  <div style={{ color: '#9A3412', fontSize: 16, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {model.labels.wardNumber}
                  </div>
                  <div style={{ color: '#075A39', fontSize: 26, fontWeight: 800, marginTop: 4 }}>
                    {model.wardNumberDisplay || '—'}
                  </div>
                </div>
              </div>

              <div
                data-testid="card-back-address"
                style={{ flex: 1, padding: '4px 10px', ...focusRingStyle('address') }}
              >
                <div style={{ color: '#9A3412', fontSize: 16, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {model.labels.address}
                </div>
                <div
                  style={{
                    color: '#111827',
                    fontFamily: "'Mukta', 'Noto Sans Devanagari', 'Inter', sans-serif",
                    fontSize: 22,
                    fontWeight: 600,
                    marginTop: 5,
                    lineHeight: 1.35,
                    wordBreak: 'break-word'
                  }}
                >
                  {model.address
                    ? model.pinCode && !model.address.includes(model.pinCode)
                      ? `${model.address} — PIN: ${model.pinCode}`
                      : model.address
                    : model.pinCode
                    ? `PIN: ${model.pinCode}`
                    : '—'}
                </div>
              </div>

              <div
                style={{
                  borderRadius: 12,
                  backgroundColor: '#FFF7ED',
                  border: '1.5px solid #F4D391',
                  padding: '10px 16px',
                  color: '#9A3412',
                  fontFamily: "'Mukta', 'Noto Sans Devanagari', 'Inter', sans-serif",
                  fontSize: 15.5,
                  fontWeight: 700,
                  lineHeight: 1.35
                }}
              >
                {model.labels.protectedReverseNote}
              </div>
            </>
          )}
        </div>

        {renderFooter('back')}
      </div>
    );
  };

  const flipRotateY = activeSide === 'back' ? 180 : 0;

  return (
    <div
      ref={stageRef}
      data-testid="membership-card-stage"
      data-active-side={activeSide}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      className={`relative w-full select-none ${compact ? 'max-w-[420px] mx-auto' : ''}`}
      style={{
        aspectRatio: `${CARD_WIDTH_MM} / ${CARD_HEIGHT_MM}`,
        perspective: prefersReducedMotion ? 'none' : '1500px'
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: CARD_LOGICAL_WIDTH,
          height: CARD_LOGICAL_HEIGHT,
          transformOrigin: 'top left',
          transform: `scale(${scale})`
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transformStyle: prefersReducedMotion ? 'flat' : 'preserve-3d',
            transform: prefersReducedMotion ? 'none' : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition: prefersReducedMotion ? 'none' : `transform 240ms ${EASE_CONTROLLED}`
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: 28,
              boxShadow: '0 22px 48px rgba(17, 24, 39, 0.16), 0 6px 16px rgba(180, 67, 0, 0.14)',
              transformStyle: prefersReducedMotion ? 'flat' : 'preserve-3d',
              transform: prefersReducedMotion ? 'none' : `rotateY(${flipRotateY}deg)`,
              transition: prefersReducedMotion ? 'none' : `transform 480ms ${EASE_CONTROLLED}`
            }}
          >
            {prefersReducedMotion ? (
              activeSide === 'front' ? (
                <div style={{ position: 'absolute', inset: 0 }}>{renderFrontFace()}</div>
              ) : (
                <div style={{ position: 'absolute', inset: 0 }}>{renderBackFace(true)}</div>
              )
            ) : (
              <>
                {renderFrontFace()}
                {renderBackFace(false)}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
