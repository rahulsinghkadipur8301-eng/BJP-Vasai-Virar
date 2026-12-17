import React from 'react';
import { ArrowUp, ExternalLink, MapPin, Phone } from 'lucide-react';
import { BjpEmblem } from './BvaEmblem';
import { Lang, RouteId, t } from '../data/dossier/types';

interface FooterProps {
  currentLang: Lang;
  onSelectLang?: (lang: Lang) => void;
  onNavigate: (route: RouteId, subTab?: string, originSectionId?: string) => void;
  hideOnMobile?: boolean;
}

const OFFICIAL_PORTALS = [
  { label: 'Bharatiya Janata Party (bjp.org)', url: 'https://www.bjp.org/' },
  { label: 'BJP Maharashtra (mahabjp.org)', url: 'https://mahabjp.org/' },
  { label: 'Election Commission of India', url: 'https://www.eci.gov.in/' },
  { label: 'VVCMC Municipal Portal (vvcmc.in)', url: 'https://vvcmc.in/' },
  { label: 'Palghar District Administration', url: 'https://palghar.gov.in/' },
  { label: 'MMRDA Surya Project Portal', url: 'https://mmrda.maharashtra.gov.in/en/node/3366' }
] as const;

export const Footer: React.FC<FooterProps> = ({
  currentLang,
  onSelectLang,
  onNavigate,
  hideOnMobile = false
}) => {
  const navColumns: { label: { mr: string; en: string; hi: string }; route: RouteId; subTab?: string }[] = [
    { label: { mr: 'मुख्यपृष्ठ', en: 'Home', hi: 'मुख्य पृष्ठ' }, route: 'home' },
    { label: { mr: 'आमचे नेतृत्व', en: 'Leadership', hi: 'नेतृत्व' }, route: 'leadership' },
    { label: { mr: 'जनसंपर्क कार्यालय', en: 'Jansampark Karyalay', hi: 'जनसंपर्क कार्यालय' }, route: 'jansampark-karyalay' },
    { label: { mr: 'निवडणुका व ४३ नगरसेवक', en: 'Election Results', hi: 'चुनाव परिणाम' }, route: 'elections' },
    { label: { mr: 'विकास कामे', en: 'Development Work', hi: 'विकास कार्य' }, route: 'development' },
    { label: { mr: 'डिजिटल सदस्यत्व', en: 'Digital Membership', hi: 'डिजिटल सदस्यता' }, route: 'membership' },
    { label: { mr: 'शासकीय योजना', en: 'Government Schemes', hi: 'सरकारी योजनाएँ' }, route: 'work' },
    { label: { mr: 'बातम्या व अद्यतने', en: 'Updates & Media', hi: 'अपडेट एवं मीडिया' }, route: 'news' },
    { label: { mr: 'वसई–विरार नकाशा', en: 'Explore Region', hi: 'क्षेत्रीय मानचित्र' }, route: 'explore' },
    { label: { mr: 'संपर्क व हेल्पलाइन', en: 'Contacts & Helplines', hi: 'संपर्क एवं हेल्पलाइन' }, route: 'contact' }
  ];

  const langChoices: { code: Lang; label: string }[] = [
    { code: 'mr', label: 'मराठी' },
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिंदी' }
  ];

  return (
    <footer
      data-testid="site-footer"
      className={`${
        hideOnMobile ? 'hidden md:block' : 'block'
      } relative z-10 w-full bg-[#15253C] text-[#FAF9F6] pt-14 sm:pt-16 pb-28 md:pb-12 border-t border-[#FF9933]/35`}
    >
      {/* Saffron · Ivory · BJP Green Top Hairline */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#FF9933] via-[#FFFDF8] to-[#126B45]"
      />

      <div className="bva-container space-y-10">
        {/* Main Editorial 4-Zone Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-white/12">
          {/* Column 1: BJP Regional Identity & Publisher Attribution */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div
                data-testid="footer-color-logo"
                className="w-11 h-11 rounded-xl bg-[#FFFDF8] border border-[#FF9933]/45 p-1.5 shadow-sm flex items-center justify-center shrink-0"
              >
                <BjpEmblem variant="navbar" size={32} />
              </div>
              <div>
                <p className="text-lg font-extrabold text-[#FAF8F3] font-display leading-tight">
                  {currentLang === 'mr'
                    ? 'भाजप वसई–विरार'
                    : currentLang === 'hi'
                    ? 'भाजपा वसई–विरार'
                    : 'BJP Vasai–Virar'}
                </p>
                <p className="text-xs font-semibold text-[#C7A36C] tracking-wide">
                  {currentLang === 'mr'
                    ? 'वसई · विरार · नालासोपारा · नायगाव · पालघर'
                    : currentLang === 'hi'
                    ? 'वसई · विरार · नालासोपारा · नायगांव · पालघर'
                    : 'Vasai · Virar · Nalasopara · Naigaon · Palghar'}
                </p>
              </div>
            </div>

            <p className="text-sm text-[#D6E2DC] leading-relaxed font-marathi">
              {currentLang === 'mr'
                ? 'वसई, विरार, नालासोपारा, नायगाव आणि पालघर जिल्ह्यातील भाजप लोकप्रतिनिधी, ४३ महापालिका नगरसेवक, नोंदणीकृत विकास प्रकल्प, केंद्र व राज्य शासकीय योजना आणि स्थानिक सदस्यत्व सेवेचे प्रादेशिक जनमाहिती व्यासपीठ.'
                : currentLang === 'hi'
                ? 'वसई, विरार, नालासोपारा, नायगांव और पालघर जिले में भाजपा जनप्रतिनिधियों, 43 नगर निगम पार्षदों, प्रलेखित विकास परियोजनाओं, सरकारी योजनाओं एवं स्थानीय सदस्यता सेवा का क्षेत्रीय मंच।'
                : 'Regional public-information platform covering BJP representatives, 43 VVCMC municipal corporators, documented civic projects, Central and Maharashtra Government schemes, and local Vasai–Virar membership card services.'}
            </p>

            <div className="text-xs text-[#B6C9C0] space-y-1.5 pt-1">
              <p className="font-medium">
                {currentLang === 'mr'
                  ? 'प्रकाशक व क्षेत्रीय व्याप्ती: भाजप वसई–विरार स्थानिक संघटनात्मक युनिट (पालघर जिल्हा). राष्ट्रीय भाजप सदस्यत्वासाठी bjp.org पहा.'
                  : currentLang === 'hi'
                  ? 'प्रकाशक एवं क्षेत्रीय दायरा: भाजपा वसई–विरार स्थानीय संगठनात्मक इकाई (पालघर जिला)। राष्ट्रीय भाजपा सदस्यता हेतु bjp.org देखें।'
                  : 'Publisher & Scope: BJP Vasai–Virar local organisational portal (Palghar District). National BJP membership remains on bjp.org.'}
              </p>
            </div>

            {/* Inline Footer Language Switcher */}
            {onSelectLang && (
              <div
                translate="no"
                className="notranslate pt-2 flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Footer Language Switcher"
              >
                {langChoices.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    translate="no"
                    onClick={() => onSelectLang(opt.code)}
                    aria-pressed={currentLang === opt.code}
                    className={`notranslate px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      currentLang === opt.code
                        ? 'bg-[#F28B32] text-[#171D1A]'
                        : 'bg-white/8 text-[#D6E2DC] hover:bg-white/15'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Portal Navigation */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold text-[#C7A36C] tracking-[0.14em] uppercase font-display">
              {currentLang === 'mr' ? 'विभाग सूची' : currentLang === 'hi' ? 'प्रमुख अनुभाग' : 'Navigation'}
            </h3>
            <ul className="grid grid-cols-1 gap-y-1 text-sm text-[#E4ECE8]">
              {navColumns.map((item) => (
                <li key={`${item.route}-${item.subTab || ''}`}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route, item.subTab)}
                    className="hover:text-[#F28B32] transition-colors cursor-pointer text-left py-1.5 inline-flex items-center font-marathi"
                  >
                    {t(item.label, currentLang)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Offices & Verified Public Contact */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold text-[#C7A36C] tracking-[0.14em] uppercase font-display">
              {currentLang === 'mr' ? 'जनसंपर्क कार्यालय' : currentLang === 'hi' ? 'जनसंपर्क कार्यालय' : 'Public Office'}
            </h3>
            <div className="space-y-3 text-sm text-[#D6E2DC]">
              <div className="space-y-1">
                <p className="font-bold text-[#FAF8F3]">
                  {currentLang === 'mr'
                    ? 'आ. स्नेहा दुबे पंडित कार्यालय'
                    : currentLang === 'hi'
                    ? 'विधायक स्नेहा दुबे पंडित कार्यालय'
                    : 'MLA Sneha Dube Pandit Office'}
                </p>
                <p className="text-xs leading-relaxed flex items-start gap-1.5 text-[#C2D4CB]">
                  <MapPin className="w-3.5 h-3.5 text-[#C7A36C] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>60 Feet Rd, Navyug Nagar, Manickpur, Vasai West 401202</span>
                </p>
                <a
                  href="tel:+919552413555"
                  className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#F28B32] hover:underline pt-1"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>+91 9552413555</span>
                </a>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('jansampark-karyalay')}
                className="text-xs font-bold text-[#C7A36C] hover:text-[#FAF8F3] underline underline-offset-4 cursor-pointer"
              >
                {currentLang === 'mr'
                  ? 'सर्व कार्यालये व हेल्पलाइन पहा'
                  : currentLang === 'hi'
                  ? 'सभी कार्यालय व हेल्पलाइन देखें'
                  : 'View all offices & helplines'}
              </button>
            </div>
          </div>

          {/* Column 4: Official Portals */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold text-[#C7A36C] tracking-[0.14em] uppercase font-display">
              {currentLang === 'mr'
                ? 'अधिकृत शासकीय व पक्ष पोर्टल'
                : currentLang === 'hi'
                ? 'आधिकारिक पोर्टल'
                : 'Official Portals'}
            </h3>
            <ul className="space-y-1.5 text-sm text-[#D6E2DC]">
              {OFFICIAL_PORTALS.map((portal) => (
                <li key={portal.url}>
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#F28B32] transition-colors py-1 text-[13px]"
                  >
                    <span>{portal.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Legal, Source Registry & Scroll-Top Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B6C9C0]">
          <div className="text-center sm:text-left space-y-1.5">
            <p className="font-semibold text-[#FAF8F3]">
              © {new Date().getFullYear()} BJP Vasai–Virar, Palghar — Regional Public Information Portal
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1">
              <button
                type="button"
                onClick={() => onNavigate('contact', 'legal')}
                className="hover:text-[#F28B32] underline underline-offset-2 cursor-pointer"
              >
                {currentLang === 'mr' ? 'गोपनीयता धोरण' : currentLang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact', 'legal')}
                className="hover:text-[#F28B32] underline underline-offset-2 cursor-pointer"
              >
                {currentLang === 'mr' ? 'अटी व शर्ती' : currentLang === 'hi' ? 'नियम एवं शर्तें' : 'Terms & Conditions'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('publications')}
                className="hover:text-[#F28B32] underline underline-offset-2 cursor-pointer"
              >
                {currentLang === 'mr' ? 'अधिकृत संदर्भ सूची' : currentLang === 'hi' ? 'स्रोत रजिस्ट्री' : 'Source Registry'}
              </button>
              <button
                type="button"
                data-testid="footer-ops-console-link"
                onClick={() => onNavigate('ops')}
                className="hover:text-[#F28B32] underline underline-offset-2 cursor-pointer"
              >
                {currentLang === 'mr' ? 'संचालन केंद्र' : currentLang === 'hi' ? 'संचालन केंद्र' : 'Operations Console'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-xs font-bold text-[#FAF8F3] cursor-pointer transition-colors min-h-[42px]"
          >
            <span>{currentLang === 'mr' ? 'वर जा' : currentLang === 'hi' ? 'शीर्ष पर जाएँ' : 'Back to top'}</span>
            <ArrowUp className="w-4 h-4 text-[#F28B32]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
};
