import React, { useMemo, useState } from 'react';
import { Calendar, ExternalLink, Film, Image as ImageIcon, Search, X } from 'lucide-react';
import { EditorialPlate } from '../components/common/EditorialPlate';
import { PublicationPreviewCard } from '../components/common/PublicationPreviewCard';
import { BvaVideoGallery } from '../components/media/BvaVideoGallery';
import { SectionHeader } from '../components/common/SectionHeader';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';
import { Lang, MediaItemRecord, RouteId, t } from '../data/dossier/types';
import {
  IMPORTANT_DATES_CALENDAR,
  MEDIA_ITEMS,
  NEWS_ARTICLES,
  PUBLICATIONS
} from '../data/dossier/newsMediaLocalities';
import { filterDossierMedia, filterDossierNews } from '../utils/dossierRules';

interface NewsMediaPubsViewProps {
  currentLang: Lang;
  mode: 'news' | 'media' | 'publications';
  onNavigate: (route: RouteId) => void;
}

export const NewsMediaPubsView: React.FC<NewsMediaPubsViewProps> = ({
  currentLang,
  mode,
  onNavigate
}) => {
  const [newsCategory, setNewsCategory] = useState<string>('all');
  const [newsYear, setNewsYear] = useState<number | 'all'>('all');
  const [newsQuery, setNewsQuery] = useState<string>('');
  const [mediaCategory, setMediaCategory] = useState<string>('all');
  const [lightboxItem, setLightboxItem] = useState<MediaItemRecord | null>(null);

  const filteredNews = useMemo(
    () =>
      filterDossierNews(NEWS_ARTICLES, {
        category: newsCategory,
        year: newsYear,
        query: newsQuery
      }),
    [newsCategory, newsYear, newsQuery]
  );

  const filteredMedia = useMemo(
    () => filterDossierMedia(MEDIA_ITEMS, { category: mediaCategory }),
    [mediaCategory]
  );

  return (
    <div className="w-full bg-white/60">
      {/* Header */}
      <section className="relative overflow-hidden bg-[#FAF9F5] text-[#111827] bva-section border-b border-[#E5E7EB]">
        <AmbientMotionBackdrop variant="warm" />
        <div className="bva-container relative z-10">
          <SectionHeader
            as="h1"
            eyebrow={
              currentLang === 'mr'
                ? 'बातम्या, दिनदर्शिका, माध्यम संग्रह व प्रकाशने'
                : 'NEWSROOM · COMMEMORATIVE CALENDAR · MEDIA · PUBLICATIONS'
            }
            title={
              mode === 'news'
                ? currentLang === 'mr'
                  ? 'बातम्या, वृत्तसंदर्भ व वार्षिक दिनदर्शिका'
                  : 'News, Verified Press References & Annual Calendar'
                : mode === 'media'
                ? currentLang === 'mr'
                  ? 'छायाचित्रे व प्रादेशिक व्हिडिओ संग्रह'
                  : 'Photo Archive & Regional Video Gallery'
                : currentLang === 'mr'
                ? 'अधिकृत प्रकाशने व सार्वजनिक दस्तऐवज'
                : 'Publications & Official Reference Portals'
            }
            className="!pb-0"
          >
            <div className="flex flex-wrap items-center justify-center gap-2">
              {(
                [
                  { id: 'news', label: { mr: 'बातम्या व दिनदर्शिका', en: 'News & Calendar', hi: 'समाचार व कैलेंडर' } },
                  { id: 'media', label: { mr: 'छायाचित्रे व व्हिडिओ', en: 'Media Gallery', hi: 'मीडिया गैलरी' } },
                  { id: 'publications', label: { mr: 'प्रकाशने व दस्तऐवज', en: 'Publications', hi: 'प्रकाशन' } }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onNavigate(tab.id)}
                  className={`px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer transition-colors border ${
                    mode === tab.id
                      ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                      : 'bg-white text-[#111827] border-[#E5E7EB] hover:border-[#FF6B00]/50'
                  }`}
                >
                  {t(tab.label, currentLang)}
                </button>
              ))}
            </div>
          </SectionHeader>
        </div>
      </section>

      {/* NEWSROOM + 11 COMMEMORATIVE DATES CALENDAR */}
      {mode === 'news' && (
        <>
          <section className="bva-section bg-white border-b border-[#E5E7EB]">
            <div className="bva-container space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E5E7EB]">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: 'All Topics' },
                    { id: 'elections', label: 'Elections' },
                    { id: 'development', label: 'Infrastructure' },
                    { id: 'civic-accountability', label: 'Organisation' }
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setNewsCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                        newsCategory === cat.id
                          ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                          : 'bg-[#FAF9F5] text-[#374151] border-[#E5E7EB]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Filter news by year"
                    value={newsYear}
                    onChange={(e) =>
                      setNewsYear(e.target.value === 'all' ? 'all' : Number(e.target.value))
                    }
                    className="px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs font-bold text-[#111827]"
                  >
                    <option value="all">All Years</option>
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                    <option value="2023">2023</option>
                  </select>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={newsQuery}
                      onChange={(e) => setNewsQuery(e.target.value)}
                      placeholder={currentLang === 'mr' ? 'वृत्तसंग्रहात शोधा...' : 'Filter archive...'}
                      className="pl-8 pr-3 py-2 rounded-lg border border-[#CBD5E1] text-xs w-52 focus:outline-none focus:border-[#FF6B00]"
                    />
                  </div>
                </div>
              </div>

              {filteredNews.length === 0 ? (
                <p className="p-10 text-center rounded-2xl border border-[#E5E7EB] bg-[#FAF9F5] text-sm text-[#64748B]">
                  No matching news entries found.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredNews.map((article) => (
                    <article
                      key={article.id}
                      className="rounded-2xl border border-[#E5E7EB] overflow-hidden bg-white flex flex-col justify-between"
                    >
                      <div>
                        <EditorialPlate
                          eyebrow={`${article.publisher} · ${article.publicationDate}`}
                          title={t(article.title, currentLang)}
                          meta={t(article.imageAttribution, currentLang)}
                          variant={article.sourceType === 'official-record' ? 'green' : 'saffron'}
                          icon="document"
                          className="h-40"
                        />
                        <div className="p-5 space-y-2.5">
                          <div className="flex items-center justify-between text-[11px] font-mono text-[#64748B]">
                            <span className="font-bold text-[#B44300] uppercase">
                              {article.sourceType === 'official-record' ? 'Official Record' : 'Press Report'}
                            </span>
                            <span>{article.publicationDate}</span>
                          </div>
                          <h2 className="text-base font-black text-[#111827] font-marathi leading-snug">
                            {t(article.title, currentLang)}
                          </h2>
                          <p className="text-xs text-[#475569] leading-relaxed font-marathi">
                            {t(article.summary, currentLang)}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 border-t border-[#F1F5F9] flex items-center justify-between bg-[#FAF9F5]">
                        <span className="text-[11px] font-bold text-[#374151] truncate">
                          {article.publisher}
                        </span>
                        <a
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#B44300] hover:underline shrink-0"
                        >
                          <span>Source</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 11 Important Annual Commemorative & National Dates Calendar */}
          <section className="bva-section bg-[#FAF9F5]">
            <div className="bva-container space-y-6">
              <SectionHeader
                eyebrow={
                  currentLang === 'mr'
                    ? 'वार्षिक स्मृती व राष्ट्रीय दिनदर्शिका · ११ दिवस'
                    : 'ANNUAL COMMEMORATIVE & NATIONAL OBSERVANCES (11 DATES)'
                }
                title={
                  currentLang === 'mr'
                    ? 'महत्त्वाचे पक्षीय व राष्ट्रीय दिन'
                    : 'Important Annual Commemorative Dates'
                }
                summary={
                  currentLang === 'mr'
                    ? 'स्पष्टीकरण: खालील ११ तारखा वार्षिक स्मृती व राष्ट्रीय दिवस आहेत; स्थानिक कार्यक्रमांचे वेळापत्रक अधिकृत जिल्हा घोषणेनंतर स्वतंत्रपणे प्रकाशित केले जाते.'
                    : 'Note: These 11 entries are recurring annual commemorative and national observances, clearly distinct from confirmed local district event schedules.'
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {IMPORTANT_DATES_CALENDAR.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white border border-[#E5E7EB] p-5 flex items-start gap-3.5"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        item.category === 'party-commemoration'
                          ? 'bg-[#FFF7ED] text-[#FF6B00] border border-[#FF6B00]/25'
                          : 'bg-[#ECFDF5] text-[#138808] border border-[#138808]/25'
                      }`}
                    >
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-mono font-extrabold text-[#B44300]">
                        {t(item.dateLabel, currentLang)}
                      </p>
                      <h3 className="text-sm font-black text-[#111827] font-marathi">
                        {t(item.occasion, currentLang)}
                      </h3>
                      <p className="text-[10px] font-mono uppercase text-[#64748B]">
                        {item.category === 'party-commemoration'
                          ? 'Annual Party Commemoration'
                          : 'National Observance'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* MEDIA GALLERY MODE */}
      {mode === 'media' && (
        <>
          <BvaVideoGallery currentLang={currentLang} variant="media-page" />
          <section className="bva-section bg-white">
            <div className="bva-container space-y-6">
              <div className="flex flex-wrap gap-2 pb-4 border-b border-[#E5E7EB]">
                {[
                  { id: 'all', label: 'All Media' },
                  { id: 'leadership', label: 'Leadership Portraits' },
                  { id: 'infrastructure', label: 'Infrastructure' },
                  { id: 'archive', label: 'Official References' }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setMediaCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                      mediaCategory === cat.id
                        ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                        : 'bg-[#FAF9F5] text-[#374151] border-[#E5E7EB]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMedia.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-[#E5E7EB] overflow-hidden bg-white flex flex-col justify-between"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      className="text-left group cursor-pointer focus:outline-none"
                    >
                      <div className="h-52 bg-[#FAF9F5] overflow-hidden relative flex items-center justify-center">
                        {item.src ? (
                          <img
                            src={item.src}
                            alt={t(item.title, currentLang)}
                            className={`w-full h-full ${
                              item.category === 'leadership' ? 'object-contain p-3' : 'object-cover'
                            } group-hover:scale-103 transition-transform duration-300`}
                            loading="lazy"
                          />
                        ) : (
                          <EditorialPlate
                            eyebrow={`${item.year} · ${item.person}`}
                            title={t(item.event, currentLang)}
                            meta={t(item.location, currentLang)}
                            variant="saffron"
                            icon={item.type === 'video-reference' ? 'landmark' : 'document'}
                            className="h-52"
                          />
                        )}
                        <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-[#111827] text-white text-[10px] font-mono font-bold uppercase inline-flex items-center gap-1 z-20">
                          {item.type === 'video-reference' ? (
                            <Film className="w-3 h-3 text-[#FF6B00]" />
                          ) : (
                            <ImageIcon className="w-3 h-3 text-[#FF6B00]" />
                          )}
                          <span>{item.year}</span>
                        </span>
                      </div>
                      <div className="p-5 space-y-1.5">
                        <p className="text-[11px] font-mono text-[#B44300] font-bold">
                          {item.person} · {t(item.location, currentLang)}
                        </p>
                        <h2 className="text-base font-black text-[#111827] font-marathi">
                          {t(item.title, currentLang)}
                        </h2>
                        <p className="text-xs text-[#475569] line-clamp-2 font-marathi">
                          {t(item.caption, currentLang)}
                        </p>
                      </div>
                    </button>

                    <div className="px-5 py-3 border-t border-[#F1F5F9] bg-[#FAF9F5] text-[11px] text-[#64748B] flex items-center justify-between gap-2">
                      <span className="truncate">{t(item.credit, currentLang)}</span>
                      {item.externalVideoUrl && (
                        <a
                          href={item.externalVideoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#B44300] font-bold inline-flex items-center gap-1 shrink-0 hover:underline"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* PUBLICATIONS MODE */}
      {mode === 'publications' && (
        <section className="bva-section bg-[#FAF9F5]">
          <div className="bva-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PUBLICATIONS.map((pub) => (
              <PublicationPreviewCard key={pub.id} publication={pub} currentLang={currentLang} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-[#111827]/88 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5E7EB]">
              <p className="text-xs font-mono font-bold text-[#B44300]">
                {lightboxItem.year} · {lightboxItem.person}
              </p>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5 text-[#111827]" />
              </button>
            </div>
            <div className="bg-[#FAF9F5] max-h-[60vh] flex items-center justify-center p-4">
              {lightboxItem.src ? (
                <img
                  src={lightboxItem.src}
                  alt={t(lightboxItem.title, currentLang)}
                  className="max-h-[52vh] w-auto object-contain"
                />
              ) : (
                <EditorialPlate
                  eyebrow={`${lightboxItem.year} · ${lightboxItem.person}`}
                  title={t(lightboxItem.title, currentLang)}
                  meta={t(lightboxItem.location, currentLang)}
                  variant="saffron"
                  icon="landmark"
                  className="h-56 rounded-xl"
                />
              )}
            </div>
            <div className="p-5 space-y-2">
              <h3 className="text-lg font-black text-[#111827] font-marathi">
                {t(lightboxItem.title, currentLang)}
              </h3>
              <p className="text-sm text-[#374151] font-marathi">{t(lightboxItem.caption, currentLang)}</p>
              <p className="text-xs font-mono text-[#64748B] pt-1">
                Credit / Clearance: {t(lightboxItem.credit, currentLang)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
