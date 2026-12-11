import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  ShieldCheck,
  X
} from 'lucide-react';
import { Lang, LocalizedText, t } from '../../data/dossier/types';

export type DevelopmentTabId = 'showcase' | 'completed' | 'in-progress';

export interface CuratedDevelopmentItem {
  id: string;
  tab: DevelopmentTabId;
  location: LocalizedText;
  title: LocalizedText;
  dateLabel: LocalizedText;
  statusLabel: LocalizedText;
  implementingAgency: LocalizedText;
  representativeRole: LocalizedText;
  summary: LocalizedText;
  detailedNotes: LocalizedText;
  sourceUrl: string;
  sourceLabel: LocalizedText;
  imageSrc: string;
  imageCaption: LocalizedText;
  isConceptual?: boolean;
}

export const CURATED_DEVELOPMENT_ITEMS: readonly CuratedDevelopmentItem[] = [
  // =========================================================================
  // TAB 1: COMPLETED & OPENED
  // =========================================================================
  {
    id: 'naringi-flyover-virar',
    tab: 'completed',
    location: {
      mr: 'नारिंगी, विरार (पालघर जिल्हा)',
      en: 'Naringi, Virar (Palghar District)',
      hi: 'नारिंगी, विरार (पालघर जिला)'
    },
    title: {
      mr: 'नारिंगी उड्डाणपूल, विरार',
      en: 'Naringi Flyover, Virar',
      hi: 'नारिंगी फ्लाईओवर, विरार'
    },
    dateLabel: {
      mr: 'वाहतुकीसाठी खुले: ८ मे २०२६',
      en: 'Opened to Traffic: 8 May 2026',
      hi: 'यातायात हेतु खुला: 8 मई 2026'
    },
    statusLabel: {
      mr: 'पूर्ण व वाहतुकीसाठी खुले',
      en: 'Completed & Opened',
      hi: 'पूर्ण एवं खुला'
    },
    implementingAgency: {
      mr: 'सार्वजनिक बांधकाम विभाग (PWD), महाराष्ट्र शासन',
      en: 'Public Works Department (PWD), Government of Maharashtra',
      hi: 'लोक निर्माण विभाग (PWD), महाराष्ट्र शासन'
    },
    representativeRole: {
      mr: 'पालघरचे पालकमंत्री गणेश नाईक यांच्या हस्ते ८ मे २०२६ रोजी उद्घाटन; विरार पूर्व–पश्चिम प्रवाशांच्या वाहतुकीसाठी मोठा दिलासा.',
      en: 'Inaugurated by Palghar Guardian Minister Ganesh Naik on 8 May 2026; relieves chronic railway-crossing traffic congestion for Virar commuters.',
      hi: 'पालघर के पालक मंत्री गणेश नाईक द्वारा 8 मई 2026 को उद्घाटन; विरार पूर्व-पश्चिम यात्रियों को बड़ी राहत।'
    },
    summary: {
      mr: 'अनेक वर्षांच्या प्रतीक्षेनंतर विरारमधील नारिंगी उड्डाणपूल ८ मे २०२६ रोजी सार्वजनिक वाहतुकीसाठी खुला करण्यात आला.',
      en: 'Opened to public traffic on 8 May 2026 under PWD execution, streamlining east–west road connectivity across the Virar corridor.',
      hi: 'लोक निर्माण विभाग (PWD) द्वारा कार्यान्वित नारिंगी फ्लाईओवर 8 मई 2026 को जनसामान्य यातायात हेतु प्रारंभ हुआ।'
    },
    detailedNotes: {
      mr: 'हा शासकीय पायाभूत सुविधा प्रकल्प महाराष्ट्र शासनाच्या सार्वजनिक बांधकाम विभागाने (PWD) कार्यान्वित केला असून त्याचे श्रेय पारदर्शकपणे संबंधित शासकीय यंत्रणेला दिले आहे. उद्घाटनानंतर विरार पूर्व व पश्चिम दरम्यानच्या प्रवासात लक्षणीय वेळ वाचत आहे.',
      en: 'Executed by the Public Works Department (PWD), Government of Maharashtra, and transparently attributed to its statutory implementing agency. Opening the flyover on 8 May 2026 provides direct east–west relief for Virar motorists and commuters.',
      hi: 'यह परियोजना महाराष्ट्र सरकार के लोक निर्माण विभाग (PWD) द्वारा कार्यान्वित की गई है और पारदर्शी रूप से संबंधित सरकारी एजेंसी को श्रेय दिया गया है।'
    },
    sourceUrl:
      'https://www.freepressjournal.in/mumbai/virars-naringi-flyover-opens-to-traffic-after-years-of-delay-ganesh-naik-calls-it-major-relief-for-commuters',
    sourceLabel: {
      mr: 'फ्री प्रेस जर्नल वृत्त (८ मे २०२६)',
      en: 'Free Press Journal Report (8 May 2026)',
      hi: 'फ्री प्रेस जर्नल रिपोर्ट (8 मई 2026)'
    },
    imageSrc: '/images/verified/vasai_skywalk.jpg',
    imageCaption: {
      mr: 'वसई–विरार शहरी उड्डाणपूल व वाहतूक संदर्भ (प्रादेशिक छायाचित्र)',
      en: 'Vasai–Virar Urban Overbridge & Mobility Corridor Reference',
      hi: 'वसई–विरार शहरी फ्लाईओवर एवं यातायात संदर्भ'
    }
  },
  {
    id: 'surya-regional-water-supply',
    tab: 'completed',
    location: {
      mr: 'सूर्य धरण ते वसई–विरार (VVCMC १८५ MLD वाटप)',
      en: 'Surya Dam to Vasai–Virar (185 MLD VVCMC Allocation)',
      hi: 'सूर्या बांध से वसई–विरार (185 MLD VVCMC आवंटन)'
    },
    title: {
      mr: 'सूर्य प्रादेशिक पाणीपुरवठा योजना (टप्पा १ कार्यान्वित)',
      en: 'Surya Regional Water Supply (Phase I Commissioned)',
      hi: 'सूर्या क्षेत्रीय जलापूर्ति योजना (चरण I प्रारंभ)'
    },
    dateLabel: {
      mr: 'VVCMC नियमित पुरवठा प्रारंभ: १५ नोव्हेंबर २०२३',
      en: 'Regular VVCMC Supply Began: 15 November 2023',
      hi: 'VVCMC नियमित आपूर्ति प्रारंभ: 15 नवंबर 2023'
    },
    statusLabel: {
      mr: 'टप्पा १ अंशतः कार्यान्वित (पुढील टप्पे सुरू)',
      en: 'Phase I Partially Commissioned (Subsequent Works Ongoing)',
      hi: 'चरण I आंशिक रूप से प्रारंभ (अगले चरण जारी)'
    },
    implementingAgency: {
      mr: 'MMRDA (अंमलबजावणी) · लार्सन अँड टुब्रो (L&T Construction — कंत्राटदार)',
      en: 'MMRDA (Implementing Agency) · Contractor: L&T Construction',
      hi: 'MMRDA (कार्यान्वयन एजेंसी) · ठेकेदार: L&T Construction'
    },
    representativeRole: {
      mr: 'अधिकृत MMRDA प्रादेशिक पेयजल प्रकल्प; वसई–विरार महापालिका क्षेत्रातील नियमित जलवितरणासाठी स्थानिक व राज्यस्तरीय समन्वय.',
      en: 'Statutory MMRDA bulk drinking-water scheme (403 MLD designed capacity across VVCMC & MBMC), with regional coordination for local distribution.',
      hi: 'आधिकारिक MMRDA क्षेत्रीय पेयजल योजना (403 MLD नियोजित क्षमता), स्थानीय वितरण हेतु क्षेत्रीय समन्वय।'
    },
    summary: {
      mr: 'सूर्य प्रकल्पाचा टप्पा १ कार्यान्वित होऊन १५ नोव्हेंबर २०२३ पासून VVCMC ला नियमित पाणीपुरवठा सुरू झाला आहे (सर्व टप्पे अद्याप पूर्ण म्हणून दर्शवलेले नाहीत).',
      en: 'Phase I is partially commissioned with regular bulk water supply to VVCMC commencing on 15 November 2023. Remaining distribution phases are tracked separately and not overstated as fully completed.',
      hi: 'चरण I आंशिक रूप से चालू हुआ और 15 नवंबर 2023 से VVCMC को नियमित जलापूर्ति शुरू हुई (शेष वितरण चरण अलग से प्रगति पर हैं)।'
    },
    detailedNotes: {
      mr: 'MMRDA च्या ४०३ MLD नियोजित क्षमतेच्या सूर्य प्रादेशिक पाणीपुरवठा प्रकल्पातून वसई–विरारसाठी १८५ MLD आणि मीरा-भाईंदरसाठी २१८ MLD वाटप नियोजित आहे. अभियांत्रिकी कंत्राटदार: L&T Construction. अद्ययावत टप्पा स्थिती MMRDA च्या अधिकृत संकेतस्थळावर उपलब्ध आहे.',
      en: 'MMRDA’s 403 MLD regional bulk water scheme allocates 185 MLD to VVCMC and 218 MLD to Mira-Bhayandar, engineered by contractor L&T Construction. Official technical details and phase updates are published directly on MMRDA’s portal.',
      hi: 'MMRDA की 403 MLD परियोजना में VVCMC को 185 MLD एवं मीरा-भायंदर को 218 MLD आवंटन नियोजित है। मुख्य ठेकेदार: L&T Construction।'
    },
    sourceUrl: 'https://mmrda.maharashtra.gov.in/en/node/3366',
    sourceLabel: {
      mr: 'MMRDA अधिकृत प्रकल्प पृष्ठ (node/3366)',
      en: 'MMRDA Official Project Page (node/3366)',
      hi: 'MMRDA आधिकारिक परियोजना पृष्ठ (node/3366)'
    },
    imageSrc: '/images/verified/surya_regional_water_supply_project.png',
    imageCaption: {
      mr: 'MMRDA सूर्य प्रादेशिक पाणीपुरवठा प्रकल्प — जलशुद्धीकरण व वितरण सुविधा',
      en: 'MMRDA Surya Regional Water Supply — Treatment & Bulk Distribution Facility',
      hi: 'MMRDA सूर्या क्षेत्रीय जलापूर्ति — जल शोधन एवं वितरण सुविधा'
    }
  },

  // =========================================================================
  // TAB 2: PROPOSED & IN PROGRESS
  // =========================================================================
  {
    id: 'pelhar-nalasopara-virar-roads',
    tab: 'in-progress',
    location: {
      mr: 'पेल्हार–नालासोपारा व विरार फाटा–विरार शहर',
      en: 'Pelhar–Nalasopara & Virar Phata–Virar City',
      hi: 'पेल्हार–नालासोपारा एवं विरार फाटा–विरार शहर'
    },
    title: {
      mr: 'पेल्हार–नालासोपारा व विरार फाटा–विरार शहर रस्ते सुधारणा',
      en: 'Pelhar–Nalasopara & Virar Phata–Virar City Roads',
      hi: 'पेल्हार–नालासोपारा एवं विरार फाटा–विरार सिटी सड़कें'
    },
    dateLabel: {
      mr: 'डिसेंबर २०२५ · प्रशासकीय मान्यता व पाहणी',
      en: 'December 2025 · Approvals & Joint Inspection',
      hi: 'दिसंबर 2025 · प्रशासनिक स्वीकृति एवं निरीक्षण'
    },
    statusLabel: {
      mr: 'प्रशासकीय मंजुरी व MMRDA पाहणी टप्प्यात',
      en: 'Approvals & MMRDA Inspection Stage',
      hi: 'स्वीकृति एवं MMRDA निरीक्षण चरण'
    },
    implementingAgency: {
      mr: 'MMRDA (वसई–विरार शहर महानगरपालिका समन्वयासह)',
      en: 'MMRDA with VVCMC Coordination',
      hi: 'MMRDA (VVCMC समन्वय के साथ)'
    },
    representativeRole: {
      mr: 'आमदार राजन बाळकृष्ण नाईक यांनी या प्रमुख जोडमार्गांच्या रुंदीकरण व मजबुतीकरणासाठी MMRDA स्तरावर पाठपुरावा केला.',
      en: 'MLA Rajan Balkrishna Naik followed up with MMRDA and local authorities for upgrading these arterial highway-to-city corridors.',
      hi: 'विधायक राजन बालकृष्ण नाईक ने इन प्रमुख संपर्क मार्गों के सुदृढ़ीकरण हेतु MMRDA स्तर पर अनुवर्तन किया।'
    },
    summary: {
      mr: 'डिसेंबर २०२५ मध्ये प्रशासकीय मंजुरीनंतर MMRDA ने VVCMC च्या समन्वयाने पेल्हार–नालासोपारा आणि विरार फाटा–विरार शहर मार्गांची तांत्रिक पाहणी सुरू केली.',
      en: 'Following December 2025 administrative approvals, MMRDA initiated technical inspections with VVCMC coordination to boost arterial road connectivity.',
      hi: 'दिसंबर 2025 की प्रशासनिक स्वीकृतियों के बाद MMRDA ने VVCMC के समन्वय से प्रमुख सड़कों का तकनीकी निरीक्षण शुरू किया।'
    },
    detailedNotes: {
      mr: 'राष्ट्रीय महामार्ग ते नालासोपारा व विरार शहर दरम्यानची वाहतूक कोंडी सोडवण्यासाठी MMRDA मार्फत रस्ते तपासणी व आराखडा कार्यवाही सुरू आहे. अंमलबजावणी व निविदा वेळापत्रक MMRDA व VVCMC यांच्या अधीन आहे.',
      en: 'Aimed at easing NH-48 approach congestion into Nalasopara and Virar City. Engineering inspection and execution scheduling remain under MMRDA and VVCMC statutory authority.',
      hi: 'NH-48 से नालासोपारा व विरार शहर तक यातायात सुगम बनाने हेतु MMRDA एवं VVCMC के अंतर्गत तकनीकी निरीक्षण प्रक्रिया जारी है।'
    },
    sourceUrl:
      'https://www.freepressjournal.in/mumbai/mmrda-begins-inspection-of-key-roads-in-vasai-virar-to-boost-connectivity',
    sourceLabel: {
      mr: 'फ्री प्रेस जर्नल वृत्त (डिसेंबर २०२५)',
      en: 'Free Press Journal Report (December 2025)',
      hi: 'फ्री प्रेस जर्नल रिपोर्ट (दिसंबर 2025)'
    },
    imageSrc: '/images/verified/maharashtra_highway.jpg',
    imageCaption: {
      mr: 'पालघर–वसई–विरार प्रादेशिक महामार्ग जोडणी संदर्भ',
      en: 'Palghar–Vasai–Virar Arterial Highway Connectivity Reference',
      hi: 'पालघर–वसई–विरार क्षेत्रीय राजमार्ग संदर्भ'
    }
  },
  {
    id: 'achole-diwanman-employment-district',
    tab: 'in-progress',
    location: {
      mr: 'अचोळे–दिवाणमान, वसई–विरार',
      en: 'Achole–Diwanman, Vasai–Virar',
      hi: 'अचोले–दीवानमान, वसई–विरार'
    },
    title: {
      mr: 'अचोळे–दिवाणमान रोजगार व व्यावसायिक केंद्र प्रस्ताव',
      en: 'Achole–Diwanman Employment District Proposal',
      hi: 'अचोले–दीवानमान रोजगार एवं व्यापार केंद्र प्रस्ताव'
    },
    dateLabel: {
      mr: 'प्रस्ताव राज्य शासनाकडे पाठविलेला (विचाराधीन)',
      en: 'Proposal Forwarded to State Government (Under Review)',
      hi: 'प्रस्ताव राज्य सरकार को अग्रेषित (विचाराधीन)'
    },
    statusLabel: {
      mr: 'प्रस्तावित · विचाराधीन (कार्यान्वित नाही)',
      en: 'Proposed · Under Consideration (Not Operational)',
      hi: 'प्रस्तावित · विचाराधीन (संचालित नहीं)'
    },
    implementingAgency: {
      mr: 'MMRDA व महाराष्ट्र शासन (प्रस्ताव टप्पा)',
      en: 'MMRDA & Government of Maharashtra (Proposal Stage)',
      hi: 'MMRDA एवं महाराष्ट्र सरकार (प्रस्ताव चरण)'
    },
    representativeRole: {
      mr: 'आमदार राजन बाळकृष्ण नाईक यांनी वसई–विरारमध्येच स्थानिक रोजगार निर्माण करण्यासाठी BKC धर्तीवरील व्यावसायिक केंद्राचा प्रस्ताव मांडला.',
      en: 'MLA Rajan Balkrishna Naik advocated for a BKC-inspired business and employment hub to generate local jobs within Vasai–Virar.',
      hi: 'विधायक राजन बालकृष्ण नाईक ने स्थानीय रोजगार सृजन हेतु BKC मॉडल आधारित व्यापार केंद्र की पैरवी की।'
    },
    summary: {
      mr: 'अचोळे–दिवाणमान परिसरात BKC धर्तीवरील व्यावसायिक केंद्र उभारण्याचा प्रस्ताव MMRDA ने राज्य शासनाकडे विचारार्थ पाठवला आहे — हा प्रकल्प सध्या प्रस्तावित टप्प्यात असून कार्यान्वित झालेला नाही.',
      en: 'A BKC-style commercial and employment hub proposal for Achole–Diwanman has been forwarded by MMRDA to the State Government. Clearly noted as a proposal under review, not an operational project.',
      hi: 'अचोले–दीवानमान में BKC शैली के व्यावसायिक केंद्र का प्रस्ताव MMRDA द्वारा राज्य सरकार को भेजा गया है; यह वर्तमान में विचाराधीन है।'
    },
    detailedNotes: {
      mr: 'तथ्यात्मक स्पष्टता: हा प्रकल्प सध्या केवळ नियोजन व शासकीय विचार टप्प्यात आहे. कोणतीही अधिकृत मंजुरी तारीख किंवा कार्यान्वयन कालावधी अद्याप जाहीर झालेला नाही.',
      en: 'Factual clarity: This initiative is strictly at the proposal stage forwarded to the State Government; no final sanction, budget outlay, or completion schedule has been announced.',
      hi: 'तथ्यात्मक स्पष्टता: यह केवल प्रस्ताव चरण में है; कोई अंतिम स्वीकृति या पूर्णता तिथि अभी घोषित नहीं हुई है।'
    },
    sourceUrl:
      'https://www.freepressjournal.in/mumbai/vasai-virar-may-get-bkc-style-business-hub-in-achole-diwanman-mmrda-sends-proposal-to-state',
    sourceLabel: {
      mr: 'फ्री प्रेस जर्नल वृत्त (MMRDA प्रस्ताव)',
      en: 'Free Press Journal Report (MMRDA Proposal)',
      hi: 'फ्री प्रेस जर्नल रिपोर्ट (MMRDA प्रस्ताव)'
    },
    imageSrc: '/images/conceptual/vision_ring_road_urban.jpg',
    imageCaption: {
      mr: 'संकल्पनात्मक चित्र · अचोळे–दिवाणमान नियोजित व्यावसायिक केंद्र संकल्पना',
      en: 'Conceptual Illustration · Achole–Diwanman Proposed Business Hub Concept',
      hi: 'संकल्पनात्मक चित्र · अचोले–दीवानमान प्रस्तावित व्यापार केंद्र'
    },
    isConceptual: true
  },
  {
    id: 'vasai-road-upgrades-proposals',
    tab: 'in-progress',
    location: {
      mr: 'वसई पूर्व व पश्चिम (१३३-वसई विधानसभा)',
      en: 'Vasai East & West (133-Vasai Assembly)',
      hi: 'वसई पूर्व एवं पश्चिम (133-वसई विधानसभा)'
    },
    title: {
      mr: 'वसई रस्ते सुधारणा निधी मागणी व कामांचा पाठपुरावा',
      en: 'Vasai Road Upgrades — Funding Requests & Proposals',
      hi: 'वसई सड़क उन्नयन — निधि प्रस्ताव एवं अनुवर्तन'
    },
    dateLabel: {
      mr: '२०२५–२०२६ · निधी मागणी व कामांचा पाठपुरावा सुरू',
      en: '2025–2026 · Ongoing Funding & Civic Follow-Up',
      hi: '2025–2026 · निधि मांग एवं नागरिक अनुवर्तन जारी'
    },
    statusLabel: {
      mr: 'प्रस्ताव व कार्यादेश टप्प्यात (पूर्ण कामांपासून वेगळे)',
      en: 'Proposals & Follow-Up (Distinguished from Completed Roads)',
      hi: 'प्रस्ताव एवं अनुवर्तन चरण (पूर्ण कार्यों से पृथक)'
    },
    implementingAgency: {
      mr: 'VVCMC / PWD / MMRDA (संबंधित रस्ते अधिकारक्षेत्रानुसार)',
      en: 'VVCMC / PWD / MMRDA (per respective road jurisdiction)',
      hi: 'VVCMC / PWD / MMRDA (सड़क अधिकार क्षेत्र के अनुसार)'
    },
    representativeRole: {
      mr: 'आमदार स्नेहा दुबे पंडित यांनी वसईतील प्रमुख रस्त्यांच्या दुरुस्ती व निधीसाठी राज्य शासन व महापालिकेकडे प्रश्न मांडले.',
      en: 'MLA Sneha Dube Pandit sought state funding and raised road-upgrade concerns across 133-Vasai with civic and state departments.',
      hi: 'विधायक स्नेहा दुबे पंडित ने 133-वसई की सड़कों के उन्नयन हेतु राज्य निधि की मांग एवं नागरिक मुद्दे उठाए।'
    },
    summary: {
      mr: 'वसई विधानसभा क्षेत्रातील रस्ते दुरुस्ती व सुधारणेसाठी निधी प्रस्ताव व पाठपुरावा सुरू असून येथे प्रस्ताव व कार्यादेश हे पूर्ण झालेल्या रस्त्यांपेक्षा स्पष्टपणे वेगळे दर्शवले आहेत.',
      en: 'Covers legislative representations and funding proposals for arterial and internal road upgrades in 133-Vasai, strictly distinguishing proposals and work orders from independently verified completed roads.',
      hi: '133-वसई में सड़कों के सुदृढ़ीकरण हेतु निधि प्रस्ताव व अनुवर्तन को पूर्ण हो चुके कार्यों से स्पष्ट रूप से अलग दर्शाया गया है।'
    },
    detailedNotes: {
      mr: 'तथ्यात्मक पारदर्शकता: स्थानिक रस्त्यांच्या पूर्णत्वाची नोंद केवळ संबंधित अंमलबजावणी यंत्रणेच्या (VVCMC / PWD / MMRDA) स्वतंत्र प्रमाणित नोंदीनंतरच "पूर्ण" विभागात हलवली जाते.',
      en: 'Editorial integrity rule: Individual local road stretches are moved to the Completed tab only after independent implementing-agency completion records and verifiable public documentation are confirmed.',
      hi: 'सत्यापन नियम: स्थानीय सड़कें केवल संबंधित सरकारी एजेंसी के स्वतंत्र पूर्णता अभिलेख की पुष्टि के बाद ही पूर्ण श्रेणी में जोड़ी जाती हैं।'
    },
    sourceUrl: 'https://snehadubepandit.in/',
    sourceLabel: {
      mr: 'आमदार सार्वजनिक पोर्टल (snehadubepandit.in)',
      en: 'MLA Public Website (snehadubepandit.in)',
      hi: 'विधायक सार्वजनिक वेबसाइट (snehadubepandit.in)'
    },
    imageSrc: '/images/verified/vasai_road_station.jpg',
    imageCaption: {
      mr: 'वसई रोड परिसर — शहरी वाहतूक व रस्ते जोडणी संदर्भ',
      en: 'Vasai Road Corridor — Urban Connectivity Reference',
      hi: 'वसई रोड क्षेत्र — शहरी संपर्क संदर्भ'
    }
  },
  {
    id: 'virar-dahanu-quadrupling-mrvc',
    tab: 'in-progress',
    location: {
      mr: 'विरार ते डहाणू रोड (~६४ किमी · पालघर जिल्हा)',
      en: 'Virar to Dahanu Road (~64 km · Palghar District)',
      hi: 'विरार से डहाणू रोड (~64 किमी · पालघर जिला)'
    },
    title: {
      mr: 'विरार–डहाणू रेल्वे चौपदरीकरण (MUTP टप्पा ३)',
      en: 'Virar–Dahanu Railway Quadrupling (MUTP Phase III)',
      hi: 'विरार–डहाणू रेलवे चौहरीकरण (MUTP चरण III)'
    },
    dateLabel: {
      mr: 'बांधकामाधीन · MUTP टप्पा ३ अंतर्गत कार्य सुरू',
      en: 'Under Construction · Active under MUTP Phase III',
      hi: 'निर्माणाधीन · MUTP चरण III के अंतर्गत सक्रिय'
    },
    statusLabel: {
      mr: 'बांधकामाधीन / प्रगतीपथावर',
      en: 'Under Construction / In Progress',
      hi: 'निर्माणाधीन / प्रगति पर'
    },
    implementingAgency: {
      mr: 'मुंबई रेल्वे विकास महामंडळ (MRVC — भारतीय रेल्वे व महाराष्ट्र शासन)',
      en: 'Mumbai Railway Vikas Corporation (MRVC — Ministry of Railways & Govt. of Maharashtra)',
      hi: 'मुंबई रेलवे विकास निगम (MRVC — रेल मंत्रालय एवं महाराष्ट्र सरकार)'
    },
    representativeRole: {
      mr: 'पालघर लोकसभा स्तरावर उपनगरीय प्रवाशांच्या सोयीसाठी रेल्वे मंत्रालयाशी समन्वय; अभियांत्रिकी अंमलबजावणी MRVC कडे.',
      en: 'Parliamentary follow-up for Palghar commuters; statutory engineering and execution strictly by MRVC and Indian Railways.',
      hi: 'पालघर के दैनिक यात्रियों हेतु संसदीय समन्वय; वैधानिक कार्यान्वयन MRVC व भारतीय रेलवे द्वारा।'
    },
    summary: {
      mr: 'विरार ते डहाणू रोड दरम्यान सुमारे ६४ किमी अंतरावर २ मार्गिकांवरून ४ रेल्वे मार्गिका विस्ताराचे काम MRVC मार्फत प्रगतीपथावर आहे.',
      en: 'Expansion from two tracks to four tracks across ~64 km between Virar and Dahanu Road to segregate suburban EMUs from express and freight traffic.',
      hi: 'विरार से डहाणू रोड तक लगभग 64 किमी मार्ग को दो से चार ट्रैक में विस्तारित करने का कार्य MRVC द्वारा प्रगति पर है।'
    },
    detailedNotes: {
      mr: 'हा प्रकल्प विरार, वैतरणा, सफाळे, केळवे रोड, पालघर, उमरोळी, बोईसर, वाणगाव व डहाणू रोड या स्थानकांना जोडतो. अद्ययावत भौतिक प्रगती MRVC पोर्टलवर तपासता येते.',
      en: 'Connects Virar, Vaitarna, Saphale, Kelve Road, Palghar, Umroli, Boisar, Vangaon, and Dahanu Road. Latest physical progress and milestones are published on mrvc.indianrailways.gov.in.',
      hi: 'यह परियोजना विरार से डहाणू रोड तक पालघर के सभी प्रमुख उपनगरीय स्टेशनों को जोड़ती है। अद्यतन प्रगति MRVC पोर्टल पर उपलब्ध है।'
    },
    sourceUrl: 'https://mrvc.indianrailways.gov.in/',
    sourceLabel: {
      mr: 'MRVC अधिकृत पोर्टल (mrvc.indianrailways.gov.in)',
      en: 'MRVC Official Portal (mrvc.indianrailways.gov.in)',
      hi: 'MRVC आधिकारिक पोर्टल (mrvc.indianrailways.gov.in)'
    },
    imageSrc: '/images/verified/vasai_creek_bridge.jpg',
    imageCaption: {
      mr: 'पश्चिम रेल्वे वसई–पालघर कॉरिडॉर संदर्भ',
      en: 'Western Railway Vasai–Palghar Corridor Reference',
      hi: 'पश्चिम रेलवे वसई–पालघर कॉरिडोर संदर्भ'
    }
  }
];

interface DevelopmentTabsProps {
  currentLang: Lang;
  onOpenFullDossier?: () => void;
}

const FEATURED_FOUR_PROJECT_IDS = [
  'naringi-flyover-virar',
  'surya-regional-water-supply',
  'pelhar-nalasopara-virar-roads',
  'vasai-road-upgrades-proposals'
] as const;

export const DevelopmentTabs: React.FC<DevelopmentTabsProps> = ({
  currentLang,
  onOpenFullDossier
}) => {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeTab, setActiveTab] = useState<DevelopmentTabId>('showcase');
  const [selectedItem, setSelectedItem] = useState<CuratedDevelopmentItem | null>(null);

  const visibleItems =
    activeTab === 'showcase'
      ? FEATURED_FOUR_PROJECT_IDS.map((id) =>
          CURATED_DEVELOPMENT_ITEMS.find((item) => item.id === id)
        ).filter((item): item is CuratedDevelopmentItem => Boolean(item))
      : CURATED_DEVELOPMENT_ITEMS.filter((item) => item.tab === activeTab);

  const completedCount = CURATED_DEVELOPMENT_ITEMS.filter((i) => i.tab === 'completed').length;
  const inProgressCount = CURATED_DEVELOPMENT_ITEMS.filter((i) => i.tab === 'in-progress').length;

  return (
    <div className="space-y-8">
      {/* Centered Header */}
      <header className="bva-section-header">
        <p className="bva-section-eyebrow">
          {t(
            {
              mr: 'पारदर्शक अंमलबजावणी श्रेयासह विकास नोंदी',
              en: 'Source-Verified Regional Infrastructure · Vasai–Virar',
              hi: 'पारदर्शी एजेंसी श्रेय के साथ विकास अभिलेख'
            },
            currentLang
          )}
        </p>
        <h2 id="heading-development-work" className="bva-section-title mt-1.5">
          {t(
            {
              mr: 'वसई–विरारमधील विकास कार्य',
              en: 'Development Work in Vasai–Virar',
              hi: 'वसई–विरार में विकास कार्य'
            },
            currentLang
          )}
        </h2>
        <p className="bva-section-summary mt-2.5">
          {t(
            {
              mr: '४ प्रमुख प्रादेशिक प्रकल्पांचे अचूक अंमलबजावणी प्राधिकरण (PWD, MMRDA, MRVC, VVCMC) आणि लोकप्रतिनिधींची नेमकी भूमिका पारदर्शकपणे नोंदवली आहे.',
              en: 'Four distinct regional projects with verified imagery — distinguishing statutory implementing agencies (PWD, MMRDA, MRVC, VVCMC) from specific documented representative roles.',
              hi: 'चार प्रमुख क्षेत्रीय परियोजनाएँ — प्रत्येक में सरकारी कार्यान्वयन एजेंसी (PWD, MMRDA, MRVC, VVCMC) और जनप्रतिनिधि की भूमिका प्रत्यक्ष स्रोत के साथ।'
            },
            currentLang
          )}
        </p>

        {onOpenFullDossier && (
          <button
            type="button"
            onClick={onOpenFullDossier}
            className="bjp-btn-secondary text-xs sm:text-sm mt-4"
          >
            <span>
              {t(
                {
                  mr: 'संपूर्ण प्रकल्प दस्तऐवज',
                  en: 'Full Development Dossier',
                  hi: 'संपूर्ण प्रकल्प विवरण'
                },
                currentLang
              )}
            </span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </header>

      {/* Centered Interactive Tab Switcher */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Development Work Status Tabs"
          className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl bg-[#EBE4D8]/75 border border-[#E6DFD3]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'showcase'}
            data-testid="dev-tab-showcase"
            onClick={() => setActiveTab('showcase')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer min-h-[42px] ${
              activeTab === 'showcase'
                ? 'bg-[#FF9933] text-[#15191D] shadow-sm'
                : 'text-[#3B444B] hover:text-[#15191D]'
            }`}
          >
            <span>
              {t(
                {
                  mr: 'प्रमुख ४ प्रकल्प',
                  en: 'Featured 4 Projects',
                  hi: 'प्रमुख 4 परियोजनाएँ'
                },
                currentLang
              )}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'completed'}
            data-testid="dev-tab-completed"
            onClick={() => setActiveTab('completed')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer min-h-[42px] ${
              activeTab === 'completed'
                ? 'bg-[#126B45] text-[#FFFDF8] shadow-sm'
                : 'text-[#3B444B] hover:text-[#15191D]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {t(
                {
                  mr: `पूर्ण व सुरू झालेले (${completedCount})`,
                  en: `Completed & Opened (${completedCount})`,
                  hi: `पूर्ण एवं प्रारंभ (${completedCount})`
                },
                currentLang
              )}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'in-progress'}
            data-testid="dev-tab-in-progress"
            onClick={() => setActiveTab('in-progress')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer min-h-[42px] ${
              activeTab === 'in-progress'
                ? 'bg-[#15253C] text-[#FFFDF8] shadow-sm'
                : 'text-[#3B444B] hover:text-[#15191D]'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {t(
                {
                  mr: `प्रस्तावित व प्रगतीपथावर (${inProgressCount})`,
                  en: `Proposed & In Progress (${inProgressCount})`,
                  hi: `प्रस्तावित एवं प्रगति पर (${inProgressCount})`
                },
                currentLang
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Compact Single-Row 4-Column Showcase Grid (~50% smaller vertical footprint) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          data-testid="development-compact-grid"
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            visibleItems.length <= 2 ? 'lg:grid-cols-2 max-w-4xl mx-auto' : 'lg:grid-cols-4'
          } gap-4 items-stretch`}
        >
          {visibleItems.map((item) => (
            <article
              key={item.id}
              data-testid={`dev-card-${item.id}`}
              className="group bjp-glass-card rounded-2xl overflow-hidden flex flex-col hover:border-[#D7C7AE] hover:shadow-[0_18px_36px_-22px_rgba(21,25,29,0.16)] transition-all"
            >
              {/* Compact 138px Visual Strip with Overlaid Status Pill */}
              <div className="relative h-[138px] w-full overflow-hidden bg-[#EAE2D4] border-b border-[#E6DFD3] shrink-0">
                <img
                  src={item.imageSrc}
                  alt={t(item.imageCaption, currentLang)}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#15191D]/75 via-[#15191D]/15 to-transparent" />
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border backdrop-blur-sm truncate max-w-[82%] ${
                      item.tab === 'completed'
                        ? 'bg-[#ECF6F1]/95 text-[#126B45] border-[#126B45]/30'
                        : 'bg-[#FFF4E8]/95 text-[#B8520A] border-[#FF9933]/40'
                    }`}
                  >
                    {t(item.statusLabel, currentLang)}
                  </span>
                  {item.isConceptual && (
                    <span className="px-1.5 py-0.5 rounded bg-[#15253C]/85 text-[#FFFDF8] text-[9.5px] font-bold uppercase shrink-0">
                      {t({ mr: 'संकल्पना', en: 'Concept', hi: 'संकल्पना' }, currentLang)}
                    </span>
                  )}
                </div>
                <p className="absolute bottom-2 inset-x-2.5 text-[10.5px] font-bold text-[#FFFDF8]/95 truncate flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#FF9933] shrink-0" aria-hidden="true" />
                  <span className="truncate">{t(item.location, currentLang)}</span>
                </p>
              </div>

              {/* Compact Card Body */}
              <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
                <div className="space-y-1.5">
                  <h3 className="font-display text-[15px] font-extrabold text-[#15191D] leading-snug line-clamp-2 min-h-[2.55em]">
                    {t(item.title, currentLang)}
                  </h3>
                  <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#58626B] truncate max-w-full">
                    <Calendar className="w-3 h-3 text-[#E87722] shrink-0" aria-hidden="true" />
                    <span className="truncate">{t(item.dateLabel, currentLang)}</span>
                  </p>
                  <p className="text-xs text-[#3F4952] leading-relaxed line-clamp-2">
                    {t(item.summary, currentLang)}
                  </p>

                  {/* Single-Line Agency Attribution Tag */}
                  <div className="px-2.5 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#E6DFD3] flex items-center gap-1.5 text-[11px] text-[#3F4952]">
                    <Building2 className="w-3.5 h-3.5 text-[#126B45] shrink-0" aria-hidden="true" />
                    <span className="truncate font-semibold text-[#15191D]">
                      {t(item.implementingAgency, currentLang)}
                    </span>
                  </div>
                </div>

                {/* Compact Footer Actions */}
                <div className="pt-2.5 border-t border-[#EBE4D8] flex items-center justify-between gap-2">
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#126B45] hover:text-[#B8520A] transition-colors truncate"
                  >
                    <span className="truncate">{t({ mr: 'स्रोत', en: 'Source', hi: 'स्रोत' }, currentLang)}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] border border-[#E6DFD3] hover:border-[#126B45] text-[11px] font-bold text-[#15191D] cursor-pointer shrink-0"
                  >
                    <ShieldCheck className="w-3 h-3 text-[#E87722]" aria-hidden="true" />
                    <span>{t({ mr: 'तपशील', en: 'Details', hi: 'विवरण' }, currentLang)}</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Accessible Project Details Modal */}
      {selectedItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dev-detail-modal-title"
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#15191D]/55 backdrop-blur-sm"
            onClick={() => setSelectedItem(null)}
          >
            <div
              className="w-full max-w-xl rounded-3xl bg-[#FFFDF8] border border-[#E6DFD3] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-[16/9] bg-[#EAE2D4] shrink-0">
                <img
                  src={selectedItem.imageSrc}
                  alt={t(selectedItem.imageCaption, currentLang)}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Close project details"
                  className="absolute top-3 right-3 w-10 h-10 rounded-xl bg-[#FFFDF8]/92 border border-[#DDD5C7] flex items-center justify-center text-[#15191D] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 overflow-y-auto">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B8520A]">
                    {t(selectedItem.location, currentLang)}
                  </p>
                  <h3
                    id="dev-detail-modal-title"
                    className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#15191D]"
                  >
                    {t(selectedItem.title, currentLang)}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#126B45]">
                    {t(selectedItem.dateLabel, currentLang)} · {t(selectedItem.statusLabel, currentLang)}
                  </p>
                </div>

                <p className="text-sm text-[#3F4952] leading-relaxed">
                  {t(selectedItem.detailedNotes, currentLang)}
                </p>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6DFD3] space-y-2 text-xs text-[#3F4952]">
                  <p>
                    <strong className="text-[#15191D]">
                      {t({ mr: 'अंमलबजावणी प्राधिकरण:', en: 'Implementing Agency:', hi: 'कार्यान्वयन एजेंसी:' }, currentLang)}{' '}
                    </strong>
                    {t(selectedItem.implementingAgency, currentLang)}
                  </p>
                  <p>
                    <strong className="text-[#15191D]">
                      {t({ mr: 'प्रलेखित भूमिका:', en: 'Documented Role:', hi: 'प्रलेखित भूमिका:' }, currentLang)}{' '}
                    </strong>
                    {t(selectedItem.representativeRole, currentLang)}
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={selectedItem.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bjp-btn-forest text-xs"
                  >
                    <span>{t(selectedItem.sourceLabel, currentLang)}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="bjp-btn-secondary text-xs min-h-[42px]"
                  >
                    {t({ mr: 'बंद करा', en: 'Close', hi: 'बंद करें' }, currentLang)}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
