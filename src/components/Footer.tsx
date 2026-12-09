import React from 'react';
import { ArrowUp, ExternalLink, ShieldAlert } from 'lucide-react';
import { BjpEmblem } from './BvaEmblem';
import { ExpandableDisclosure } from './common/ExpandableDisclosure';
import { Lang, RouteId, t } from '../data/dossier/types';

interface FooterProps {
  currentLang: Lang;
  onNavigate: (route: RouteId, subTab?: string, originSectionId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ currentLang, onNavigate }) => {
  const navColumns: { label: { mr: string; en: string; hi: string }; route: RouteId; subTab?: string }[] = [
    { label: { mr: 'मुख्यपृष्ठ', en: 'Home', hi: 'मुख्य पृष्ठ' }, route: 'home' },
    { label: { mr: 'भाजप परिचय व इतिहास', en: 'About BJP & History', hi: 'भाजपा परिचय एवं इतिहास' }, route: 'about' },
    { label: { mr: 'नेतृत्व व ४३ नगरसेवक', en: 'Leadership & Corporators', hi: 'नेतृत्व एवं पार्षद' }, route: 'leadership' },
    { label: { mr: 'जिल्हा संघटना', en: 'District Organisations', hi: 'जिला संगठन' }, route: 'organisation' },
    { label: { mr: 'निवडणूक अभिलेख', en: 'Election Records', hi: 'चुनाव अभिलेख' }, route: 'elections' },
    { label: { mr: 'विकास व पायाभूत प्रकल्प', en: 'Regional Infrastructure', hi: 'क्षेत्रीय अवसंरचना' }, route: 'development' },
    { label: { mr: 'शासकीय योजना व उपक्रम', en: 'Government Schemes', hi: 'सरकारी योजनाएँ' }, route: 'work' },
    { label: { mr: 'जनसंपर्क कार्यालये', en: 'Jansampark Offices', hi: 'जनसंपर्क कार्यालय' }, route: 'jansampark-karyalay' },
    { label: { mr: 'वसई–विरार नकाशा', en: 'Explore Vasai–Virar', hi: 'वसई–विरार मानचित्र' }, route: 'explore' },
    { label: { mr: 'संपर्क, हेल्पलाइन व FAQ', en: 'Contact, Helplines & Legal', hi: 'संपर्क, हेल्पलाइन व FAQ' }, route: 'contact' }
  ];

  const officialPortals = [
    { label: 'Bharatiya Janata Party (Official)', url: 'https://www.bjp.org/' },
    { label: 'BJP Maharashtra (Official)', url: 'https://mahabjp.org/' },
    { label: 'Election Commission of India', url: 'https://www.eci.gov.in/' },
    { label: 'State Election Commission, Maharashtra', url: 'https://mahasec.maharashtra.gov.in/' },
    { label: 'VVCMC Official Municipal Portal', url: 'https://vvcmc.in/' },
    { label: 'Palghar District Administration', url: 'https://palghar.gov.in/' },
    { label: 'MMRDA Official Portal', url: 'https://mmrda.maharashtra.gov.in/' }
  ];

  return (
    <footer className="relative z-10 w-full bg-[#F5F2EA]/94 backdrop-blur-xs text-[#111827] pt-12 sm:pt-14 pb-28 md:pb-12 border-t border-[#E5E7EB] overflow-hidden">
      {/* Saffron · Gold · Lotus Green Top Hairline */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#FF6B00] via-[#D4A000] to-[#138808]"
      />

      <div className="bva-container relative z-10">
        {/* Non-Official Portal Transparency Notice */}
        <div className="mb-8 rounded-2xl bg-white border border-[#FF6B00]/30 p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[#B44300] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs sm:text-[13px] text-[#334155] leading-relaxed font-marathi">
            <strong className="text-[#111827]">
              {currentLang === 'mr'
                ? 'स्वतंत्र जनमाहिती पोर्टल प्रकटीकरण: '
                : currentLang === 'hi'
                ? 'स्वतंत्र जनसूचना पोर्टल प्रकटीकरण: '
                : 'Independent Regional Information Portal Disclosure: '}
            </strong>
            {currentLang === 'mr'
              ? 'हे संकेतस्थळ वसई–विरार आणि पालघर प्रदेशासाठी तयार केलेले बहुभाषिक संशोधन व जनमाहिती डिजिटल व्यासपीठ आहे. भाजपच्या औपचारिक अधिकृततेशिवाय हे अधिकृत पक्ष संकेतस्थळ असल्याचा दावा करत नाही. अधिकृत सदस्यत्व व पक्ष घोषणा केवळ bjp.org व mahabjp.org वरूनच सत्यापित कराव्यात.'
              : currentLang === 'hi'
              ? 'यह वेबसाइट वसई–विरार और पालघर क्षेत्र के लिए तैयार एक बहुभाषी अनुसंधान एवं जनसूचना मंच है। भाजपा की औपचारिक स्वीकृति के बिना यह आधिकारिक पार्टी वेबसाइट होने का दावा नहीं करती। आधिकारिक सदस्यता एवं घोषणाओं के लिए bjp.org और mahabjp.org देखें।'
              : 'This website is a multilingual regional public-information portal for Vasai–Virar and Palghar. Unless formally authorized by BJP leadership, it does not claim official party authorization. For official party enrolment and notices, always refer to bjp.org and mahabjp.org.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 pb-10 border-b border-[#E5E7EB]">
          {/* Column 1: Identity */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <BjpEmblem size={46} />
              <div>
                <p className="text-lg font-black text-[#111827] font-marathi leading-tight">
                  {currentLang === 'hi'
                    ? 'भारतीय जनता पार्टी – वसई विरार पालघर'
                    : 'भारतीय जनता पक्ष – वसई विरार पालघर'}
                </p>
                <p className="text-[11px] font-black text-[#B44300] tracking-wider uppercase font-display">
                  BJP VASAI VIRAR PALGHAR
                </p>
                <p className="text-[11px] font-bold text-[#0E6B45] font-marathi">
                  {currentLang === 'mr'
                    ? 'नेतृत्व • संघटना • जनमाहिती'
                    : currentLang === 'hi'
                    ? 'नेतृत्व • संगठन • जनसूचना'
                    : 'Leadership • Organisation • Public Information'}
                </p>
              </div>
            </div>

            <p className="text-[14px] text-[#334155] leading-relaxed max-w-md font-marathi">
              {currentLang === 'mr'
                ? 'वसई, विरार, नालासोपारा आणि पालघर जिल्ह्यातील भाजप नेतृत्व, दोन स्वतंत्र जिल्हा संघटना, ४३ महापालिका नगरसेवक, निवडणूक अभिलेख, पायाभूत सुविधा प्रकल्प व शासकीय योजनांची स्रोत-आधारित माहिती.'
                : currentLang === 'hi'
                ? 'वसई, विरार, नालासोपारा और पालघर जिले में भाजपा नेतृत्व, दो स्वतंत्र जिला संगठनों, 43 नगर निगम पार्षदों, चुनाव अभिलेखों, बुनियादी ढाँचा परियोजनाओं और सरकारी योजनाओं का स्रोत-आधारित मंच।'
                : 'Source-attributed regional information covering BJP national, state and local leadership, two distinct organisational districts (Vasai-Virar & Palghar), 43 VVCMC corporators, election records, infrastructure documentation, and government schemes.'}
            </p>

            <div className="text-[12px] font-mono text-[#64748B] space-y-1">
              <p>BJP Founded: 6 April 1980 · National Party · Symbol: Lotus (कमळ)</p>
              <p>Organisational Districts: BJP Vasai–Virar &amp; BJP Palghar (Distinct Units)</p>
            </div>
          </div>

          {/* Column 2: Portal Directory */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="text-xs font-extrabold text-[#111827] tracking-wider uppercase font-display">
              {currentLang === 'mr' ? 'मुख्य विभाग' : currentLang === 'hi' ? 'प्रमुख अनुभाग' : 'Key Sections'}
            </h4>
            <ul className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-y-1 gap-x-4 text-[13px] font-semibold text-[#334155]">
              {navColumns.map((item) => (
                <li key={`${item.route}-${item.subTab || ''}`}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route, item.subTab)}
                    className="w-full hover:text-[#B44300] transition-colors cursor-pointer text-left py-2 min-h-[42px] flex items-center font-marathi"
                  >
                    {t(item.label, currentLang)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Official Party & Statutory Portals */}
          <div className="lg:col-span-3">
            <ExpandableDisclosure
              mobileOnly
              title={
                currentLang === 'mr'
                  ? 'अधिकृत पक्ष व शासकीय पोर्टल'
                  : currentLang === 'hi'
                  ? 'आधिकारिक पक्ष एवं सरकारी पोर्टल'
                  : 'Official Party & Civic Portals'
              }
              badge={`${officialPortals.length}`}
              className="md:border-0 md:bg-transparent md:shadow-none md:rounded-none"
              contentClassName="px-4 py-2 md:p-0"
              testId="footer-official-portals-disclosure"
            >
              <div className="space-y-2.5">
                <h4 className="hidden md:block text-xs font-extrabold text-[#111827] tracking-wider uppercase font-display">
                  {currentLang === 'mr'
                    ? 'अधिकृत पक्ष व शासकीय पोर्टल'
                    : currentLang === 'hi'
                    ? 'आधिकारिक पोर्टल'
                    : 'Official Portals'}
                </h4>
                <ul className="space-y-0.5 text-[13px] font-medium text-[#334155]">
                  {officialPortals.map((p) => (
                    <li key={p.url}>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 hover:text-[#B44300] transition-colors py-1.5 min-h-[38px]"
                      >
                        <span>{p.label}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-75" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </ExpandableDisclosure>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12.5px] text-[#64748B]">
          <div className="text-center sm:text-left space-y-1">
            <p className="font-semibold text-[#1E293B]">
              © {new Date().getFullYear()} BJP Vasai Virar Palghar — Regional Public Information Portal
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs">
              <button
                type="button"
                onClick={() => onNavigate('contact', 'legal')}
                className="hover:text-[#B44300] underline underline-offset-2 cursor-pointer"
              >
                {currentLang === 'mr' ? 'गोपनीयता व अटी' : currentLang === 'hi' ? 'गोपनीयता एवं शर्तें' : 'Privacy & Terms'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact', 'faq')}
                className="hover:text-[#B44300] underline underline-offset-2 cursor-pointer"
              >
                {currentLang === 'mr' ? 'नेहमीचे प्रश्न (FAQ)' : currentLang === 'hi' ? 'सामान्य प्रश्न (FAQ)' : 'FAQ & Disclaimer'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('publications')}
                className="hover:text-[#B44300] underline underline-offset-2 cursor-pointer"
              >
                {currentLang === 'mr' ? 'अधिकृत संदर्भ सूची' : currentLang === 'hi' ? 'स्रोत रजिस्ट्री' : 'Source Registry'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-[#FFF4EB] border border-[#E5E7EB] hover:border-[#FF6B00] text-[13px] font-bold text-[#111827] cursor-pointer transition-colors min-h-[44px]"
          >
            <span>{currentLang === 'mr' ? 'वर जा' : currentLang === 'hi' ? 'शीर्ष पर जाएँ' : 'Back to top'}</span>
            <ArrowUp className="w-4 h-4 text-[#FF6B00]" />
          </button>
        </div>
      </div>
    </footer>
  );
};
