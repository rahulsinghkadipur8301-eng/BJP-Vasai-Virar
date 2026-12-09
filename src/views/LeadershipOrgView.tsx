import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Info,
  Landmark,
  Phone,
  ShieldAlert,
  Users
} from 'lucide-react';
import { LeaderPortraitFrame } from '../components/leadership/LeaderPortraitFrame';
import { NagarsevakDirectory } from '../components/leadership/NagarsevakDirectory';
import { SectionHeader } from '../components/common/SectionHeader';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';
import {
  CautionNoteBox,
  EditorialAttributionLine,
  SourcesDrawer
} from '../components/common/SourceAttribution';
import { Lang, RouteId, t } from '../data/dossier/types';
import {
  BJP_CELL_CATEGORIES,
  BJP_MORCHAS,
  NATIONAL_STATE_LEADERS,
  PALGHAR_DISTRICT_COMMITTEE_SLOTS,
  PENDING_LOCAL_LEADERS,
  PRINCIPAL_LEADERS,
  VASAI_VIRAR_DISTRICT_COMMITTEE
} from '../data/dossier/leadersDossier';
import {
  CONTENT_COLLECTION_CHECKLIST,
  ORGANISATION_STRUCTURE
} from '../data/dossier/partyAndHistory';

interface LeadershipOrgViewProps {
  currentLang: Lang;
  mode?: 'leadership' | 'organisation';
  initialLeaderId?: string;
  onNavigate?: (route: RouteId, subTab?: string, originSectionId?: string) => void;
}

export const LeadershipOrgView: React.FC<LeadershipOrgViewProps> = ({
  currentLang,
  initialLeaderId
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialLeaderId && PRINCIPAL_LEADERS.some((l) => l.id === initialLeaderId)
      ? initialLeaderId
      : PRINCIPAL_LEADERS[0].id
  );
  const [districtTab, setDistrictTab] = useState<'vasai-virar' | 'palghar'>(
    initialLeaderId === 'palghar-committee' ? 'palghar' : 'vasai-virar'
  );

  useEffect(() => {
    if (initialLeaderId && PRINCIPAL_LEADERS.some((l) => l.id === initialLeaderId)) {
      setSelectedId(initialLeaderId);
    } else if (initialLeaderId === 'palghar-committee') {
      setDistrictTab('palghar');
    } else if (initialLeaderId === 'vasai-virar-committee') {
      setDistrictTab('vasai-virar');
    }
  }, [initialLeaderId]);

  const activeLeader =
    PRINCIPAL_LEADERS.find((l) => l.id === selectedId) || PRINCIPAL_LEADERS[0];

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
                ? 'नेतृत्व, लोकप्रतिनिधी व स्वतंत्र जिल्हा संघटना'
                : currentLang === 'hi'
                ? 'नेतृत्व, जनप्रतिनिधि एवं पृथक जिला संगठन'
                : 'LEADERSHIP, ELECTED REPRESENTATIVES & ORGANISATION'
            }
            title={
              currentLang === 'mr'
                ? 'राष्ट्रीय, राज्य व वसई–विरार–पालघर नेतृत्व'
                : currentLang === 'hi'
                ? 'राष्ट्रीय, राज्य एवं वसई–विरार–पालघर नेतृत्व'
                : 'National, Maharashtra & Vasai–Virar–Palghar Leadership'
            }
            summary={
              currentLang === 'mr'
                ? 'संवैधानिक लोकप्रतिनिधी (खासदार, आमदार, ४३ नगरसेवक) आणि पक्ष संघटनात्मक पदे (भाजप वसई–विरार व भाजप पालघर दोन स्वतंत्र जिल्हे) स्पष्टपणे वेगळी दाखवली आहेत.'
                : 'Constitutional elected offices (MP, 3 MLAs, 43 VVCMC Corporators) are strictly separated from party organisational posts across the two independent districts: BJP Vasai-Virar and BJP Palghar.'
            }
            className="!pb-0"
          />
        </div>
      </section>

      {/* SECTION A: NATIONAL & MAHARASHTRA LEADERSHIP */}
      <section className="bva-section bg-white border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#B44300]">
              {currentLang === 'mr' ? 'विभाग अ · राष्ट्रीय व महाराष्ट्र नेतृत्व' : 'SECTION A · NATIONAL & MAHARASHTRA LEADERSHIP'}
            </p>
            <h2 className="text-2xl font-black text-[#111827] font-marathi">
              {currentLang === 'mr'
                ? 'संवैधानिक सरकारची पदे व पक्ष संघटनात्मक नेतृत्व'
                : 'Government Offices & Party Organisational Leadership'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {NATIONAL_STATE_LEADERS.map((leader) => (
              <article
                key={leader.id}
                className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F5] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <LeaderPortraitFrame
                    leaderId={leader.id}
                    src={leader.portraitSrc}
                    alt={t(leader.name, currentLang)}
                    focalSide={
                      leader.id === 'narendra-modi'
                        ? 'left'
                        : leader.id === 'amit-shah'
                        ? 'right'
                        : 'center'
                    }
                    kicker={
                      leader.officeCategory === 'government'
                        ? currentLang === 'mr'
                          ? 'संवैधानिक पद (सरकार)'
                          : 'GOVERNMENT OFFICE'
                        : currentLang === 'mr'
                        ? 'पक्ष संघटनात्मक पद'
                        : 'PARTY ORGANISATION'
                    }
                    title={t(leader.name, currentLang)}
                    heightClass="h-60"
                    pendingLabel={
                      currentLang === 'mr' ? 'अधिकृत छायाचित्र प्रलंबित' : 'Official Portrait Pending'
                    }
                  />
                  <div className="p-5 space-y-2.5">
                    <p className="text-sm font-black text-[#B44300] font-marathi">
                      {t(leader.designation, currentLang)}
                    </p>
                    <p className="text-[11px] font-mono text-[#0E6B45]">
                      {t(leader.appointmentNote, currentLang)}
                    </p>
                    <p className="text-xs text-[#374151] leading-relaxed font-marathi">
                      {t(leader.summary, currentLang)}
                    </p>
                    {leader.verificationNote && (
                      <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-950 font-marathi">
                        {t(leader.verificationNote, currentLang)}
                      </div>
                    )}
                  </div>
                </div>
                <div className="px-5 pb-4">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#64748B] pt-2 border-t border-[#E5E7EB]">
                    <span>Verified: {leader.lastVerified}</span>
                    <a
                      href={leader.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#B44300] hover:underline"
                    >
                      <span>Official Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION B: REGIONAL LEADERS — SELECTABLE DOSSIER (7 REGIONAL LEADERS) */}
      <section className="bva-section bg-[#FAF9F5] border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#0E6B45]">
              {currentLang === 'mr' ? 'विभाग ब · वसई–विरार–पालघर प्रादेशिक नेतृत्व (७ प्रमुख नोंदी)' : 'SECTION B · REGIONAL LEADERSHIP PROFILES (7 PROFILES)'}
            </p>
            <h2 className="text-2xl font-black text-[#111827] font-marathi">
              {currentLang === 'mr'
                ? 'खासदार, तीन आमदार, दोन्ही जिल्हाध्यक्ष व महापालिका गटनेते'
                : 'Palghar MP, Three MLAs, Two District Presidents & VVCMC Group Leader'}
            </h2>
          </div>

          {/* Selector Tabs */}
          <div className="flex flex-wrap gap-2">
            {PRINCIPAL_LEADERS.map((l) => (
              <button
                key={l.id}
                type="button"
                data-testid={`leader-tab-${l.id}`}
                onClick={() => setSelectedId(l.id)}
                className={`px-3.5 py-2 min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer transition-colors border ${
                  activeLeader.id === l.id
                    ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                    : 'bg-white text-[#111827] border-[#E5E7EB] hover:border-[#FF6B00]/55'
                }`}
              >
                {t(l.name, currentLang)}
              </button>
            ))}
          </div>

          {/* Active Leader Detailed Dossier */}
          <div className="rounded-3xl bg-white border border-[#E5E7EB] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E5E7EB]">
              <LeaderPortraitFrame
                leaderId={activeLeader.id}
                src={activeLeader.portraitSrc}
                alt={t(activeLeader.name, currentLang)}
                kicker={
                  activeLeader.constituency
                    ? t(activeLeader.constituency, currentLang)
                    : undefined
                }
                title={t(activeLeader.name, currentLang)}
                heightClass="h-80 lg:h-full min-h-[320px]"
                hoverZoom={false}
                pendingLabel={
                  currentLang === 'mr' ? 'अधिकृत छायाचित्र प्रलंबित' : 'Official Portrait Pending'
                }
              />
            </div>

            <div className="lg:col-span-8 p-6 sm:p-8 space-y-5">
              <div className="space-y-2">
                <EditorialAttributionLine status="verified" lang={currentLang} />
                <h3 className="text-2xl sm:text-3xl font-black text-[#111827] font-marathi">
                  {t(activeLeader.name, currentLang)}
                </h3>
                <p className="text-sm font-extrabold text-[#B44300] font-marathi">
                  {t(activeLeader.designation, currentLang)}
                </p>
                <p className="text-sm text-[#374151] leading-relaxed font-marathi">
                  {t(activeLeader.summary, currentLang)}
                </p>
              </div>

              {/* Public Contact & Official Links (if verified) */}
              {(activeLeader.publicPhone || (activeLeader.officialLinks && activeLeader.officialLinks.length > 0)) && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {activeLeader.publicPhone && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ECFDF5] border border-[#138808]/30 text-xs font-mono font-bold text-[#0E6B45]">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{activeLeader.publicPhone}</span>
                    </span>
                  )}
                  {activeLeader.officialLinks?.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFF7ED] border border-[#FF6B00]/30 text-xs font-bold text-[#B44300] hover:bg-[#FF6B00] hover:text-white transition-colors"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              )}

              {/* Key Verified Facts / Timeline */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] p-4 space-y-2">
                  <p className="text-[11px] font-mono font-bold uppercase text-[#64748B]">
                    {currentLang === 'mr' ? 'निवडणूक व कार्यालयीन नोंदी' : 'Electoral & Office Record'}
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#1E293B]">
                    {activeLeader.verifiedMetrics.map((metric, i) => (
                      <li key={i} className="flex items-start gap-2 font-marathi">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#138808] shrink-0 mt-0.5" />
                        <span>
                          <strong>{t(metric.label, currentLang)}:</strong> {t(metric.value, currentLang)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] p-4 space-y-2">
                  <p className="text-[11px] font-mono font-bold uppercase text-[#64748B]">
                    {currentLang === 'mr' ? 'प्रमुख कार्य व भूमिका' : 'Documented Responsibilities'}
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#1E293B]">
                    {activeLeader.focusAreas.map((area, i) => (
                      <li key={i} className="flex items-start gap-2 font-marathi">
                        <Landmark className="w-3.5 h-3.5 text-[#FF6B00] shrink-0 mt-0.5" />
                        <span>{t(area, currentLang)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {activeLeader.attributionNote && (
                <CautionNoteBox text={t(activeLeader.attributionNote, currentLang)} />
              )}

              <SourcesDrawer sourceIds={activeLeader.sourceIds} lang={currentLang} />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION C: 43 BJP VVCMC CORPORATORS DIRECTORY */}
      <section className="bva-section bg-white border-b border-[#E5E7EB]">
        <div className="bva-container">
          <NagarsevakDirectory currentLang={currentLang} />
        </div>
      </section>

      {/* SECTION D: TWO SEPARATE ORGANISATIONAL DISTRICTS (VASAI-VIRAR 22 MEMBERS VS PALGHAR) */}
      <section className="bva-section bg-[#FAF9F5] border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'दोन स्वतंत्र संघटनात्मक जिल्हे · कधीही एकत्र न केलेले'
                : 'TWO SEPARATE ORGANISATIONAL DISTRICTS · STRICTLY DISTINCT'
            }
            title={
              currentLang === 'mr'
                ? 'भाजप वसई–विरार जिल्हा विरुद्ध भाजप पालघर जिल्हा'
                : 'BJP Vasai-Virar District vs. BJP Palghar District'
            }
          >
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="district-tab-vasai-virar"
                onClick={() => setDistrictTab('vasai-virar')}
                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer border transition-colors ${
                  districtTab === 'vasai-virar'
                    ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                    : 'bg-white text-[#111827] border-[#E5E7EB]'
                }`}
              >
                {currentLang === 'mr'
                  ? `भाजप वसई–विरार जिल्हा (${VASAI_VIRAR_DISTRICT_COMMITTEE.length} सदस्य)`
                  : `BJP Vasai-Virar District (${VASAI_VIRAR_DISTRICT_COMMITTEE.length} Members)`}
              </button>
              <button
                type="button"
                data-testid="district-tab-palghar"
                onClick={() => setDistrictTab('palghar')}
                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer border transition-colors ${
                  districtTab === 'palghar'
                    ? 'bg-[#138808] text-white border-[#138808]'
                    : 'bg-white text-[#111827] border-[#E5E7EB]'
                }`}
              >
                {currentLang === 'mr'
                  ? 'भाजप पालघर जिल्हा (स्वतंत्र / संपादनीय)'
                  : 'BJP Palghar District (Separate / Editable)'}
              </button>
            </div>
          </SectionHeader>

          {districtTab === 'vasai-virar' ? (
            <div className="rounded-3xl bg-white border border-[#E5E7EB] p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E5E7EB]">
                <div>
                  <h3 className="text-xl font-black text-[#111827] font-marathi">
                    {currentLang === 'mr'
                      ? 'भाजप वसई–विरार जिल्हा कार्यकारिणी (घोषणा: १३ ऑगस्ट २०२५)'
                      : 'BJP Vasai-Virar District Executive Committee (Announced 13 Aug 2025)'}
                  </h3>
                  <p className="text-xs text-[#64748B] font-marathi">
                    {currentLang === 'mr'
                      ? 'स्रोत: prahaar.in (१३ ऑगस्ट २०२५) · अधिकृत जिल्हा परिपत्रकाशी पडताळणीयोग्य'
                      : 'Seed Source: prahaar.in (13 Aug 2025) · Verify against official district circular'}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-lg bg-[#FFF7ED] border border-[#FF6B00]/30 text-xs font-mono font-bold text-[#B44300]">
                  22 Office Bearers
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {VASAI_VIRAR_DISTRICT_COMMITTEE.map((member) => (
                  <div
                    key={member.srNo}
                    className="rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] p-3.5 flex items-center gap-3"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#FF6B00]/12 text-[#B44300] font-mono text-xs font-black flex items-center justify-center shrink-0">
                      {member.srNo}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#111827] font-marathi truncate">
                        {t(member.name, currentLang)}
                      </p>
                      <p className="text-[11px] font-bold text-[#0E6B45] font-marathi">
                        {t(member.roleLabel, currentLang)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <SourcesDrawer sourceIds={['prahaar-vv-committee-2025', 'bjp-maharashtra']} lang={currentLang} />
            </div>
          ) : (
            <div className="rounded-3xl bg-white border border-[#138808]/30 p-6 sm:p-8 space-y-5">
              <div className="space-y-1 pb-4 border-b border-[#E5E7EB]">
                <h3 className="text-xl font-black text-[#111827] font-marathi">
                  {currentLang === 'mr'
                    ? 'भाजप पालघर जिल्हा कार्यकारिणी (वसई–विरारपेक्षा स्वतंत्र)'
                    : 'BJP Palghar District Executive Committee (Independent from Vasai-Virar)'}
                </h3>
                <p className="text-xs text-[#374151] font-marathi">
                  {currentLang === 'mr'
                    ? 'जिल्हाध्यक्ष: भरतसिंग राजपूत · वसई–विरारची २२ जणांची कार्यकारिणी पालघर जिल्ह्यात नक्कल केलेली नाही.'
                    : 'District President: Bharatsing Rajput · Vasai-Virar’s 22-member roster is never duplicated into Palghar District.'}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {PALGHAR_DISTRICT_COMMITTEE_SLOTS.map((slot, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#F0FDF4]/55 border border-[#138808]/25 p-4 space-y-1"
                  >
                    <p className="text-xs font-mono font-bold uppercase text-[#0E6B45]">
                      {t(slot.role, currentLang)}
                    </p>
                    <p className="text-sm font-bold text-[#111827] font-marathi">
                      {t(slot.status, currentLang)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Organisational Hierarchy + 7 Morchas + 10 Cells */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
            <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E5E7EB] p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-[#B44300]">
                <Building2 className="w-4 h-4 text-[#FF6B00]" />
                <span>{currentLang === 'mr' ? 'संघटनात्मक स्तर रचना' : 'ORGANISATIONAL TIERS'}</span>
              </div>
              <div className="space-y-3">
                {ORGANISATION_STRUCTURE.map((tier) => (
                  <div key={tier.id} className="rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] p-3.5 space-y-1">
                    <p className="text-xs font-black text-[#111827] font-marathi">
                      {t(tier.title, currentLang)}
                    </p>
                    <p className="text-[11px] text-[#475569] font-marathi leading-relaxed">
                      {t(tier.scope, currentLang)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              {/* 7 Principal Morchas */}
              <div className="rounded-2xl bg-white border border-[#E5E7EB] p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-[#0E6B45]">
                  <Users className="w-4 h-4 text-[#138808]" />
                  <span>{currentLang === 'mr' ? '७ प्रमुख भाजप मोर्चे' : '7 PRINCIPAL BJP MORCHAS'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {BJP_MORCHAS.map((m) => (
                    <div key={m.id} className="rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] p-3.5 space-y-1">
                      <p className="text-xs font-black text-[#111827] font-marathi">
                        {t(m.name, currentLang)}
                      </p>
                      <p className="text-[11px] text-[#475569] font-marathi">
                        {t(m.description, currentLang)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 10 Editable Cell Categories */}
              <div className="rounded-2xl bg-white border border-[#E5E7EB] p-6 space-y-3">
                <p className="text-xs font-mono font-bold uppercase text-[#64748B]">
                  {currentLang === 'mr'
                    ? '१० संपादनीय आघाडी / प्रकोष्ठ (अप्रकाशित पदे)'
                    : '10 EDITABLE CELL CATEGORIES (OFFICE BEARERS PENDING)'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {BJP_CELL_CATEGORIES.map((c) => (
                    <span
                      key={c.id}
                      className="px-3 py-1.5 rounded-lg bg-[#FAF9F5] border border-[#E5E7EB] text-xs font-bold text-[#374151] font-marathi"
                    >
                      {t(c.name, currentLang)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Pending / Unpublished Local Leaders Transparency Box + Section 32 Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-amber-900">
                <ShieldAlert className="w-4 h-4 text-amber-700" />
                <span>
                  {currentLang === 'mr'
                    ? 'अप्रकाशित / पडताळणी प्रलंबित स्थानिक संदर्भ (७ नावे)'
                    : 'PENDING / UNPUBLISHED LOCAL REFERENCES (7 RECORDS)'}
                </span>
              </div>
              <p className="text-xs text-amber-950 font-marathi leading-relaxed">
                {currentLang === 'mr'
                  ? 'खालील स्थानिक नावे व पदे केवळ अधिकृत नियुक्ती पत्रांद्वारे पुष्टी होईपर्यंत संपादनीय नोंदी म्हणून सूचित केली आहेत — त्यांची अधिकृत प्रोफाइल कार्ड तयार केलेली नाहीत.'
                  : 'The following locally reported names remain unpublished until confirmed via official party appointment letters:'}
              </p>
              <ul className="space-y-1 text-xs text-amber-950">
                {PENDING_LOCAL_LEADERS.map((p) => (
                  <li key={p.name} className="font-marathi">
                    • <strong>{p.name}</strong> — {t(p.reportedDesignation, currentLang)}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-[#111827]">
                <Info className="w-4 h-4 text-[#FF6B00]" />
                <span>
                  {currentLang === 'mr'
                    ? 'अधिकृत सामग्री संकलन यादी (प्रलंबित)'
                    : 'PENDING OFFICIAL CONTENT CHECKLIST'}
                </span>
              </div>
              <div className="space-y-3">
                {CONTENT_COLLECTION_CHECKLIST.map((grp, idx) => (
                  <div key={idx} className="space-y-1">
                    <p className="text-xs font-extrabold text-[#B44300] font-marathi">
                      {t(grp.group, currentLang)}
                    </p>
                    <ul className="space-y-1 text-xs text-[#475569]">
                      {grp.items.map((it, j) => (
                        <li key={j} className="font-marathi">
                          • {t(it, currentLang)}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
