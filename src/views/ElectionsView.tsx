import React, { useEffect, useState } from 'react';
import { BarChart3, Download, Info } from 'lucide-react';
import { ConstituencyMap } from '../components/ConstituencyMap';
import { NagarsevakDirectory } from '../components/leadership/NagarsevakDirectory';
import { SectionHeader } from '../components/common/SectionHeader';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';
import {
  CautionNoteBox,
  EditorialAttributionLine,
  SourcesDrawer
} from '../components/common/SourceAttribution';
import { ElectionRecordItem, Lang, RouteId, t } from '../data/dossier/types';
import {
  ELECTION_RECORDS,
  PALGHAR_ASSEMBLY_2024_RESULTS,
  PALGHAR_LS_2024_SUMMARY,
  VVCMC_2026_RESULT_SUMMARY
} from '../data/dossier/visionAndElections';
import { computeSeatPercentage } from '../utils/dossierRules';

interface ElectionsViewProps {
  currentLang: Lang;
  initialSubTab?: string;
  onNavigate?: (route: RouteId, subTab?: string, sourceSectionId?: string) => void;
}

export const ElectionsView: React.FC<ElectionsViewProps> = ({
  currentLang,
  initialSubTab
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | ElectionRecordItem['type']>('all');

  const scrollToRoster = () => {
    const el = document.getElementById('nagarsevak-roster');
    if (!el) return;
    const offset = window.innerWidth < 640 ? 72 : 82;
    window.scrollTo({
      top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset),
      behavior: 'smooth'
    });
  };

  useEffect(() => {
    if (initialSubTab === 'nagarsevaks') {
      const timer = window.setTimeout(scrollToRoster, 140);
      return () => window.clearTimeout(timer);
    }
  }, [initialSubTab]);

  const handleDownloadJson = () => {
    const payload = {
      portal: 'BJP Vasai Virar Palghar — Public Election Records',
      note: 'Research seed records subject to final ECI & Maharashtra SEC verification. Historical only — no predictions.',
      vvcmc2026: VVCMC_2026_RESULT_SUMMARY,
      palgharLokSabha2024: PALGHAR_LS_2024_SUMMARY,
      palgharAssembly2024: PALGHAR_ASSEMBLY_2024_RESULTS
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bjp-vasai-virar-palghar-election-records.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered =
    typeFilter === 'all'
      ? ELECTION_RECORDS
      : ELECTION_RECORDS.filter((r) => r.type === typeFilter);

  const tabs: { id: 'all' | ElectionRecordItem['type']; label: { mr: string; en: string; hi: string } }[] = [
    { id: 'all', label: { mr: 'सर्व निवडणुका', en: 'All Records', hi: 'सभी अभिलेख' } },
    { id: 'municipal', label: { mr: 'महानगरपालिका (VVCMC)', en: 'Municipal (VVCMC)', hi: 'नगर निगम (VVCMC)' } },
    { id: 'assembly', label: { mr: 'विधानसभा २०२४', en: 'Assembly 2024', hi: 'विधानसभा 2024' } },
    { id: 'lok-sabha', label: { mr: 'लोकसभा २०२४', en: 'Lok Sabha 2024', hi: 'लोकसभा 2024' } }
  ];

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
                ? 'निवडणुका व लोकशाही जनादेश · २०२४–२०२६'
                : currentLang === 'hi'
                ? 'चुनाव एवं लोकतांत्रिक जनादेश · 2024–2026'
                : 'ELECTIONS & ELECTORAL DASHBOARD · 2024–2026'
            }
            title={
              currentLang === 'mr'
                ? 'पालघर लोकसभा, विधानसभा व VVCMC महापालिका निकाल'
                : currentLang === 'hi'
                ? 'पालघर लोकसभा, विधानसभा एवं VVCMC नगर निगम परिणाम'
                : 'Palghar Lok Sabha, Maharashtra Assembly & VVCMC Results'
            }
            summary={
              currentLang === 'mr'
                ? 'जून २०२४ पालघर लोकसभा, नोव्हेंबर २०२४ पालघर जिल्हा ६ विधानसभा मतदारसंघ आणि जानेवारी २०२६ VVCMC महापालिका (११५ जागा, ४३ भाजप नगरसेवक) — केवळ तथ्यात्मक ऐतिहासिक निकाल, कोणतेही भाकीत नाही.'
                : 'Verified historical election records across June 2024 Palghar Lok Sabha, November 2024 Palghar Assembly (6 seats), and January 2026 VVCMC (115 seats, 43 BJP corporators). Historical records only — zero forecasts.'
            }
            className="!pb-0"
          >
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-[#FFF7ED] border border-[#FF6B00]/35 text-xs font-extrabold text-[#B44300] cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {currentLang === 'mr'
                  ? 'सार्वजनिक निकाल JSON डाउनलोड'
                  : 'Download Public Results JSON'}
              </span>
            </button>
          </SectionHeader>
        </div>
      </section>

      {/* Seat Share vs Vote Share Dashboard */}
      <section className="bg-[#FAF9F5]/80 bva-section border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* VVCMC Jan 2026 Neutral Party Breakdown */}
            <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E5E7EB] p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#FF6B00]" />
                  <h2 className="text-xl font-black text-[#111827] font-marathi">
                    {currentLang === 'mr'
                      ? 'जानेवारी २०२६ VVCMC महापालिका पक्षीय बलाबल (११५ जागा)'
                      : 'January 2026 VVCMC Party Seat Breakdown (115 Seats)'}
                  </h2>
                </div>
                <span className="text-xs font-mono text-[#64748B]">
                  29 Electoral Wards · Majority: 58
                </span>
              </div>

              <div className="space-y-3.5">
                {VVCMC_2026_RESULT_SUMMARY.partyBreakdown.map((row) => (
                  <div key={row.party} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                      <span className="text-[#111827] font-marathi">
                        {t(row.partyLocalized, currentLang)}
                      </span>
                      <span className="font-mono tabular-nums text-[#374151]">
                        {row.seats} / 115 ({row.seatSharePct}% Seat Share)
                      </span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.max(2, row.seatSharePct)}%`,
                          backgroundColor: row.color
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] px-4 py-3 text-xs text-[#374151] flex items-start gap-2">
                <Info className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <p className="font-marathi leading-relaxed">
                  {t(VVCMC_2026_RESULT_SUMMARY.sourceNote, currentLang)}
                </p>
              </div>
              <SourcesDrawer sourceIds={VVCMC_2026_RESULT_SUMMARY.sourceIds} lang={currentLang} />
            </div>

            {/* Palghar LS 2024 + Assembly 2024 Summary */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl bg-white border border-[#E5E7EB] p-6 space-y-3">
                <span className="text-[11px] font-mono font-bold uppercase text-[#0E6B45]">
                  JUNE 2024 · 22-PALGHAR (ST) LOK SABHA
                </span>
                <h3 className="text-xl font-black text-[#111827] font-marathi">
                  {t(PALGHAR_LS_2024_SUMMARY.electedCandidate, currentLang)} (BJP)
                </h3>
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-[#FFF7ED] border border-[#FF6B00]/25 p-3">
                    <p className="text-[10px] font-mono text-[#64748B]">Votes</p>
                    <p className="text-base font-black text-[#B44300] tabular-nums">
                      {PALGHAR_LS_2024_SUMMARY.seedVotesFormatted}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#ECFDF5] border border-[#138808]/25 p-3">
                    <p className="text-[10px] font-mono text-[#64748B]">Vote Share</p>
                    <p className="text-base font-black text-[#0E6B45] tabular-nums">
                      {PALGHAR_LS_2024_SUMMARY.seedVoteSharePct}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] p-3">
                    <p className="text-[10px] font-mono text-[#64748B]">Margin</p>
                    <p className="text-base font-black text-[#111827] tabular-nums">
                      +{PALGHAR_LS_2024_SUMMARY.seedVictoryMarginFormatted}
                    </p>
                  </div>
                </div>
                <SourcesDrawer sourceIds={PALGHAR_LS_2024_SUMMARY.sourceIds} lang={currentLang} />
              </div>

              <div className="rounded-2xl bg-white border border-[#E5E7EB] p-6 space-y-3">
                <span className="text-[11px] font-mono font-bold uppercase text-[#B44300]">
                  NOV 2024 · ALL 6 PALGHAR ASSEMBLY SEATS
                </span>
                <div className="divide-y divide-[#F1F5F9] text-xs">
                  {PALGHAR_ASSEMBLY_2024_RESULTS.map((row) => (
                    <div key={row.constituencyNumber} className="py-2 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-extrabold text-[#111827] font-marathi">
                          {row.constituencyNumber} · {t(row.constituencyName, currentLang)}
                        </p>
                        <p className="text-[11px] text-[#64748B] font-marathi">
                          {t(row.electedMla, currentLang)}
                          {row.seedVotes ? ` · ${row.seedVotes} votes (+${row.seedMargin})` : ''}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${
                          row.isBjp ? 'bg-[#FF6B00] text-white' : 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        {row.party}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 43 BJP VVCMC Corporators Full Roster */}
      <section className="bg-white bva-section border-b border-[#E5E7EB]">
        <div className="bva-container">
          <NagarsevakDirectory currentLang={currentLang} />
        </div>
      </section>

      {/* Detailed Electoral Record Cards */}
      <section className="bva-section bg-[#FAF9F5]/60 border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors border ${
                  typeFilter === tab.id
                    ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                    : 'bg-white text-[#111827] border-[#E5E7EB] hover:border-[#FF6B00]/45'
                }`}
              >
                {t(tab.label, currentLang)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((rec) => (
              <article
                key={rec.id}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold text-[#B44300] uppercase">
                      {rec.dateLabel}
                    </span>
                    <EditorialAttributionLine status={rec.contentStatus} lang={currentLang} />
                  </div>
                  <h3 className="text-xl font-black text-[#111827] font-marathi leading-snug">
                    {t(rec.constituencyOrBody, currentLang)}
                  </h3>
                  {typeof rec.seatsWon === 'number' && typeof rec.totalSeats === 'number' && (
                    <p className="text-sm font-mono font-black text-[#FF6B00] tabular-nums">
                      BJP Seats: {rec.seatsWon} / {rec.totalSeats} (
                      {computeSeatPercentage(rec.seatsWon, rec.totalSeats)}% Seat Share)
                    </p>
                  )}
                  <p className="text-sm text-[#374151] leading-relaxed font-marathi">
                    {t(rec.summary, currentLang)}
                  </p>
                  <p className="text-xs text-[#64748B] font-medium font-marathi">
                    {t(rec.candidatesNote, currentLang)}
                  </p>
                  {rec.reconciliationNote && (
                    <CautionNoteBox
                      title={currentLang === 'mr' ? 'ताळमेळ व पडताळणी टीप' : 'Verification Note'}
                      text={t(rec.reconciliationNote, currentLang)}
                    />
                  )}
                </div>
                <SourcesDrawer sourceIds={rec.sourceIds} lang={currentLang} />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Regional Constituency Overview */}
      <ConstituencyMap currentLang={currentLang} />
    </div>
  );
};
