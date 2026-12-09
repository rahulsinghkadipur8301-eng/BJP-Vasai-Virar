import React from 'react';
import { BookOpen, ExternalLink, HelpCircle, Phone, ShieldCheck } from 'lucide-react';
import { SectionHeader } from '../components/common/SectionHeader';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';
import { Lang, t } from '../data/dossier/types';
import {
  OFFICIAL_SOCIAL_REGISTRY,
  PUBLIC_CIVIC_HELPLINES
} from '../data/dossier/jansamparkOffices';
import { DOSSIER_SOURCE_LIST } from '../data/dossier/sourceRegistry';
import { LEGAL_FAQ_CONTENT } from '../data/dossier/newsMediaLocalities';

interface ContactViewProps {
  currentLang: Lang;
}

export const ContactView: React.FC<ContactViewProps> = ({ currentLang }) => {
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
                ? 'संपर्क, अधिकृत स्रोत, सामाजिक माध्यमे व कायदेशीर माहिती'
                : 'CONTACT · OFFICIAL RESOURCES · SOURCE REGISTRY · LEGAL & FAQ'
            }
            title={
              currentLang === 'mr'
                ? 'अधिकृत पोर्टल्स, हेल्पलाइन व पारदर्शकता दस्तऐवज'
                : 'Official Portals, Civic Helplines, Legal Notices & FAQ'
            }
            summary={
              currentLang === 'mr'
                ? 'या जनमाहिती पोर्टलवर कोणतीही थेट राजकीय सदस्यत्व नोंदणी किंवा वैयक्तिक डेटा संकलन नाही. सर्व अधिकृत नागरी सेवा, शासकीय पोर्टल्स, सामाजिक माध्यमे व कायदेशीर स्पष्टीकरण खाली उपलब्ध आहे.'
                : 'This regional public-information platform collects zero live political membership registrations or personal supporter data. Use the official portals, helplines, source registry, and transparency disclosures below.'
            }
            className="!pb-0"
          />
        </div>
      </section>

      {/* Public Civic & Emergency Helplines */}
      <section className="bva-section bg-white border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-[#0E6B45]">
            <Phone className="w-4 h-4 text-[#138808]" />
            <span>
              {currentLang === 'mr'
                ? 'सार्वजनिक नागरी व आपत्कालीन हेल्पलाइन (पक्ष संपर्कापासून स्वतंत्र)'
                : 'PUBLIC CIVIC & EMERGENCY HELPLINES (SEPARATE FROM PARTY OFFICES)'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PUBLIC_CIVIC_HELPLINES.map((h) => (
              <div
                key={h.id}
                className="rounded-2xl border border-[#138808]/25 bg-[#F0FDF4]/55 p-5 flex flex-col justify-between gap-2"
              >
                <div>
                  <h2 className="text-sm font-black text-[#111827] font-marathi">
                    {t(h.department, currentLang)}
                  </h2>
                  <p className="text-xs text-[#475569] mt-1 font-marathi">{t(h.note, currentLang)}</p>
                </div>
                <p className="text-lg font-mono font-black text-[#0E6B45] tabular-nums pt-2 border-t border-[#138808]/15">
                  {h.contact}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Official Social Media & Digital Resource Registry */}
      <section className="bva-section bg-[#FAF9F5] border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <h2 className="text-2xl font-black text-[#111827] font-marathi">
            {currentLang === 'mr'
              ? 'अधिकृत सामाजिक माध्यमे व डिजिटल संसाधने'
              : 'Official Social Media & Digital Resource Registry'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {OFFICIAL_SOCIAL_REGISTRY.map((grp) => (
              <div
                key={grp.id}
                className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3"
              >
                <h3 className="text-base font-black text-[#B44300] font-marathi">
                  {t(grp.groupTitle, currentLang)}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {grp.links.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF9F5] hover:bg-[#FFF7ED] border border-[#E5E7EB] hover:border-[#FF6B00]/50 text-xs font-bold text-[#111827] transition-colors"
                    >
                      <span className="font-mono text-[10px] uppercase text-[#64748B]">
                        {link.platform}:
                      </span>
                      <span>{link.label}</span>
                      <ExternalLink className="w-3 h-3 text-[#B44300]" />
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Official Source Registry */}
      <section className="bva-section bg-white border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-[#B44300]">
            <BookOpen className="w-4 h-4 text-[#FF6B00]" />
            <span>OFFICIAL SOURCE REGISTRY ({DOSSIER_SOURCE_LIST.length} SOURCES)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {DOSSIER_SOURCE_LIST.map((src) => (
              <a
                key={src.id}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl border border-[#E5E7EB] hover:border-[#FF6B00] bg-[#FAF9F5] p-4 flex flex-col justify-between gap-2 transition-colors group"
              >
                <div>
                  <p className="text-xs font-black text-[#111827] group-hover:text-[#B44300] font-marathi">
                    {t(src.label, currentLang)}
                  </p>
                  <p className="text-[11px] font-mono text-[#64748B] mt-1">
                    {src.publisher}
                    {src.publicationDate ? ` · ${src.publicationDate}` : ''}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#B44300]">
                  <span>Open Official Source</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Legal Notices & FAQs */}
      <section className="bva-section bg-[#FAF9F5]">
        <div className="bva-container space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {[
              LEGAL_FAQ_CONTENT.disclaimer,
              LEGAL_FAQ_CONTENT.privacyPolicy,
              LEGAL_FAQ_CONTENT.termsAndConditions
            ].map((doc, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-[#E5E7EB] p-6 space-y-2.5"
              >
                <div className="flex items-center gap-2 text-[#B44300]">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <h2 className="text-base font-black text-[#111827] font-marathi">
                    {t(doc.title, currentLang)}
                  </h2>
                </div>
                <p className="text-xs text-[#374151] leading-relaxed font-marathi">
                  {t(doc.body, currentLang)}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-[#0E6B45]">
              <HelpCircle className="w-4 h-4 text-[#138808]" />
              <span>{currentLang === 'mr' ? 'नेहमी विचारले जाणारे प्रश्न (FAQ)' : 'FREQUENTLY ASKED QUESTIONS'}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {LEGAL_FAQ_CONTENT.faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] p-4 space-y-1.5"
                >
                  <h3 className="text-sm font-black text-[#111827] font-marathi">
                    {t(faq.question, currentLang)}
                  </h3>
                  <p className="text-xs text-[#374151] leading-relaxed font-marathi">
                    {t(faq.answer, currentLang)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
