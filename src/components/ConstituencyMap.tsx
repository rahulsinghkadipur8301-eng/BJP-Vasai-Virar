import React, { useState } from 'react';
import { ConstituencySvgMap } from './ConstituencySvgMap';
import {
  MapPin,
  ShieldCheck,
  CheckCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Info,
  Calendar
} from 'lucide-react';

interface ConstituencyMapProps {
  currentLang: 'mr' | 'en' | 'hi';
}

interface ConstituencyDossier {
  id: '132' | '133';
  code: string;
  nameEn: string;
  nameMr: string;
  districtEn: string;
  districtMr: string;
  parliamentaryEn: string;
  parliamentaryMr: string;
  currentMlaEn: string;
  currentMlaMr: string;
  highlightsEn: string[];
  highlightsMr: string[];
  keyAreasEn: string[];
  keyAreasMr: string[];
  descriptionEn: string;
  descriptionMr: string;
  officialSources: {
    title: string;
    url: string;
    publisher: string;
  }[];
}

const CONSTITUENCIES: Record<'132' | '133', ConstituencyDossier> = {
  '132': {
    id: '132',
    code: '132-NALASOPARA',
    nameEn: '132 — Nalasopara Assembly Constituency',
    nameMr: '१३२ — नालासोपारा विधानसभा मतदारसंघ',
    districtEn: 'Palghar District, Maharashtra',
    districtMr: 'पालघर जिल्हा, महाराष्ट्र',
    parliamentaryEn: '22 — Palghar (ST) Parliamentary Constituency',
    parliamentaryMr: '२२ — पालघर (अ.ज.) लोकसभा मतदारसंघ',
    currentMlaEn: 'Rajan Balkrishna Naik (BJP · Elected Nov 2024)',
    currentMlaMr: 'राजन बाळकृष्ण नाईक (भाजप · नोव्हेंबर २०२४ विजयी आमदार)',
    highlightsEn: [
      '2024 Maharashtra Assembly Winner: Rajan Balkrishna Naik (BJP)',
      'Seed Vote Count: 1,65,113 votes (subject to final ECI verification)',
      'Victory Margin: 36,875 votes',
      'Parliamentary Segment: Part of 22-Palghar (ST) Lok Sabha'
    ],
    highlightsMr: [
      '२०२४ महाराष्ट्र विधानसभा विजयी: राजन बाळकृष्ण नाईक (भाजप)',
      'प्राप्त मते (बीज नोंद): १,६५,११३ मते (अंतिम ECI पडताळणीयोग्य)',
      'मताधिक्य: ३६,८७५ मते',
      'लोकसभा क्षेत्र: २२-पालघर (अ.ज.) लोकसभा मतदारसंघाचा भाग'
    ],
    keyAreasEn: [
      'Nalasopara East (Achole, Tulinj, Moregaon)',
      'Nalasopara West (Sopara, Nilemore, Samel Pada)',
      'Pelhar & Waliv Industrial MSME Sector',
      'Virar East (Phoolpada, Manvelpada, Chandansar)',
      'Bilalpada & Dhaniv Baug'
    ],
    keyAreasMr: [
      'नालासोपारा पूर्व (आचोळे, तुळिंज, मोरेगाव)',
      'नालासोपारा पश्चिम (सोपारा, निळेमोरे, सामेळ पाडा)',
      'पेल्हार व वालीव औद्योगिक पट्टा',
      'विरार पूर्व (फूलपाडा, मनवेलपाडा, चंदनसार)',
      'बिलालपाडा व धानीव बाग'
    ],
    descriptionEn:
      '132-Nalasopara encompasses the rapidly growing suburban corridor of Nalasopara and Virar East in Palghar district. In the November 2024 Maharashtra Assembly Election, Rajan Balkrishna Naik (BJP) won the constituency.',
    descriptionMr:
      '१३२-नालासोपारा मतदारसंघ हा पालघर जिल्ह्यातील नालासोपारा व विरार पूर्वचा दाट लोकवस्तीचा नागरी पट्टा आहे. नोव्हेंबर २०२४ च्या महाराष्ट्र विधानसभा निवडणुकीत राजन बाळकृष्ण नाईक (भाजप) येथून विजयी झाले.',
    officialSources: [
      {
        title: 'Election Commission of India Results Portal',
        url: 'https://results.eci.gov.in/',
        publisher: 'Election Commission of India'
      },
      {
        title: 'Palghar District People’s Representatives Directory',
        url: 'https://palghar.gov.in/en/peoples-representative/',
        publisher: 'District Administration Palghar'
      },
      {
        title: 'CEO Maharashtra Election Maps Portal',
        url: 'https://ceoelection.maharashtra.gov.in/SearchInfo/maps.aspx',
        publisher: 'Chief Electoral Officer, Maharashtra'
      }
    ]
  },
  '133': {
    id: '133',
    code: '133-VASAI',
    nameEn: '133 — Vasai Assembly Constituency',
    nameMr: '१३३ — वसई विधानसभा मतदारसंघ',
    districtEn: 'Palghar District, Maharashtra',
    districtMr: 'पालघर जिल्हा, महाराष्ट्र',
    parliamentaryEn: '22 — Palghar (ST) Parliamentary Constituency',
    parliamentaryMr: '२२ — पालघर (अ.ज.) लोकसभा मतदारसंघ',
    currentMlaEn: 'Adv. Sneha Dube Pandit (BJP · Elected Nov 2024)',
    currentMlaMr: 'अ‍ॅड. स्नेहा दुबे पंडित (भाजप · नोव्हेंबर २०२४ विजयी आमदार)',
    highlightsEn: [
      '2024 Maharashtra Assembly Winner: Adv. Sneha Dube Pandit (BJP)',
      'Seed Vote Count: 77,553 votes (subject to final ECI verification)',
      'Victory Margin: 3,153 votes',
      'Public Contact Office: Navyug Nagar, Manickpur, Vasai West (Inaugurated 16 June 2025)'
    ],
    highlightsMr: [
      '२०२४ महाराष्ट्र विधानसभा विजयी: अ‍ॅड. स्नेहा दुबे पंडित (भाजप)',
      'प्राप्त मते (बीज नोंद): ७७,५५३ मते (अंतिम ECI पडताळणीयोग्य)',
      'मताधिक्य: ३,१५३ मते',
      'जनसंपर्क कार्यालय: नवयुग नगर, माणिकपूर, वसई पश्चिम (उद्घाटन: १६ जून २०२५)'
    ],
    keyAreasEn: [
      'Vasai West (Manickpur, Papdy, Stella, Chulne)',
      'Historic Vasai Fort & Coastal Fisherfolk Belt',
      'Arnala, Agashi & Bhuigaon Coastal Villages',
      'Naigaon West (Juchandra, Umelman)',
      'Giriz & Agashi Green Belt'
    ],
    keyAreasMr: [
      'वसई पश्चिम (माणिकपूर, पापडी, स्टेला, चुळणे)',
      'ऐतिहासिक वसई किल्ला व सागरी पट्टा',
      'अर्नाळा, आगाशी व भुईगाव सागरी परिसर',
      'नायगाव पश्चिम (जुचंद्र, उमेळमान)',
      'गिरीज व आगाशी बागायती हरित पट्टा'
    ],
    descriptionEn:
      '133-Vasai represents the historic coastal, heritage, and residential belt of Vasai and Naigaon in Palghar district. In November 2024, Adv. Sneha Dube Pandit (BJP) was elected as Member of Legislative Assembly.',
    descriptionMr:
      '१३३-वसई मतदारसंघ हा पालघर जिल्ह्यातील ऐतिहासिक, सांस्कृतिक व सागरी पट्टा आहे. नोव्हेंबर २०२४ च्या महाराष्ट्र विधानसभा निवडणुकीत अ‍ॅड. स्नेहा दुबे पंडित (भाजप) येथून विजयी झाल्या.',
    officialSources: [
      {
        title: 'Election Commission of India Results Portal',
        url: 'https://results.eci.gov.in/',
        publisher: 'Election Commission of India'
      },
      {
        title: 'Palghar District Representatives Official Directory',
        url: 'https://palghar.gov.in/en/peoples-representative/',
        publisher: 'District Administration Palghar'
      },
      {
        title: 'CEO Maharashtra Assembly Constituencies (PDF)',
        url: 'https://ceoelection.maharashtra.gov.in/Downloads/PDF/ACs.pdf',
        publisher: 'Chief Electoral Officer, Maharashtra'
      }
    ]
  }
};

export const ConstituencyMap: React.FC<ConstituencyMapProps> = ({ currentLang }) => {
  const [selectedId, setSelectedId] = useState<'132' | '133'>('132');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isSourcesOpen, setIsSourcesOpen] = useState(false);

  const data = CONSTITUENCIES[selectedId];

  return (
    <section id="constituencies" className="relative w-full bg-white bva-section border-b border-[#E5E7EB] scroll-mt-20">
      <div className="bva-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#E5E7EB] gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#B44300] uppercase tracking-widest mb-1">
              <span className="w-2 h-2 rounded-full bg-[#FF6B00]" />
              <span>{currentLang === 'mr' ? 'विधानसभा मतदारसंघ संदर्भ' : 'ASSEMBLY CONSTITUENCY EXPLORER'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#111827] tracking-tight font-marathi">
              {currentLang === 'mr'
                ? '१३२-नालासोपारा व १३३-वसई विधानसभा मतदारसंघ'
                : '132 — Nalasopara & 133 — Vasai Constituency Reference'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-[#FAF9F5] border border-[#E5E7EB] rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setSelectedId('132')}
              aria-pressed={selectedId === '132'}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer min-h-[40px] flex items-center gap-1.5 ${
                selectedId === '132'
                  ? 'bg-[#FF6B00] text-white shadow-xs'
                  : 'text-[#374151] hover:text-[#B44300]'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>132 — Nalasopara</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedId('133')}
              aria-pressed={selectedId === '133'}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer min-h-[40px] flex items-center gap-1.5 ${
                selectedId === '133'
                  ? 'bg-[#FF6B00] text-white shadow-xs'
                  : 'text-[#374151] hover:text-[#B44300]'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>133 — Vasai</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-[#FAF9F5] rounded-2xl border border-[#E5E7EB] p-5 flex flex-col items-center justify-center relative">
            <div className="w-full mb-3 flex items-center justify-between text-[11px] font-mono px-3 py-2 bg-[#FFF7ED] border border-[#FF6B00]/25 rounded-xl text-[#B44300]">
              <span className="flex items-center gap-1.5 font-bold">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>{currentLang === 'mr' ? 'संकल्पनात्मक नकाशा (नॉन-जीआयएस)' : 'ILLUSTRATIVE SCHEMATIC MAP'}</span>
              </span>
              <a
                href="https://ceoelection.maharashtra.gov.in/SearchInfo/maps.aspx"
                target="_blank"
                rel="noopener noreferrer"
                className="underline flex items-center gap-1 font-semibold"
              >
                <span>CEO Map</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="absolute top-16 right-7 z-20 flex flex-col gap-1 bg-white p-1 rounded-xl border border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setZoomLevel((p) => Math.min(p + 0.2, 1.6))}
                className="p-1.5 text-[#374151] hover:text-[#FF6B00] rounded-lg cursor-pointer"
                aria-label="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel((p) => Math.max(p - 0.2, 0.85))}
                className="p-1.5 text-[#374151] hover:text-[#FF6B00] rounded-lg cursor-pointer"
                aria-label="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="p-1.5 text-[#374151] hover:text-[#FF6B00] rounded-lg cursor-pointer"
                aria-label="Reset Zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div
              className="w-full max-w-sm py-4 transition-transform duration-300 flex items-center justify-center overflow-hidden"
              style={{ transform: `scale(${zoomLevel})` }}
            >
              <ConstituencySvgMap
                className="w-full h-auto drop-shadow-md"
                activeConstituency={selectedId}
                onSelectConstituency={(id) => setSelectedId(id as '132' | '133')}
                interactive={true}
                silhouetteColor="#B44300"
                accentColor="#138808"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-1 rounded-md bg-[#FFF7ED] border border-[#FF6B00]/30 text-[#B44300] text-xs font-mono font-bold">
                  {data.code}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-[#FAF9F5] border border-[#E5E7EB] text-[#374151] text-xs font-mono">
                  {currentLang === 'mr' ? data.parliamentaryMr : data.parliamentaryEn}
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-[#111827] font-marathi leading-tight">
                {currentLang === 'mr' ? data.nameMr : data.nameEn}
              </h3>
              <p className="text-xs text-[#64748B] font-mono mt-0.5">
                {currentLang === 'mr' ? data.districtMr : data.districtEn}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FFF7ED] border border-[#FF6B00]/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#B44300] uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{currentLang === 'mr' ? '२०२४ विधानसभा प्रतिनिधित्व' : '2024 ASSEMBLY REPRESENTATION'}</span>
                </span>
                <span className="text-[10px] font-mono font-bold text-[#0E6B45]">BJP · 2024</span>
              </div>
              <p className="text-sm font-black text-[#111827] font-marathi">
                {currentLang === 'mr' ? data.currentMlaMr : data.currentMlaEn}
              </p>
              <ul className="space-y-1 text-xs text-[#374151] pt-1">
                {(currentLang === 'mr' ? data.highlightsMr : data.highlightsEn).map((term, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 font-marathi">
                    <CheckCircle className="w-3.5 h-3.5 text-[#138808] shrink-0 mt-0.5" />
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-xs sm:text-sm text-[#374151] leading-relaxed font-marathi">
              {currentLang === 'mr' ? data.descriptionMr : data.descriptionEn}
            </p>

            <div>
              <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider mb-2 font-mono">
                {currentLang === 'mr' ? 'प्रमुख भाग व उपनगरे:' : 'Key Localities:'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(currentLang === 'mr' ? data.keyAreasMr : data.keyAreasEn).map((area, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF9F5] border border-[#E5E7EB] text-xs text-[#111827] font-medium font-marathi"
                  >
                    <MapPin className="w-3 h-3 text-[#FF6B00]" />
                    <span>{area}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setIsSourcesOpen(!isSourcesOpen)}
                className="w-full flex items-center justify-between py-2 text-xs font-bold text-[#B44300] cursor-pointer"
                aria-expanded={isSourcesOpen}
              >
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#138808]" />
                  <span>{currentLang === 'mr' ? 'अधिकृत शासकीय संदर्भ पहा' : 'View Official ECI & District Sources'}</span>
                </span>
                {isSourcesOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {isSourcesOpen && (
                <div className="mt-2 p-3 bg-[#FAF9F5] rounded-xl border border-[#E5E7EB] space-y-2 text-xs">
                  {data.officialSources.map((src, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2 py-1 border-b border-[#E5E7EB] last:border-0">
                      <div>
                        <p className="font-bold text-[#111827]">{src.title}</p>
                        <p className="text-[10px] text-[#64748B] font-mono">Publisher: {src.publisher}</p>
                      </div>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded bg-[#FF6B00] text-white text-[11px] font-bold flex items-center gap-1 shrink-0"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
