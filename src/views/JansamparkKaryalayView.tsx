import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck
} from 'lucide-react';
import { JansamparkOfficeRecord, Lang, t } from '../data/dossier/types';
import {
  EDITABLE_OFFICE_DIRECTORY_SLOTS,
  FEATURED_JANSAMPARK_OFFICE,
  JANSAMPARK_OFFICES,
  PUBLIC_CIVIC_HELPLINES
} from '../data/dossier/jansamparkOffices';
import { GoogleMapSpot, VasaiVirarGoogleMap } from '../components/maps/VasaiVirarGoogleMap';
import { SectionHeader } from '../components/common/SectionHeader';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';

interface JansamparkKaryalayViewProps {
  currentLang: Lang;
}

export const JansamparkKaryalayView: React.FC<JansamparkKaryalayViewProps> = ({ currentLang }) => {
  const [selectedOfficeId, setSelectedOfficeId] = useState<string>(FEATURED_JANSAMPARK_OFFICE.id);
  const [districtFilter, setDistrictFilter] = useState<'all' | 'Vasai-Virar' | 'Palghar'>('all');

  const spots: GoogleMapSpot[] = useMemo(
    () =>
      JANSAMPARK_OFFICES.map((office) => ({
        id: office.id,
        title: t(office.name, currentLang),
        subtitle: `${t(office.zoneLabel, currentLang)} · PIN ${office.pinCode}`,
        description: t(office.address, currentLang),
        badge: office.isHeadOffice
          ? currentLang === 'mr'
            ? 'प्रमाणित जनसंपर्क कार्यालय'
            : 'PUBLICLY LISTED OFFICE'
          : currentLang === 'mr'
          ? 'पडताळणी प्रलंबित'
          : 'PENDING CONFIRMATION',
        lat: office.lat,
        lng: office.lng,
        mapsUrl: office.directionsUrl,
        pinVariant: office.isHeadOffice ? 'head-office' : 'warning'
      })),
    [currentLang]
  );

  const filteredSlots = useMemo(
    () =>
      districtFilter === 'all'
        ? EDITABLE_OFFICE_DIRECTORY_SLOTS
        : EDITABLE_OFFICE_DIRECTORY_SLOTS.filter((s) => s.districtScope === districtFilter),
    [districtFilter]
  );

  const handleSelectSpot = (id: string) => {
    setSelectedOfficeId(id);
  };

  return (
    <div className="w-full bg-white/60">
      {/* Banner */}
      <section className="relative overflow-hidden bg-[#FAF9F5] text-[#111827] bva-section border-b border-[#E5E7EB]">
        <AmbientMotionBackdrop variant="warm" />
        <div className="bva-container relative z-10">
          <SectionHeader
            as="h1"
            eyebrow={
              currentLang === 'mr'
                ? 'जनसंपर्क कार्यालये व नागरी हेल्पलाइन · वसई–विरार–पालघर'
                : 'PUBLIC CONTACT OFFICES & CIVIC HELPLINES · VASAI–VIRAR–PALGHAR'
            }
            title={
              currentLang === 'mr'
                ? 'जनसंपर्क कार्यालय निर्देशिका'
                : currentLang === 'hi'
                ? 'जनसंपर्क कार्यालय निर्देशिका'
                : 'Jansampark Karyalay & Regional Office Directory'
            }
            summary={
              currentLang === 'mr'
                ? 'वसई आमदार अ‍ॅड. स्नेहा दुबे पंडित जनसंपर्क कार्यालय (माणिकपूर, वसई पश्चिम) व दोन स्वतंत्र जिल्ह्यांतील १७ संपादनीय कार्यालयीन नोंदी — कोणतेही काल्पनिक पत्ते नाहीत.'
                : 'Featuring the publicly listed Vasai MLA Jansampark Karyalay (Manickpur, Vasai West) alongside 17 editable unpublished district & town office slots across Vasai-Virar and Palghar, plus separate public civic helplines.'
            }
            className="!pb-0"
          />
        </div>
      </section>

      {/* Advisory */}
      <section className="bg-white border-b border-[#E5E7EB] py-4">
        <div className="bva-container flex items-start gap-3 text-xs sm:text-sm text-[#374151]">
          <AlertTriangle className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
          <p className="leading-relaxed font-marathi">
            <strong className="text-[#111827]">
              {currentLang === 'mr' ? 'नागरिकांसाठी सूचना: ' : 'Visitor Confirmation Note: '}
            </strong>
            {currentLang === 'mr'
              ? 'प्रत्यक्ष भेटीपूर्वी कार्यालयीन वेळ व उपलब्धतेची खात्री करून घ्यावी. उर्वरित जिल्हा व शहर कार्यालये अधिकृत पुष्टी मिळेपर्यंत संपादनीय व अप्रकाशित ठेवली आहेत.'
              : 'Please confirm office hours and availability before visiting. Remaining district and town offices are kept unpublished and editable until confirmed from official circulars.'}
          </p>
        </div>
      </section>

      {/* Featured Publicly Listed Office: Adv. Sneha Dube Pandit Jansampark Karyalay */}
      <section className="bva-section bg-white border-b border-[#E5E7EB]">
        <div className="bva-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-3xl bg-[#FAF9F5] border-2 border-[#FF6B00]/28 p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono">
                <span className="text-[#B44300] font-bold uppercase tracking-wider">
                  {t(FEATURED_JANSAMPARK_OFFICE.officeType, currentLang)}
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1 text-[#0E6B45] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{currentLang === 'mr' ? 'सार्वजनिक नोंद' : 'Publicly Listed'}</span>
                </span>
              </div>

              <h2 className="text-2xl font-black text-[#111827] font-marathi leading-snug">
                {t(FEATURED_JANSAMPARK_OFFICE.name, currentLang)}
              </h2>

              <p className="text-sm text-[#374151] leading-relaxed flex items-start gap-2.5 font-marathi">
                <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0 mt-1" />
                <span>{t(FEATURED_JANSAMPARK_OFFICE.address, currentLang)}</span>
              </p>

              {FEATURED_JANSAMPARK_OFFICE.alternateOfficialAddress && (
                <p className="text-xs text-[#64748B] pl-6 font-marathi">
                  {t(FEATURED_JANSAMPARK_OFFICE.alternateOfficialAddress, currentLang)}
                </p>
              )}

              <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#E5E7EB] text-xs text-[#374151]">
                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-[#138808] shrink-0 mt-0.5" />
                  <span className="font-bold">{t(FEATURED_JANSAMPARK_OFFICE.phoneNote, currentLang)}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-[#B44300] shrink-0 mt-0.5" />
                  <span>{t(FEATURED_JANSAMPARK_OFFICE.hoursNote, currentLang)}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={FEATURED_JANSAMPARK_OFFICE.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs font-extrabold uppercase tracking-wider transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Google Maps</span>
                </a>
                {FEATURED_JANSAMPARK_OFFICE.sourceUrl && (
                  <a
                    href={FEATURED_JANSAMPARK_OFFICE.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#FF6B00] text-xs font-bold text-[#111827] transition-colors"
                  >
                    <span>snehadubepandit.com</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <VasaiVirarGoogleMap
              lang={currentLang}
              spots={spots}
              selectedId={selectedOfficeId}
              onSelectSpot={handleSelectSpot}
              heightClass="h-[420px] sm:h-[460px]"
              showQuickBar={false}
            />
          </div>
        </div>
      </section>

      {/* 17 Editable Unpublished Office Directory Slots */}
      <section className="bva-section bg-[#FAF9F5] border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono font-bold uppercase text-[#B44300]">
                17 EDITABLE UNPUBLISHED OFFICE SLOTS · ZERO INVENTED ADDRESSES
              </p>
              <h2 className="text-xl sm:text-2xl font-black text-[#111827] font-marathi">
                {currentLang === 'mr'
                  ? 'जिल्हा व तालुका कार्यालय संपादनीय यादी (पडताळणी प्रलंबित)'
                  : 'District & Town Office Slots (Pending Official Verification)'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {(['all', 'Vasai-Virar', 'Palghar'] as const).map((scope) => (
                <button
                  key={scope}
                  type="button"
                  onClick={() => setDistrictFilter(scope)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer border ${
                    districtFilter === scope
                      ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                      : 'bg-white text-[#111827] border-[#E5E7EB]'
                  }`}
                >
                  {scope === 'all' ? 'All (17)' : scope}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredSlots.map((slot) => (
              <div
                key={slot.id}
                className="rounded-xl bg-white border border-[#E5E7EB] p-4 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#FF6B00]" />
                    <h3 className="text-sm font-extrabold text-[#111827] font-marathi">
                      {t(slot.label, currentLang)}
                    </h3>
                  </div>
                  <p className="text-[11px] text-[#64748B] font-marathi">
                    {currentLang === 'mr'
                      ? 'अधिकृत पत्ता व वेळ पडताळणी प्रलंबित (संपादनीय)'
                      : 'Official street address & hours pending verification'}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${
                    slot.districtScope === 'Vasai-Virar'
                      ? 'bg-[#FFF7ED] text-[#B44300]'
                      : 'bg-[#ECFDF5] text-[#0E6B45]'
                  }`}
                >
                  {slot.districtScope}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Public Civic & Emergency Helplines (Explicitly Separated from Party Contacts) */}
      <section className="bva-section bg-white">
        <div className="bva-container space-y-6">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'शासकीय नागरी व आपत्कालीन हेल्पलाइन · पक्ष संपर्कापासून स्वतंत्र'
                : 'PUBLIC CIVIC & EMERGENCY HELPLINES · SEPARATE FROM PARTY OFFICES'
            }
            title={
              currentLang === 'mr'
                ? 'VVCMC, आपत्ती व्यवस्थापन, ११२ व मतदार हेल्पलाइन १९५०'
                : 'VVCMC, Disaster Control, 112 & Voter Helpline 1950'
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PUBLIC_CIVIC_HELPLINES.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#138808]/28 bg-[#F0FDF4]/55 p-5 flex flex-col justify-between gap-2"
              >
                <div className="space-y-1">
                  <p className="text-sm font-black text-[#111827] font-marathi">
                    {t(item.department, currentLang)}
                  </p>
                  <p className="text-xs text-[#475569] font-marathi">{t(item.note, currentLang)}</p>
                </div>
                <p className="text-lg font-mono font-black text-[#0E6B45] tabular-nums pt-2 border-t border-[#138808]/15">
                  {item.contact}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
