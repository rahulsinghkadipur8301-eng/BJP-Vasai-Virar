import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, MoveHorizontal } from 'lucide-react';
import type { Lang, LocalizedText, RouteId } from '../data/dossier/types';
import { t } from '../data/dossier/types';
import {
  computeDragTransform,
  computeStackSlotTransform,
  computeThrowExitTransform,
  cycleDeckIndex,
  shouldThrowDeckCard
} from '../utils/throwableDeckMath';

export interface RegionalWorkSleeve {
  id: string;
  code: string;
  title: LocalizedText;
  locality: LocalizedText;
  implementingAuthority: LocalizedText;
  localInvolvement: LocalizedText;
  datedMilestone: LocalizedText;
  sourceLabel: string;
  sourceUrl: string;
  imageSrc: string;
  imageAlt: LocalizedText;
  routeTarget: RouteId;
  routeSubTab?: string;
}

export const VASAI_VIRAR_WORK_SLEEVES: RegionalWorkSleeve[] = [
  {
    id: 'surya-water-403mld',
    code: 'VV-01',
    title: {
      mr: 'सूर्या प्रादेशिक पाणीपुरवठा प्रकल्प (४०३ MLD)',
      en: 'Surya Regional Water Supply Project (403 MLD)',
      hi: 'सूर्या क्षेत्रीय पेयजल परियोजना (403 MLD)'
    },
    locality: {
      mr: 'सूर्या धरण → वेती → काशिदकोपर → वसई–विरार (१८५ MLD वाटप)',
      en: 'Surya Dam → Kashidkopar → Vasai–Virar (185 MLD Allocation)',
      hi: 'सूर्या बांध → काशिदकोपर → वसई–विरार (185 MLD आवंटन)'
    },
    implementingAuthority: {
      mr: 'MMRDA व VVCMC वितरण जाळे',
      en: 'MMRDA & VVCMC Distribution Network',
      hi: 'MMRDA एवं VVCMC वितरण नेटवर्क'
    },
    localInvolvement: {
      mr: 'वसई व नालासोपारा लोकप्रतिनिधींकडून फिडर जलवाहिनी आणि प्रभागस्तरीय दाब सुधारणेसाठी सातत्यपूर्ण पाठपुरावा.',
      en: 'Constituency follow-up by local Vasai & Nalasopara representatives on feeder lines and ward distribution pressure.',
      hi: 'वसई एवं नालासोपारा जनप्रतिनिधियों द्वारा फीडर पाइपलाइन और वार्ड वितरण दबाव हेतु निरंतर समन्वय।'
    },
    datedMilestone: {
      mr: '१५ नोव्हें २०२३ · टप्पा १ नियमित पाणीपुरवठा सुरू',
      en: '15 Nov 2023 · Phase I Regular Bulk Supply Commenced',
      hi: '15 नव. 2023 · चरण 1 नियमित आपूर्ति आरंभ'
    },
    sourceLabel: 'MMRDA Portal',
    sourceUrl: 'https://mmrda.maharashtra.gov.in/',
    imageSrc: '/images/verified/surya_aerial_treatment_plant.png',
    imageAlt: {
      mr: 'सूर्या प्रादेशिक जलशुद्धीकरण प्रकल्प',
      en: 'Surya Regional Water Supply treatment facility',
      hi: 'सूर्या क्षेत्रीय जल शोधन संयंत्र'
    },
    routeTarget: 'development',
    routeSubTab: 'surya-water'
  },
  {
    id: 'virar-dahanu-rail',
    code: 'VV-02',
    title: {
      mr: 'विरार–डहाणू चौपदरीकरण व बोरिवली–विरार ५–६ वी रेल्वे मार्गिका',
      en: 'Virar–Dahanu Quadrupling & Borivali–Virar 5th–6th Rail Lines',
      hi: 'विरार–दहानू चौहरीकरण एवं बोरीवली–विरार 5वीं–6ठी रेल लाइन'
    },
    locality: {
      mr: 'नायगाव · वसई रोड · नालासोपारा · विरार ते डहाणू (~६४ किमी)',
      en: 'Naigaon · Vasai Road · Nalasopara · Virar to Dahanu (~64 km)',
      hi: 'नायगांव · वसई रोड · नालासोपारा · विरार से दहानू (~64 किमी)'
    },
    implementingAuthority: {
      mr: 'मुंबई रेल्वे विकास महामंडळ (MRVC — MUTP III)',
      en: 'Mumbai Railway Vikas Corporation (MRVC — MUTP III)',
      hi: 'मुंबई रेलवे विकास निगम (MRVC — MUTP III)'
    },
    localInvolvement: {
      mr: 'पालघर खासदार व आमदारांकडून अतिरिक्त उपनगरी फेऱ्या, पादचारी पूल आणि स्थानक सुविधांसाठी पश्चिम रेल्वेकडे पाठपुरावा.',
      en: 'Coordinated representations by Palghar MP & local MLAs with Western Railway for suburban services and station FOBs.',
      hi: 'पालघर सांसद व विधायकों द्वारा अतिरिक्त लोकल सेवाओं और स्टेशन पुलों के लिए पश्चिम रेलवे से समन्वय।'
    },
    datedMilestone: {
      mr: 'MUTP टप्पा ३ अंतर्गत मार्गिका विस्तार व स्थानक सुधारणा सुरू',
      en: 'MUTP Phase III · Active Track Expansion & Station Upgrades',
      hi: 'MUTP चरण 3 · ट्रैक विस्तार व स्टेशन उन्नयन प्रगति पर'
    },
    sourceLabel: 'MRVC Railways',
    sourceUrl: 'https://mrvc.indianrailways.gov.in/',
    imageSrc: '/images/verified/vasai_road_station.jpg',
    imageAlt: {
      mr: 'वसई रोड रेल्वे स्थानक उपनगरी मार्ग',
      en: 'Vasai Road Railway Station on the suburban rail corridor',
      hi: 'वसई रोड रेलवे स्टेशन उपनगरीय गलियारा'
    },
    routeTarget: 'development',
    routeSubTab: 'rail-mutp'
  },
  {
    id: 'civic-roads-drainage',
    code: 'VV-03',
    title: {
      mr: 'नागरी रस्ते, पावसाळी निचरा व वाहतूक सुधारणा',
      en: 'Civic Roads, Stormwater Drainage & Traffic Junction Upgrades',
      hi: 'शहरी सड़कें, वर्षा जल निकासी एवं यातायात सुधार'
    },
    locality: {
      mr: 'वसई पूर्व–पश्चिम · नालासोपारा · विरार जंक्शन्स व भुयारी गटार मार्ग',
      en: 'Vasai East–West · Nalasopara · Virar Junctions & Sewer Corridors',
      hi: 'वसई पूर्व–पश्चिम · नालासोपारा · विरार प्रमुख जंक्शन'
    },
    implementingAuthority: {
      mr: 'वसई–विरार शहर महानगरपालिका (VVCMC)',
      en: 'Vasai–Virar City Municipal Corporation (VVCMC)',
      hi: 'वसई–विरार शहर नगर निगम (VVCMC)'
    },
    localInvolvement: {
      mr: 'आमदार व ४३ भाजप नगरसेवकांच्या माध्यमातून रस्ते पुनर्बांधणी, नालेसफाई आणि वाहतूक सिग्नल कामांचा प्रभागस्तरीय पाठपुरावा.',
      en: 'Ward-level monitoring by local MLAs and 43 BJP corporators on road restoration, monsoon drainage, and junction signals.',
      hi: 'विधायकों एवं 43 भाजपा पार्षदों द्वारा सड़क पुनर्निर्माण, जल निकासी और सिग्नल सुधार की वार्ड-स्तरीय निगरानी।'
    },
    datedMilestone: {
      mr: '२०२५–२६ वार्षिक नागरी विकासकामे कार्यचक्र सक्रिय',
      en: '2025–26 Municipal Works Cycle · Active Ward Implementation',
      hi: '2025–26 नगर निगम कार्य चक्र · वार्ड स्तर पर सक्रिय'
    },
    sourceLabel: 'VVCMC Portal',
    sourceUrl: 'https://vvcmc.in/',
    imageSrc: '/images/verified/vasai_creek_bridge.jpg',
    imageAlt: {
      mr: 'वसई खाडी पूल व प्रादेशिक संपर्क मार्ग',
      en: 'Vasai Creek bridge and regional road connectivity corridor',
      hi: 'वसई खाड़ी पुल एवं क्षेत्रीय सड़क संपर्क'
    },
    routeTarget: 'development',
    routeSubTab: 'civic-roads'
  },
  {
    id: 'virar-hsr-corridor',
    code: 'VV-04',
    title: {
      mr: 'मुंबई–अहमदाबाद हाय-स्पीड रेल (विरार व बोईसर स्थानक जोडणी)',
      en: 'Mumbai–Ahmedabad High-Speed Rail (Virar & Boisar Hub)',
      hi: 'मुंबई–अहमदाबाद हाई-स्पीड रेल (विरार एवं बोईसर हब)'
    },
    locality: {
      mr: 'पालघर जिल्हा · विरार व बोईसर स्थानक परिसर',
      en: 'Palghar District · Virar & Boisar HSR Station Corridors',
      hi: 'पालघर जिला · विरार एवं बोईसर स्टेशन गलियारा'
    },
    implementingAuthority: {
      mr: 'नॅशनल हाय स्पीड रेल कॉर्पोरेशन लिमिटेड (NHSRCL)',
      en: 'National High Speed Rail Corporation Ltd. (NHSRCL)',
      hi: 'नेशनल हाई स्पीड रेल कॉर्पोरेशन लिमिटेड (NHSRCL)'
    },
    localInvolvement: {
      mr: 'स्थानिक संपर्क रस्ते, पुनर्वसन संवाद आणि प्रादेशिक प्रवासी सुविधांसाठी पालघर संसदीय समन्वय.',
      en: 'Parliamentary and district coordination on feeder access roads, local commuter links, and Palghar corridor alignment.',
      hi: 'स्थानीय संपर्क सड़कों, यात्री सुविधाओं और पालघर कॉरिडोर समन्वय हेतु संसदीय व जिला स्तर पर प्रयास।'
    },
    datedMilestone: {
      mr: 'पालघर जिल्ह्यात व्हायाडक्ट व स्थानक संरचना कामे प्रगतीपथावर',
      en: 'Palghar Corridor · Viaduct & Station Civil Works Underway',
      hi: 'पालघर कॉरिडोर · वायाडक्ट एवं स्टेशन निर्माण प्रगति पर'
    },
    sourceLabel: 'NHSRCL India',
    sourceUrl: 'https://nhsrcl.in/',
    imageSrc: '/images/verified/maharashtra_highway.jpg',
    imageAlt: {
      mr: 'विरार–बोईसर हाय-स्पीड रेल्वे प्रकल्प',
      en: 'Mumbai–Ahmedabad High-Speed Rail corridor across Palghar',
      hi: 'मुंबई–अहमदाबाद हाई-स्पीड रेल गलियारा'
    },
    routeTarget: 'development'
  },
  {
    id: 'jansampark-citizen-desk',
    code: 'VV-05',
    title: {
      mr: 'वसई व नालासोपारा जनसंपर्क नागरिक सहाय्य केंद्रे',
      en: 'Vasai & Nalasopara Jansampark Citizen Help Desks',
      hi: 'वसई एवं नालासोपारा जनसंपर्क नागरिक सहायता केंद्र'
    },
    locality: {
      mr: 'वसई पश्चिम (माणिकपूर) व नालासोपारा मतदारसंघ कार्यालये',
      en: 'Vasai West (Manickpur) & Nalasopara Constituency Offices',
      hi: 'वसई पश्चिम (माणिकपुर) एवं नालासोपारा विधानसभा कार्यालय'
    },
    implementingAuthority: {
      mr: 'भाजप वसई–विरार जिल्हा संघटना व आमदार कार्यालये',
      en: 'BJP Vasai–Virar District Organisation & MLA Offices',
      hi: 'भाजपा वसई–विरार जिला संगठन एवं विधायक कार्यालय'
    },
    localInvolvement: {
      mr: 'MJPJAY, लाडकी बहीण, महाडीबीटी आणि महापालिका नागरी तक्रार निवारणासाठी सोमवार ते शनिवार थेट सहाय्य.',
      en: 'Walk-in guidance Monday–Saturday for MJPJAY, Ladki Bahin, MahaDBT schemes, and municipal grievance follow-ups.',
      hi: 'सोमवार से शनिवार तक MJPJAY, लाडकी बहीण, महाडीबीटी योजना मार्गदर्शन एवं नगर निगम शिकायत समाधान।'
    },
    datedMilestone: {
      mr: '१६ जून २०२५ उद्घाटन · नियमित सोमवार–शनिवार सेवा',
      en: 'Inaugurated 16 Jun 2025 · Mon–Sat 10:30 AM – 6:00 PM',
      hi: '16 जून 2025 उद्घाटन · सोम–शनि 10:30 AM – 6:00 PM'
    },
    sourceLabel: 'Constituency Offices',
    sourceUrl: 'https://vvcmc.in/',
    imageSrc: '/images/verified/vasai_skywalk.jpg',
    imageAlt: {
      mr: 'जनसंपर्क नागरिक सहाय्य कार्यालय',
      en: 'Vasai and Nalasopara Constituency Public Help Desk',
      hi: 'वसई एवं नालासोपारा जनसंपर्क सहायता केंद्र'
    },
    routeTarget: 'jansampark-karyalay'
  }
];

interface WorksCardDeckProps {
  currentLang: Lang;
  onNavigate: (route: RouteId, subTab?: string, originSectionId?: string) => void;
  prefersReducedMotion?: boolean;
}

export const WorksCardDeck: React.FC<WorksCardDeckProps> = ({
  currentLang,
  onNavigate,
  prefersReducedMotion = false
}) => {
  const cards = VASAI_VIRAR_WORK_SLEEVES;
  const total = cards.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [throwingDir, setThrowingDir] = useState<-1 | 0 | 1>(0);

  const deckRef = useRef<HTMLDivElement | null>(null);
  const pointerStartRef = useRef<{ id: number; x: number; y: number; width: number } | null>(null);
  const throwTimerRef = useRef<number | null>(null);

  const tr = (en: string, mr: string, hi: string) =>
    currentLang === 'mr' ? mr : currentLang === 'hi' ? hi : en;

  useEffect(() => {
    return () => {
      if (throwTimerRef.current !== null) {
        window.clearTimeout(throwTimerRef.current);
      }
    };
  }, []);

  const triggerThrow = useCallback(
    (direction: -1 | 1) => {
      if (throwingDir !== 0) return;
      if (prefersReducedMotion) {
        setActiveIndex((prev) => cycleDeckIndex(prev, direction === 1 ? 1 : -1, total));
        setDragOffset({ x: 0, y: 0 });
        return;
      }

      setThrowingDir(direction);
      throwTimerRef.current = window.setTimeout(() => {
        setActiveIndex((prev) => cycleDeckIndex(prev, direction === 1 ? 1 : -1, total));
        setThrowingDir(0);
        setDragOffset({ x: 0, y: 0 });
      }, 240);
    },
    [prefersReducedMotion, throwingDir, total]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (throwingDir !== 0) return;
    const deckWidth = deckRef.current?.getBoundingClientRect().width ?? 360;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerStartRef.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      width: deckWidth
    };
    setIsDragging(true);
    setDragOffset({ x: 0, y: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.id !== e.pointerId) return;
    setDragOffset({
      x: e.clientX - start.x,
      y: e.clientY - start.y
    });
  };

  const finishPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.id !== e.pointerId) return;
    pointerStartRef.current = null;
    setIsDragging(false);

    const dx = e.clientX - start.x;
    const decision = shouldThrowDeckCard(dx, start.width);
    if (decision.shouldThrow && decision.direction !== 0) {
      triggerThrow(decision.direction);
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  };

  const handleDeckKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      triggerThrow(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      triggerThrow(-1);
    }
  };

  const activeWork = cards[activeIndex] ?? cards[0];
  const deckWidthEstimate = deckRef.current?.getBoundingClientRect().width ?? 380;

  return (
    <section
      id="vasai-virar-works"
      data-testid="section-vasai-virar-works"
      aria-labelledby="vasai-virar-works-heading"
      className="bva-section bg-[#FAF8F3] bjp-hairline-b"
    >
      <div className="bva-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT COLUMN (5 cols): HEADLINE, LEDE, ACTIVE WORK READOUT, TWO BUTTONS */}
          <div className="lg:col-span-5 text-left space-y-5" data-reveal="pending">
            <div className="space-y-2.5">
              <p className="font-ui-label text-[#B8530A]">
                {tr(
                  '03 · VASAI–VIRAR & PALGHAR WORKS',
                  '०३ · वसई–विरार व पालघर विकासकामे',
                  '03 · वसई–विरार एवं पालघर विकास कार्य'
                )}
              </p>
              <h2
                id="vasai-virar-works-heading"
                className="font-display-syne font-extrabold text-[#202623] leading-[1.08]"
                style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.85rem)' }}
              >
                {tr(
                  'Works Done Across Vasai–Virar & Palghar',
                  'वसई–विरार व पालघरमधील विकासकामे',
                  'वसई–विरार एवं पालघर में विकास कार्य'
                )}
              </h2>
              <p className="text-[14.5px] leading-[1.68] text-[#47504B] font-marathi">
                {tr(
                  'Flip through the physical record deck to inspect documented water supply, suburban rail, civic roads, and citizen help-desk milestones with named authorities.',
                  'पाणीपुरवठा, उपनगरी रेल्वे, नागरी रस्ते आणि जनसंपर्क केंद्रांचे अधिकृत नोंदी कार्ड्स बाजूला सरकवून पहा.',
                  'पेयजल, उपनगरीय रेल, शहरी सड़कों और जनसंपर्क केंद्रों के प्रामाणिक अभिलेख कार्ड्स को स्लाइड कर देखें।'
                )}
              </p>
            </div>

            {/* Active Sleeve Metadata Readout (hairline-ruled, zero nested card box) */}
            <div
              data-testid="works-deck-active-readout"
              aria-live="polite"
              className="py-4 bjp-hairline-t bjp-hairline-b space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#B8530A] tabular-nums">
                  {activeWork.code} · {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(total).padStart(2, '0')}
                </span>
                <a
                  href={activeWork.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-ui-label text-[#205940] hover:text-[#B8530A]"
                >
                  <span>{activeWork.sourceLabel}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>

              <h3 className="font-display-syne text-lg sm:text-xl font-bold text-[#202623] leading-snug font-marathi">
                {t(activeWork.title, currentLang)}
              </h3>

              <p className="text-[13px] font-medium text-[#205940] font-marathi">
                {t(activeWork.locality, currentLang)}
              </p>

              <p className="text-[13px] leading-relaxed text-[#47504B] font-marathi">
                <strong className="text-[#202623]">
                  {tr('Authority: ', 'प्राधिकरण: ', 'प्राधिकरण: ')}
                </strong>
                {t(activeWork.implementingAuthority, currentLang)}
                {' — '}
                {t(activeWork.localInvolvement, currentLang)}
              </p>

              <p className="font-ui-label text-[#B8530A] pt-0.5">
                {t(activeWork.datedMilestone, currentLang)}
              </p>
            </div>

            {/* Two Clean Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                data-testid="works-deck-explore-btn"
                onClick={() => onNavigate('development', undefined, 'vasai-virar-works')}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-[#202623] hover:bg-[#205940] text-[#FAF8F3] text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer"
              >
                <span>{tr('All Projects', 'सर्व प्रकल्प पहा', 'सभी परियोजनाएँ')}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="works-deck-next-btn"
                onClick={() => triggerThrow(1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bjp-hairline-box bg-transparent hover:border-[#B8530A] text-[#202623] hover:text-[#B8530A] text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer"
              >
                <span>{tr('Next Sleeve →', 'पुढील कार्ड →', 'अगला कार्ड →')}</span>
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN (7 cols): THROWABLE PHYSICAL CARD DECK */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div
              ref={deckRef}
              tabIndex={0}
              role="region"
              aria-roledescription="throwable card deck"
              aria-label={tr(
                'Vasai–Virar & Palghar works card deck. Drag a card aside or press Left and Right arrow keys.',
                'वसई–विरार व पालघर विकासकामांचा संच. कार्ड बाजूला ओढा किंवा डावी-उजवी बाण कळ दाबा.',
                'वसई–विरार एवं पालघर विकास कार्य कार्ड डेक। कार्ड को खींचें या बाएँ-दाएँ तीर कुंजी दबाएँ।'
              )}
              data-testid="works-throwable-deck"
              onKeyDown={handleDeckKeyDown}
              style={{ touchAction: 'pan-y' }}
              className="relative w-full max-w-[420px] aspect-square select-none cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-[#205940] rounded-2xl"
            >
              {cards.map((card, idx) => {
                // Relative position in stack: 0 = top, 1 = behind top, etc.
                const stackPos = (idx - activeIndex + total) % total;
                const isTop = stackPos === 0;
                const rest = computeStackSlotTransform(stackPos, total);

                let transformCss = `translate3d(${rest.translateX}px, ${rest.translateY}px, 0) scale(${rest.scale}) rotate(${rest.rotateDeg}deg)`;
                let transitionCss = prefersReducedMotion
                  ? 'none'
                  : 'transform 340ms cubic-bezier(0.16, 1, 0.3, 1), opacity 260ms ease';

                if (isTop && isDragging) {
                  const drag = computeDragTransform(dragOffset.x, dragOffset.y, deckWidthEstimate);
                  transformCss = `translate3d(${drag.translateX.toFixed(1)}px, ${drag.translateY.toFixed(1)}px, 0) scale(${drag.scale}) rotate(${drag.rotateDeg.toFixed(2)}deg)`;
                  transitionCss = 'none';
                } else if (isTop && throwingDir !== 0) {
                  const exit = computeThrowExitTransform(throwingDir, deckWidthEstimate);
                  transformCss = `translate3d(${exit.translateX.toFixed(1)}px, ${exit.translateY.toFixed(1)}px, 0) scale(${exit.scale}) rotate(${exit.rotateDeg.toFixed(2)}deg)`;
                  transitionCss = 'transform 240ms cubic-bezier(0.32, 0, 0.67, 0), opacity 220ms ease';
                }

                return (
                  <article
                    key={card.id}
                    data-testid={isTop ? 'works-deck-top-card' : `works-deck-card-${card.id}`}
                    data-card-id={card.id}
                    aria-hidden={!isTop}
                    onPointerDown={isTop ? handlePointerDown : undefined}
                    onPointerMove={isTop ? handlePointerMove : undefined}
                    onPointerUp={isTop ? finishPointer : undefined}
                    onPointerCancel={isTop ? finishPointer : undefined}
                    style={{
                      zIndex: rest.zIndex,
                      opacity: isTop && throwingDir !== 0 ? 0.15 : rest.opacity,
                      transform: transformCss,
                      transition: transitionCss,
                      pointerEvents: isTop ? 'auto' : 'none'
                    }}
                    className="absolute inset-0 rounded-[20px] overflow-hidden bg-white border border-[#202623]/15 shadow-[0_22px_48px_-22px_rgba(32,38,35,0.34)] flex flex-col"
                  >
                    {/* Sleeve Artwork Photo */}
                    <div className="relative flex-1 bg-[#F3EFE6] overflow-hidden">
                      <img
                        src={card.imageSrc}
                        alt={t(card.imageAlt, currentLang)}
                        draggable={false}
                        className="w-full h-full object-cover pointer-events-none"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#181D1A]/90 via-[#181D1A]/50 to-transparent"
                      />
                      <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between text-white">
                        <span className="font-mono text-[11px] font-bold tracking-widest bg-[#202623]/75 px-2.5 py-1 rounded-sm">
                          {card.code}
                        </span>
                        <span className="font-ui-label text-white/90 bg-[#202623]/65 px-2.5 py-1 rounded-sm">
                          {card.sourceLabel}
                        </span>
                      </div>
                      <div className="absolute bottom-3.5 left-4 right-4 text-left text-white">
                        <p className="font-ui-label text-[#F28B32] mb-1">
                          {t(card.datedMilestone, currentLang)}
                        </p>
                        <h3 className="font-display-syne text-base sm:text-lg font-extrabold leading-tight font-marathi">
                          {t(card.title, currentLang)}
                        </h3>
                      </div>
                    </div>

                    {/* Crisp Editorial Sleeve Footer Strip */}
                    <div className="px-4 py-3 bg-[#FAF8F3] bjp-hairline-t flex items-center justify-between gap-2 text-left">
                      <span className="text-[11.5px] font-medium text-[#47504B] truncate font-marathi">
                        {t(card.locality, currentLang)}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-[#205940] shrink-0 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Hint Line + Progress Dots Underneath Deck */}
            <div className="mt-6 flex flex-col items-center gap-2.5">
              <p className="inline-flex items-center gap-2 font-ui-label text-[#66706A]">
                <MoveHorizontal className="w-3.5 h-3.5 text-[#E87924]" aria-hidden="true" />
                <span>
                  {tr(
                    'Drag sleeve aside or press ← → keys',
                    'कार्ड बाजूला ओढा किंवा ← → कळ वापरा',
                    'कार्ड बाजू खींचें या ← → कुंजी दबाएँ'
                  )}
                </span>
              </p>

              <div
                className="flex items-center gap-2"
                role="group"
                aria-label={tr('Select work sleeve', 'विकासकाम निवडा', 'विकास कार्य चुनें')}
              >
                {cards.map((card, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      data-testid={`works-deck-dot-${idx}`}
                      aria-label={t(card.title, currentLang)}
                      aria-pressed={active}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        active ? 'w-6 bg-[#E87924]' : 'w-2 bg-[#202623]/25 hover:bg-[#205940]'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
