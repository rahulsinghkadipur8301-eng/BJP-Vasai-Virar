import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  ChevronRight,
  Compass,
  Hammer,
  IdCard,
  Landmark,
  MapPin,
  PhoneCall,
  Search,
  Sparkles,
  Users
} from 'lucide-react';
import { PRIMARY_REGIONAL_LEADERS } from '../leadership/LeaderCard';
import { FEATURED_REPRESENTATIVE_OFFICES } from '../../data/dossier/bjpOfficesV2';
import { PUBLIC_CIVIC_HELPLINES } from '../../data/dossier/jansamparkOffices';
import { MAHARASHTRA_GOVERNMENT_SCHEMES, NATIONAL_GOVERNMENT_SCHEMES } from '../../data/dossier/schemesV2';
import { Lang, RouteId, t } from '../../data/dossier/types';

interface MobileAppHomeViewProps {
  currentLang: Lang;
  onNavigate: (route: RouteId, subTab?: string, sourceSectionId?: string) => void;
}

/**
 * Native Mobile App Home Screen (< 768px):
 * Keeps every BJP Vasai–Virar–Palghar module right on the mobile home screen
 * in crisp app-style quick-launch tiles, horizontal carousels, and direct-open cards —
 * every tap opens its dedicated page view instead of scrolling a long wall.
 */
export const MobileAppHomeView: React.FC<MobileAppHomeViewProps> = ({
  currentLang,
  onNavigate
}) => {
  const tr = (en: string, mr: string, hi: string) =>
    currentLang === 'mr' ? mr : currentLang === 'hi' ? hi : en;

  const quickApps: Array<{
    id: string;
    label: string;
    route: RouteId;
    subTab?: string;
    icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
    tint: string;
    iconColor: string;
  }> = [
    {
      id: 'leaders',
      label: tr('Leaders', 'नेतृत्व', 'नेतृत्व'),
      route: 'leadership',
      icon: Users,
      tint: 'bg-[#FFF3E5] border-[#F6D3AE]',
      iconColor: 'text-[#D4620E]'
    },
    {
      id: 'offices',
      label: tr('Offices', 'कार्यालये', 'कार्यालय'),
      route: 'jansampark-karyalay',
      icon: MapPin,
      tint: 'bg-[#E9F6EF] border-[#BBE0CC]',
      iconColor: 'text-[#126B45]'
    },
    {
      id: 'corporators',
      label: tr('43 Wards', '४३ प्रभाग', '43 पार्षद'),
      route: 'elections',
      subTab: 'nagarsevaks',
      icon: Building2,
      tint: 'bg-[#EFF3FA] border-[#CAD7EC]',
      iconColor: 'text-[#1C4D8C]'
    },
    {
      id: 'card',
      label: tr('ID Card', 'ओळखपत्र', 'आईडी कार्ड'),
      route: 'membership',
      icon: IdCard,
      tint: 'bg-[#FFF1DF] border-[#F2C792]',
      iconColor: 'text-[#B8520A]'
    },
    {
      id: 'work',
      label: tr('Projects', 'विकास कामे', 'प्रकल्प'),
      route: 'development',
      icon: Hammer,
      tint: 'bg-[#EAF5EF] border-[#C1DFCF]',
      iconColor: 'text-[#0E5E38]'
    },
    {
      id: 'schemes',
      label: tr('Schemes', 'योजना', 'योजनाएँ'),
      route: 'work',
      icon: Sparkles,
      tint: 'bg-[#FEF6E6] border-[#EED6A5]',
      iconColor: 'text-[#A86209]'
    },
    {
      id: 'explore',
      label: tr('Region Map', 'नकाशा', 'मानचित्र'),
      route: 'explore',
      icon: Compass,
      tint: 'bg-[#EEF6F4] border-[#C3E0D8]',
      iconColor: 'text-[#116453]'
    },
    {
      id: 'helplines',
      label: tr('Helplines', 'हेल्पलाइन', 'हेल्पलाइन'),
      route: 'contact',
      icon: PhoneCall,
      tint: 'bg-[#FCEEEB] border-[#F1CBC3]',
      iconColor: 'text-[#B63E28]'
    }
  ];

  return (
    <div data-testid="mobile-app-home" className="md:hidden bva-container py-4 space-y-5">
      {/* 1. NATIVE APP QUICK-LAUNCH GRID (4x2) */}
      <section aria-label={tr('Quick Services', 'त्वरित सेवा', 'त्वरित सेवाएँ')}>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="font-display text-sm font-extrabold text-[#15191D] tracking-tight">
            {tr('Quick Services', 'त्वरित सेवा', 'त्वरित सेवाएँ')}
          </h2>
          <span className="text-[10.5px] font-bold text-[#126B45]">
            {tr('Tap to open', 'थेट उघडा', 'सीधे खोलें')}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {quickApps.map((app) => {
            const Icon = app.icon;
            return (
              <button
                key={app.id}
                type="button"
                data-testid={`mobile-quick-${app.id}`}
                onClick={() => onNavigate(app.route, app.subTab)}
                className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-1 rounded-2xl bg-[#FFFDF8]/92 backdrop-blur-md border border-[#E6DFD3] shadow-xs active:scale-[0.96] transition-transform cursor-pointer"
              >
                <span
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center ${app.tint}`}
                >
                  <Icon className={`w-5 h-5 ${app.iconColor}`} aria-hidden={true} />
                </span>
                <span className="text-[10.5px] font-bold text-[#1E242B] leading-tight text-center truncate max-w-full">
                  {app.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. DIGITAL MEMBERSHIP CARD APP BANNER */}
      <section aria-label={tr('Digital Membership Card', 'डिजिटल सदस्यत्व ओळखपत्र', 'डिजिटल सदस्यता कार्ड')}>
        <div className="rounded-3xl bg-gradient-to-br from-[#104932] via-[#126B45] to-[#0D3C2A] p-4 text-[#FFFDF8] shadow-[0_14px_30px_-14px_rgba(16,73,50,0.55)] border border-[#FF9933]/35">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#FFBE78]">
                {tr('BJP Vasai–Virar Local Card', 'भाजप वसई–विरार ओळखपत्र', 'भाजपा वसई–विरार पहचान पत्र')}
              </p>
              <h2 className="font-display text-base font-extrabold leading-snug">
                {tr(
                  'Issue or Verify Your Digital Membership Card',
                  'तुमचे डिजिटल सदस्यत्व ओळखपत्र तयार करा किंवा तपासा',
                  'अपना डिजिटल सदस्यता कार्ड बनाएँ या सत्यापित करें'
                )}
              </h2>
            </div>
            <span className="w-10 h-10 rounded-2xl bg-white/12 border border-white/18 flex items-center justify-center shrink-0">
              <IdCard className="w-5 h-5 text-[#FF9933]" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="mobile-app-card-register"
              onClick={() => onNavigate('membership')}
              className="min-h-[40px] px-3 py-2 rounded-xl bg-gradient-to-r from-[#FF9933] to-[#F08624] text-[#15191D] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
            >
              <span>{tr('Create Card', 'नवीन कार्ड', 'नया कार्ड')}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="mobile-app-card-lookup"
              onClick={() => onNavigate('membership', 'lookup')}
              className="min-h-[40px] px-3 py-2 rounded-xl bg-white/14 hover:bg-white/20 border border-white/25 text-[#FFFDF8] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
            >
              <Search className="w-3.5 h-3.5 text-[#FFBE78]" aria-hidden="true" />
              <span>{tr('Find Saved Card', 'कार्ड शोधा', 'कार्ड खोजें')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. REGIONAL ELECTED LEADERSHIP HORIZONTAL APP CAROUSEL */}
      <section aria-label={tr('Regional Elected Leadership', 'आमचे लोकप्रतिनिधी नेतृत्व', 'हमारा क्षेत्रीय नेतृत्व')}>
        <div className="flex items-center justify-between mb-2.5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#B8520A]">
              {tr('Elected Representatives', 'लोकप्रतिनिधी', 'जनप्रतिनिधि')}
            </p>
            <h2 className="font-display text-base font-extrabold text-[#15191D]">
              {tr('Regional Leadership', 'प्रादेशिक नेतृत्व', 'क्षेत्रीय नेतृत्व')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('leadership')}
            className="text-xs font-bold text-[#126B45] inline-flex items-center gap-0.5 cursor-pointer"
          >
            <span>{tr('View All', 'सर्व पहा', 'सभी देखें')}</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory -mx-4 px-4">
          {PRIMARY_REGIONAL_LEADERS.map((leader) => (
            <button
              key={leader.id}
              type="button"
              onClick={() => onNavigate('leadership', leader.id)}
              className="snap-start shrink-0 w-[232px] text-left rounded-2xl bg-[#FFFDF8]/95 backdrop-blur-md border border-[#E6DFD3] overflow-hidden shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
            >
              <div
                className={`relative h-[195px] overflow-hidden border-b border-[#E6DFD3] ${
                  leader.portraitFrameClass || 'bg-gradient-to-b from-[#FAF5EC] via-[#F4EBDC] to-[#EAE0CE]'
                }`}
              >
                <img
                  src={leader.portraitSrc}
                  alt={t(leader.name, currentLang)}
                  loading="eager"
                  className="w-full h-full object-contain object-bottom pt-3 px-2"
                />
                <span className="absolute bottom-2 left-2 right-2 px-2 py-1 rounded-lg bg-[#FFFDF8]/94 text-[10px] font-bold text-[#15191D] truncate">
                  {t(leader.constituency, currentLang)}
                </span>
              </div>
              <div className="p-3 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#126B45] truncate">
                  {t(leader.role, currentLang)}
                </p>
                <p className="font-display text-sm font-extrabold text-[#15191D] truncate">
                  {t(leader.name, currentLang)}
                </p>
                <p className="text-[11px] text-[#58626B] line-clamp-2 leading-snug">
                  {t(leader.summary, currentLang)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. FEATURED JAN SAMPARK OFFICES (3 PRIMARY + OPEN FULL DIRECTORY PAGE) */}
      <section aria-label={tr('BJP Offices', 'भाजप कार्यालये', 'भाजपा कार्यालय')}>
        <div className="flex items-center justify-between mb-2.5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#126B45]">
              {tr('Public Contact Kendras', 'जनसंपर्क केंद्रे', 'जनसंपर्क केंद्र')}
            </p>
            <h2 className="font-display text-base font-extrabold text-[#15191D]">
              {tr('BJP Offices', 'भाजप कार्यालये', 'भाजपा कार्यालय')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('jansampark-karyalay')}
            className="text-xs font-bold text-[#B8520A] inline-flex items-center gap-0.5 cursor-pointer"
          >
            <span>{tr('All 20 Offices', 'सर्व २० कार्यालये', 'सभी 20 कार्यालय')}</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2">
          {FEATURED_REPRESENTATIVE_OFFICES.map((office) => (
            <button
              key={office.id}
              type="button"
              onClick={() => onNavigate('jansampark-karyalay')}
              className="w-full text-left rounded-2xl bg-[#FFFDF8]/95 backdrop-blur-md border border-[#E6DFD3] p-3 flex items-center justify-between gap-3 shadow-xs active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FFF4E8] border border-[#F5D0A6] flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-[#D4620E]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#15191D] truncate">
                    {t(office.title, currentLang)}
                  </p>
                  <p className="text-[11px] text-[#58626B] line-clamp-1 mt-0.5">
                    {t(office.address, currentLang)}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#58626B] shrink-0" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      {/* 5. ELECTIONS & MANDATE SNAPSHOT CARD */}
      <section aria-label={tr('Electoral Mandate', 'निवडणूक निकाल', 'चुनाव परिणाम')}>
        <div className="rounded-2xl bg-[#FFFDF8]/95 backdrop-blur-md border border-[#E6DFD3] p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#E87722]" aria-hidden="true" />
              <h2 className="font-display text-sm font-extrabold text-[#15191D]">
                {tr('Elections & 43 Corporators', 'निवडणुका व ४३ नगरसेवक', 'चुनाव एवं 43 पार्षद')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('elections')}
              className="text-xs font-bold text-[#126B45] inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>{tr('Open', 'उघडा', 'खोलें')}</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-[#FAF6EE] border border-[#EAE1D2] p-2.5">
              <p className="text-[10px] font-bold text-[#58626B]">22-Palghar (2024)</p>
              <p className="font-display text-sm font-extrabold text-[#15191D] mt-0.5">
                {tr('MP Dr. H. Savara', 'खा. डॉ. हे. सावरा', 'सांसद डॉ. हे. सावरा')}
              </p>
            </div>
            <div className="rounded-xl bg-[#FAF6EE] border border-[#EAE1D2] p-2.5">
              <p className="text-[10px] font-bold text-[#58626B]">VVCMC (Jan 2026)</p>
              <p className="font-display text-sm font-extrabold text-[#126B45] mt-0.5">
                {tr('43 BJP Corporators', '४३ भाजप नगरसेवक', '43 भाजपा पार्षद')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onNavigate('elections')}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFF4E8] border border-[#F5D0A6] text-[#B8520A] text-xs font-bold cursor-pointer"
            >
              {tr('Results & 3D Lotus', 'निकाल व 3D कमळ', 'परिणाम व 3D कमल')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('elections', 'nagarsevaks')}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EAF5EF] border border-[#BFE0CE] text-[#126B45] text-xs font-bold cursor-pointer"
            >
              {tr('43 Corporator List', '४३ नगरसेवक यादी', '43 पार्षद सूची')}
            </button>
          </div>
        </div>
      </section>

      {/* 6. DEVELOPMENT & GOVERNMENT SCHEMES DUAL APP CARDS */}
      <section aria-label={tr('Work & Government Schemes', 'विकास व शासकीय योजना', 'विकास एवं सरकारी योजनाएँ')}>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('development')}
            className="text-left rounded-2xl bg-[#FFFDF8]/95 backdrop-blur-md border border-[#E6DFD3] p-3.5 shadow-xs space-y-2 active:scale-[0.98] cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-[#EAF5EF] border border-[#C1DFCF] flex items-center justify-center">
              <Hammer className="w-4 h-4 text-[#126B45]" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-extrabold text-[#15191D] leading-tight">
                {tr('Development Work', 'विकास प्रकल्प', 'विकास प्रकल्प')}
              </p>
              <p className="text-[11px] text-[#58626B] mt-0.5 leading-snug">
                {tr('Water, rail, roads & civic upgrades', 'पाणी, रेल्वे, रस्ते व नागरी कामे', 'जल, रेल, सड़क व नागरिक कार्य')}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#126B45]">
              <span>{tr('Explore', 'पहा', 'देखें')}</span>
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('work')}
            className="text-left rounded-2xl bg-[#FFFDF8]/95 backdrop-blur-md border border-[#E6DFD3] p-3.5 shadow-xs space-y-2 active:scale-[0.98] cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-[#FFF3E5] border border-[#F5D0A6] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#D4620E]" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-extrabold text-[#15191D] leading-tight">
                {tr('Govt Schemes', 'शासकीय योजना', 'सरकारी योजनाएँ')}
              </p>
              <p className="text-[11px] text-[#58626B] mt-0.5 leading-snug">
                {tr(
                  `${NATIONAL_GOVERNMENT_SCHEMES.length} Central + ${MAHARASHTRA_GOVERNMENT_SCHEMES.length} State schemes`,
                  `${NATIONAL_GOVERNMENT_SCHEMES.length} केंद्रीय + ${MAHARASHTRA_GOVERNMENT_SCHEMES.length} राज्य योजना`,
                  `${NATIONAL_GOVERNMENT_SCHEMES.length} केंद्रीय + ${MAHARASHTRA_GOVERNMENT_SCHEMES.length} राज्य योजनाएँ`
                )}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B8520A]">
              <span>{tr('Browse All', 'सर्व योजना', 'सभी योजनाएँ')}</span>
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>

      {/* 7. CIVIC HELPLINES COMPACT APP LIST */}
      <section aria-label={tr('Civic Helplines', 'नागरी हेल्पलाइन', 'नागरिक हेल्पलाइन')}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display text-sm font-extrabold text-[#15191D] flex items-center gap-1.5">
            <Landmark className="w-4 h-4 text-[#126B45]" aria-hidden="true" />
            <span>{tr('Civic Helplines', 'नागरी हेल्पलाइन', 'नागरिक हेल्पलाइन')}</span>
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('publications')}
            className="text-[11px] font-bold text-[#126B45] inline-flex items-center gap-1 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tr('Sources', 'स्रोत', 'स्रोत')}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {PUBLIC_CIVIC_HELPLINES.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-[#FFFDF8]/95 backdrop-blur-md border border-[#E6DFD3] p-3 flex flex-col justify-between gap-1.5"
            >
              <p className="text-[11px] font-bold text-[#15191D] leading-snug line-clamp-2">
                {t(item.department, currentLang)}
              </p>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-extrabold text-[#126B45]">
                <PhoneCall className="w-3 h-3 shrink-0" aria-hidden="true" />
                {item.contact}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
