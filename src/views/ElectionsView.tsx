import React, { useEffect, useMemo, useState } from 'react';
import { Award, Info } from 'lucide-react';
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
  PALGHAR_LS_2024_SUMMARY
} from '../data/dossier/visionAndElections';
import { computeSeatPercentage } from '../utils/dossierRules';
import { buildBjpMlaWinningSummary } from '../utils/mlaSummaryRules';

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
  const bjpMlaSummary = useMemo(
    () => buildBjpMlaWinningSummary(PALGHAR_ASSEMBLY_2024_RESULTS),
    []
  );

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
                ? 'जून २०२४ पालघर लोकसभा, नोव्हेंबर २०२४ पालघर जिल्हा ६ विधानसभा मतदारसंघ (३ भाजप आमदार विजयी) आणि जानेवारी २०२६ VVCMC महापालिका (४३ भाजप नगरसेवक) — केवळ तथ्यात्मक ऐतिहासिक निकाल.'
                : 'Verified historical election records across June 2024 Palghar Lok Sabha, November 2024 Palghar Assembly (3 BJP MLAs elected), and January 2026 VVCMC (43 BJP corporators). Historical records only — zero forecasts.'
            }
            className="!pb-0"
          />
        </div>
      </section>

      {/* BJP MLA Winning Summary + Palghar Lok Sabha & Assembly Dashboard */}
      <section className="bg-[#FAF9F5]/80 bva-section border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Dedicated BJP MLA Winning Summary (Nov 2024 Maharashtra Assembly) */}
            <div
              data-testid="bjp-mla-winning-summary"
              className="lg:col-span-7 rounded-2xl bg-white border border-[#E5E7EB] p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#FF6B00] shrink-0" aria-hidden="true" />
                  <h2 className="text-xl font-black text-[#111827] font-marathi">
                    {t(
                      {
                        mr: 'नोव्हेंबर २०२४ महाराष्ट्र विधानसभा — भाजप आमदार विजय सारांश',
                        en: 'November 2024 Maharashtra Assembly — BJP MLA Winning Summary',
                        hi: 'नवंबर 2024 महाराष्ट्र विधानसभा — भाजपा विधायक विजय सारांश'
                      },
                      currentLang
                    )}
                  </h2>
                </div>
                <span className="text-xs font-mono font-bold text-[#B44300] bg-[#FFF4E8] border border-[#FF9933]/35 px-2.5 py-1 rounded-lg tabular-nums">
                  {bjpMlaSummary.totalBjpMlas} / {bjpMlaSummary.totalDistrictSeats}{' '}
                  {t(
                    {
                      mr: 'भाजप आमदार विजयी · पालघर जिल्हा',
                      en: 'BJP MLAs Won · Palghar District',
                      hi: 'भाजपा विधायक विजयी · पालघर जिला'
                    },
                    currentLang
                  )}
                </span>
              </div>

              {/* Combined Verified Totals Strip */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="rounded-xl bg-[#FFF7ED] border border-[#FF6B00]/25 p-3">
                  <p className="text-[10px] font-mono font-semibold uppercase text-[#64748B]">
                    {t({ mr: 'विजयी भाजप आमदार', en: 'BJP MLAs Elected', hi: 'विजयी भाजपा MLA' }, currentLang)}
                  </p>
                  <p className="mt-0.5 text-lg sm:text-xl font-black text-[#B44300] tabular-nums">
                    {bjpMlaSummary.totalBjpMlas}
                  </p>
                </div>
                <div className="rounded-xl bg-[#ECFDF5] border border-[#138808]/25 p-3">
                  <p className="text-[10px] font-mono font-semibold uppercase text-[#64748B]">
                    {t({ mr: 'एकूण भाजप मते', en: 'Combined Votes', hi: 'कुल भाजपा मत' }, currentLang)}
                  </p>
                  <p className="mt-0.5 text-lg sm:text-xl font-black text-[#0E6B45] tabular-nums">
                    {bjpMlaSummary.combinedVotesFormatted}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] p-3">
                  <p className="text-[10px] font-mono font-semibold uppercase text-[#64748B]">
                    {t({ mr: 'एकूण मताधिक्य', en: 'Combined Margin', hi: 'कुल विजयी अंतर' }, currentLang)}
                  </p>
                  <p className="mt-0.5 text-lg sm:text-xl font-black text-[#111827] tabular-nums">
                    +{bjpMlaSummary.combinedMarginFormatted}
                  </p>
                </div>
              </div>

              {/* Individual BJP MLA Winning Breakdown */}
              <div className="space-y-3.5">
                {bjpMlaSummary.winners.map((winner) => (
                  <div
                    key={winner.constituencyNumber}
                    data-testid={`bjp-mla-winner-${winner.constituencyNumber}`}
                    className="rounded-xl bg-[#FAF9F5] border border-[#E6DFD3] p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-mono font-bold uppercase text-[#B44300]">
                          {winner.constituencyNumber} · {t(winner.constituencyName, currentLang)}{' '}
                          {t({ mr: 'विधानसभा', en: 'Assembly', hi: 'विधानसभा' }, currentLang)}
                        </p>
                        <h3 className="text-sm sm:text-base font-black text-[#111827] font-marathi mt-0.5">
                          {t(winner.electedMla, currentLang)} (BJP)
                        </h3>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-sm sm:text-base font-black text-[#126B45] tabular-nums">
                          {winner.votesFormatted}{' '}
                          <span className="text-[11px] font-semibold text-[#58626B]">
                            {t({ mr: 'मते', en: 'votes', hi: 'मत' }, currentLang)}
                          </span>
                        </p>
                        <p className="font-mono text-xs font-bold text-[#B44300] tabular-nums">
                          {t({ mr: 'मताधिक्य', en: 'Margin', hi: 'अंतर' }, currentLang)}: +
                          {winner.marginFormatted}
                        </p>
                      </div>
                    </div>

                    <div className="w-full h-2.5 rounded-full bg-[#EBE4D8] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#FF9933] to-[#E87722] transition-all"
                        style={{ width: `${winner.barWidthPct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] px-4 py-3 text-xs text-[#374151] flex items-start gap-2">
                <Info className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-marathi leading-relaxed">
                  {t(
                    {
                      mr: 'नोव्हेंबर २०२४ महाराष्ट्र विधानसभा सार्वत्रिक निवडणुकीत भारतीय जनता पक्षाने वसई–विरारमधील दोन्ही मतदारसंघ (१३२-नालासोपारा व १३३-वसई) तसेच १२९-विक्रमगड (अ.ज.) मतदारसंघात ऐतिहासिक विजय मिळवला. स्रोत: भारत निवडणूक आयोग (ECI).',
                      en: 'In the November 2024 Maharashtra Legislative Assembly General Election, BJP won both Vasai–Virar constituencies (132-Nalasopara and 133-Vasai) as well as 129-Vikramgad (ST) in Palghar district. Source: Election Commission of India (ECI).',
                      hi: 'नवंबर 2024 महाराष्ट्र विधानसभा चुनाव में भारतीय जनता पार्टी ने वसई–विरार की दोनों सीटों (132-नालासोपारा और 133-वसई) सहित पालघर जिले की 129-विक्रमगढ़ (अ.ज.) सीट पर ऐतिहासिक जीत दर्ज की। स्रोत: भारत निर्वाचन आयोग (ECI)।'
                    },
                    currentLang
                  )}
                </p>
              </div>
              <SourcesDrawer sourceIds={['eci-results', 'palghar-district']} lang={currentLang} />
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
