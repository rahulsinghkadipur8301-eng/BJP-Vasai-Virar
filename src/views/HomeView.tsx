import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  ExternalLink,
  Landmark,
  MapPin,
  Phone,
  ShieldCheck
} from 'lucide-react';
import { Hero } from '../components/Hero';
import { DiscoverVasaiVirarExplorer } from '../components/explore/DiscoverVasaiVirarExplorer';
import { NagarsevakDirectory } from '../components/leadership/NagarsevakDirectory';
import { BvaMembershipSection } from '../components/membership/BvaMembershipSection';
import { BvaVideoGallery } from '../components/media/BvaVideoGallery';
import { SectionHeader } from '../components/common/SectionHeader';
import { SingleImageSlider, VisualSliderItem } from '../components/common/SingleImageSlider';
import { AnimatedCounter, BidirectionalReveal } from '../components/motion/BidirectionalReveal';
import { Lang, RouteId, t } from '../data/dossier/types';
import { GOVERNMENT_SCHEMES_DISCLAIMER } from '../data/dossier/workDossier';
import {
  FEATURED_JANSAMPARK_OFFICE,
  PUBLIC_CIVIC_HELPLINES
} from '../data/dossier/jansamparkOffices';

interface HomeViewProps {
  currentLang: Lang;
  onNavigate: (route: RouteId, subTab?: string, sourceSectionId?: string) => void;
  onJumpToNagarsevakRoster?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ currentLang, onNavigate }) => {
  const prefersReduced = Boolean(useReducedMotion());

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    const offset = window.innerWidth < 640 ? 70 : 82;
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
    window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  // 1. Leadership Single-Image Slider (strictly verified supplied portraits)
  const leadershipSlides = useMemo<VisualSliderItem[]>(
    () => [
      {
        id: 'lead-modi-shah',
        image: '/images/leaders/modi_shah_cutout.png',
        imageFit: 'portrait',
        imageAlt: {
          mr: 'मा. पंतप्रधान श्री नरेंद्र मोदी आणि केंद्रीय गृहमंत्री श्री अमित शाह',
          en: 'Hon. PM Shri Narendra Modi and Union Home Minister Shri Amit Shah',
          hi: 'माननीय प्रधानमंत्री श्री नरेंद्र मोदी और केंद्रीय गृह मंत्री श्री अमित शाह'
        },
        eyebrow: {
          mr: 'राष्ट्रीय नेतृत्व · भारत सरकार',
          en: 'National Leadership · Government of India',
          hi: 'राष्ट्रीय नेतृत्व · भारत सरकार'
        },
        title: {
          mr: 'मा. श्री नरेंद्र मोदी व श्री अमित शाह',
          en: 'Hon. Shri Narendra Modi & Shri Amit Shah',
          hi: 'माननीय श्री नरेंद्र मोदी एवं श्री अमित शाह'
        },
        subtitle: {
          mr: 'पंतप्रधान, भारत सरकार · केंद्रीय गृह व सहकार मंत्री',
          en: 'Prime Minister of India · Union Home & Cooperation Minister',
          hi: 'प्रधानमंत्री, भारत सरकार · केंद्रीय गृह एवं सहकारिता मंत्री'
        },
        description: {
          mr: 'विकसित भारत २०४७, मुंबई-अहमदाबाद बुलेट ट्रेन, वाढवण आंतरराष्ट्रीय बंदर आणि थेट जनकल्याण योजनांद्वारे पालघर व वसई-विरार प्रदेशाच्या विकासाला राष्ट्रीय बळ.',
          en: 'Guiding national infrastructure and citizen welfare across Palghar and Vasai-Virar, including high-speed rail, Vadhavan Port, housing, and healthcare coverage.',
          hi: 'विकसित भारत 2047, बुलेट ट्रेन, वाढवण बंदरगाह और प्रत्यक्ष जनकल्याण योजनाओं के माध्यम से पालघर व वसई-विरार के विकास को राष्ट्रीय गति।'
        },
        facts: [
          {
            label: { mr: 'अधिकृत संकेतस्थळ', en: 'Official Party Portal', hi: 'आधिकारिक पोर्टल' },
            value: { mr: 'bjp.org', en: 'bjp.org', hi: 'bjp.org' }
          },
          {
            label: { mr: 'स्थापना', en: 'BJP Founded', hi: 'स्थापना' },
            value: { mr: '६ एप्रिल १९८०', en: '6 April 1980', hi: '6 अप्रैल 1980' }
          }
        ],
        sourceAttribution: 'Supplied National Leadership Portrait · BJP Vasai-Virar Portal',
        ctaLabel: { mr: 'नेतृत्व परिचय पहा', en: 'View Leadership Profiles', hi: 'नेतृत्व विवरण देखें' },
        onCtaClick: () => onNavigate('leadership', undefined, 'home-leadership')
      },
      {
        id: 'lead-fadnavis',
        image: '/images/leaders/devendra_fadnavis.png',
        imageFit: 'portrait',
        imageAlt: {
          mr: 'महाराष्ट्राचे मुख्यमंत्री मा. श्री देवेंद्र फडणवीस',
          en: 'Chief Minister of Maharashtra Hon. Shri Devendra Fadnavis',
          hi: 'महाराष्ट्र के मुख्यमंत्री माननीय श्री देवेंद्र फडणवीस'
        },
        eyebrow: {
          mr: 'महाराष्ट्र राज्य नेतृत्व',
          en: 'Maharashtra State Leadership',
          hi: 'महाराष्ट्र राज्य नेतृत्व'
        },
        title: {
          mr: 'मा. श्री देवेंद्र फडणवीस',
          en: 'Hon. Shri Devendra Fadnavis',
          hi: 'माननीय श्री देवेंद्र फडणवीस'
        },
        subtitle: {
          mr: 'मुख्यमंत्री, महाराष्ट्र राज्य',
          en: 'Chief Minister of Maharashtra',
          hi: 'मुख्यमंत्री, महाराष्ट्र राज्य'
        },
        description: {
          mr: 'मुंबई महानगर प्रदेशातील ४०३ एमएलडी सूर्या पाणीपुरवठा योजना, विरार-अलिबाग मल्टीमॉडल कॉरिडॉर आणि पालघर जिल्ह्यातील औद्योगिक व रेल्वे विस्ताराचे नेतृत्व.',
          en: 'Driving MMRDA 403 MLD Surya bulk water supply, Virar-Alibaug Multimodal Corridor, suburban rail expansion, and coastal infrastructure for Vasai-Virar.',
          hi: 'एमएमआरडीए 403 एमएलडी सूर्या जलापूर्ति, विरार-अलिबाग कॉरिडोर और पालघर में रेल व औद्योगिक अवसंरचना का नेतृत्व।'
        },
        facts: [
          {
            label: { mr: 'राज्य संघटना', en: 'State Unit', hi: 'राज्य इकाई' },
            value: { mr: 'भाजप महाराष्ट्र (mahabjp.org)', en: 'BJP Maharashtra (mahabjp.org)', hi: 'भाजपा महाराष्ट्र (mahabjp.org)' }
          },
          {
            label: { mr: 'प्राधान्य', en: 'MMR Priority', hi: 'प्राथमिकता' },
            value: { mr: 'पाणी, रेल्वे व महामार्ग', en: 'Water, Rail & Expressways', hi: 'जल, रेल एवं राजमार्ग' }
          }
        ],
        sourceAttribution: 'Supplied State Leadership Portrait · BJP Maharashtra',
        ctaLabel: { mr: 'विकास प्रकल्प पहा', en: 'View State Projects', hi: 'विकास परियोजनाएँ देखें' },
        onCtaClick: () => onNavigate('development', undefined, 'home-leadership')
      },
      {
        id: 'lead-sneha-dube',
        image: '/images/leaders/sneha_dube_pandit.png',
        imageFit: 'portrait',
        imageAlt: {
          mr: 'आमदार अ‍ॅड. स्नेहा दुबे पंडित — १३३-वसई विधानसभा',
          en: 'MLA Adv. Sneha Dube Pandit — 133-Vasai Assembly',
          hi: 'विधायक एड. स्नेहा दुबे पंडित — 133-वसई विधानसभा'
        },
        eyebrow: {
          mr: '१३३-वसई विधानसभा मतदारसंघ',
          en: '133-Vasai Assembly Constituency',
          hi: '133-वसई विधानसभा क्षेत्र'
        },
        title: {
          mr: 'आमदार अ‍ॅड. स्नेहा दुबे पंडित',
          en: 'MLA Adv. Sneha Dube Pandit',
          hi: 'विधायक एड. स्नेहा दुबे पंडित'
        },
        subtitle: {
          mr: 'विधानसभा सदस्य, १३३-वसई · भाजप वसई-विरार',
          en: 'Member of Legislative Assembly, 133-Vasai · BJP Vasai-Virar',
          hi: 'विधायक, 133-वसई · भाजपा वसई-विरार'
        },
        description: {
          mr: 'नोव्हेंबर २०२४ मध्ये १३३-वसई मतदारसंघातून निवडून आलेल्या आमदार. वसई पूर्व-पश्चिमेतील पाणीपुरवठा, आरोग्य सेवा, ऐतिहासिक वारसा संवर्धन आणि स्थानिक जनसंपर्क कार्याचे नेतृत्व.',
          en: 'Elected in November 2024 from 133-Vasai. Focused on civic drinking water distribution, healthcare access, Vasai heritage conservation, and local ward engagement.',
          hi: 'नवंबर 2024 में 133-वसई से निर्वाचित विधायक। स्वच्छ जल वितरण, स्वास्थ्य सेवाओं, वसई धरोहर संरक्षण और वार्ड जनसंपर्क के लिए सक्रिय।'
        },
        facts: [
          {
            label: { mr: 'मतदारसंघ', en: 'Constituency', hi: 'निर्वाचन क्षेत्र' },
            value: { mr: '१३३-वसई (पालघर जिल्हा)', en: '133-Vasai (Palghar)', hi: '133-वसई (पालघर)' }
          },
          {
            label: { mr: 'स्थानिक मान्यता', en: 'Local Card Approval', hi: 'स्थानीय स्वीकृति' },
            value: { mr: 'भाजप वसई-विरार उपक्रम', en: 'BJP Vasai-Virar Initiative', hi: 'भाजपा वसई-विरार उपक्रम' }
          }
        ],
        sourceAttribution: 'Approved Portrait · MLA Adv. Sneha Dube Pandit (133-Vasai)',
        ctaLabel: { mr: 'वसई नेतृत्व व कार्यालये', en: 'Vasai Leadership & Offices', hi: 'वसई नेतृत्व एवं कार्यालय' },
        onCtaClick: () => onNavigate('leadership', undefined, 'home-leadership')
      },
      {
        id: 'lead-rajan-naik',
        image: '/images/leaders/rajan_naik.png',
        imageFit: 'portrait',
        imageAlt: {
          mr: 'आमदार श्री राजन बाळकृष्ण नाईक — १३२-नालासोपारा विधानसभा',
          en: 'MLA Shri Rajan Balkrishna Naik — 132-Nalasopara Assembly',
          hi: 'विधायक श्री राजन बालकृष्ण नाइक — 132-नालासोपारा विधानसभा'
        },
        eyebrow: {
          mr: '१३२-नालासोपारा विधानसभा मतदारसंघ',
          en: '132-Nalasopara Assembly Constituency',
          hi: '132-नालासोपारा विधानसभा क्षेत्र'
        },
        title: {
          mr: 'आमदार श्री राजन बाळकृष्ण नाईक',
          en: 'MLA Shri Rajan Balkrishna Naik',
          hi: 'विधायक श्री राजन बालकृष्ण नाइक'
        },
        subtitle: {
          mr: 'विधानसभा सदस्य, १३२-नालासोपारा · भाजप वसई-विरार',
          en: 'Member of Legislative Assembly, 132-Nalasopara · BJP Vasai-Virar',
          hi: 'विधायक, 132-नालासोपारा · भाजपा वसई-विरार'
        },
        description: {
          mr: 'नोव्हेंबर २०२४ मध्ये १३२-नालासोपारा मतदारसंघातून निवडून आलेले आमदार. प्रवासी रेल्वे सुविधा, पावसाळी जलनिचरा, नागरी मूलभूत सोयी आणि प्रभागस्तरीय संघटन बांधणीवर भर.',
          en: 'Elected in November 2024 from 132-Nalasopara. Focused on urban drainage, suburban station accessibility, civic services, and BJP Vasai-Virar ward coordination.',
          hi: 'नवंबर 2024 में 132-नालासोपारा से निर्वाचित विधायक। शहरी जल निकासी, यात्री स्टेशन सुविधा, नागरिक सेवाओं और वार्ड समन्वय पर केंद्रित।'
        },
        facts: [
          {
            label: { mr: 'मतदारसंघ', en: 'Constituency', hi: 'निर्वाचन क्षेत्र' },
            value: { mr: '१३२-नालासोपारा (पालघर)', en: '132-Nalasopara (Palghar)', hi: '132-नालासोपारा (पालघर)' }
          },
          {
            label: { mr: 'स्थानिक मान्यता', en: 'Local Card Approval', hi: 'स्थानीय स्वीकृति' },
            value: { mr: 'भाजप वसई-विरार उपक्रम', en: 'BJP Vasai-Virar Initiative', hi: 'भाजपा वसई-विरार उपक्रम' }
          }
        ],
        sourceAttribution: 'Approved Portrait · MLA Rajan Balkrishna Naik (132-Nalasopara)',
        ctaLabel: { mr: 'नालासोपारा नेतृत्व पहा', en: 'Nalasopara Leadership', hi: 'नालासोपारा नेतृत्व देखें' },
        onCtaClick: () => onNavigate('leadership', undefined, 'home-leadership')
      }
    ],
    [onNavigate]
  );

  // 2. Development & Infrastructure Single-Image Slider (5 distinct verified regional photos)
  const infrastructureSlides = useMemo<VisualSliderItem[]>(
    () => [
      {
        id: 'infra-surya',
        image: '/images/verified/surya_regional_water_supply_project.png',
        imageAlt: {
          mr: 'एमएमआरडीए सूर्या ४०३ एमएलडी प्रादेशिक पाणीपुरवठा प्रकल्प',
          en: 'MMRDA Surya 403 MLD Regional Bulk Water Supply Project',
          hi: 'एमएमआरडीए सूर्या 403 एमएलडी क्षेत्रीय जलापूर्ति परियोजना'
        },
        eyebrow: { mr: 'पाणीपुरवठा · MMRDA', en: 'Bulk Water Supply · MMRDA', hi: 'जलापूर्ति · MMRDA' },
        title: {
          mr: 'सूर्या प्रादेशिक पाणीपुरवठा प्रकल्प (४०३ एमएलडी)',
          en: 'Surya Regional Water Supply Scheme (403 MLD)',
          hi: 'सूर्या क्षेत्रीय जलापूर्ति योजना (403 एमएलडी)'
        },
        locationOrMeta: {
          mr: 'वसई, विरार, नालासोपारा व नायगाव · अंमलबजावणी: MMRDA / VVCMC',
          en: 'Vasai, Virar, Nalasopara & Naigaon · Implementing Authority: MMRDA / VVCMC',
          hi: 'वसई, विरार, नालासोपारा एवं नायगांव · एजेंसी: MMRDA / VVCMC'
        },
        description: {
          mr: 'कवडास बंधाऱ्यातून पाणी उचलून सूर्या नगर जलशुद्धीकरण केंद्राद्वारे वसई-विरार शहराला १८५ एमएलडी अतिरिक्त शुद्ध पाणी पुरवणारा टप्पा सुरू झाला आहे.',
          en: 'Lifting raw water from Kawadas weir and treating it at Surya Nagar WTP to augment bulk drinking water supply for Vasai-Virar and Palghar residents.',
          hi: 'कवडास बांध से जल लाकर सूर्या नगर शोधन संयंत्र के माध्यम से वसई-विरार को अतिरिक्त पेयजल आपूर्ति करने वाली प्रमुख क्षेत्रीय परियोजना।'
        },
        facts: [
          {
            label: { mr: 'एकूण क्षमता', en: 'Total Capacity', hi: 'कुल क्षमता' },
            value: { mr: '४०३ एमएलडी (१८५ एमएलडी VVCMC)', en: '403 MLD (185 MLD VVCMC)', hi: '403 एमएलडी (185 एमएलडी VVCMC)' }
          },
          {
            label: { mr: 'अंमलबजावणी प्राधिकरण', en: 'Authority', hi: 'प्राधिकरण' },
            value: { mr: 'MMRDA, महाराष्ट्र शासन', en: 'MMRDA, Govt. of Maharashtra', hi: 'MMRDA, महाराष्ट्र सरकार' }
          }
        ],
        sourceAttribution: 'MMRDA Regional Documentation · Surya 403 MLD Water Scheme',
        ctaLabel: { mr: 'प्रकल्प तपशील पहा', en: 'View Project Details', hi: 'परियोजना विवरण देखें' },
        onCtaClick: () => onNavigate('development', undefined, 'home-development')
      },
      {
        id: 'infra-rail-vasai',
        image: '/images/verified/vasai_road_station.jpg',
        imageAlt: {
          mr: 'वसई रोड रेल्वे जंक्शन आणि पश्चिम रेल्वे उपनगरी मार्ग',
          en: 'Vasai Road Railway Station Junction on Western Railway',
          hi: 'वसई रोड रेलवे जंक्शन — पश्चिम रेलवे उपनगरीय कॉरिडोर'
        },
        eyebrow: { mr: 'उपनगरी रेल्वे · MRVC / पश्चिम रेल्वे', en: 'Suburban Rail · MRVC / WR', hi: 'उपनगरीय रेल · MRVC / WR' },
        title: {
          mr: 'विरार–डहाणू चौपदरीकरण व वसई रोड जंक्शन सुधारणा',
          en: 'Virar–Dahanu Quadrupling & Vasai Road Hub Upgrades',
          hi: 'विरार–दहाणू चौहरीकरण एवं वसई रोड जंक्शन विकास'
        },
        locationOrMeta: {
          mr: 'वसई रोड – विरार – डहाणू मार्ग · अंमलबजावणी: MRVC (MUTP-III)',
          en: 'Vasai Road – Virar – Dahanu Corridor · Authority: MRVC (MUTP-III)',
          hi: 'वसई रोड – विरार – दहाणू कॉरिडोर · एजेंसी: MRVC (MUTP-III)'
        },
        description: {
          mr: 'विरार ते डहाणू रोड ६४ किमी मार्गाचे चौपदरीकरण आणि वसई रोड स्थानकावरील प्रवासी सुविधा विस्तारामुळे लाखो दैनंदिन प्रवाशांची गर्दी कमी होण्यास मदत.',
          en: 'The 64 km Virar–Dahanu third and fourth railway lines under MUTP-III separate suburban and long-distance trains to relieve daily peak commuter congestion.',
          hi: 'MUTP-III के तहत 64 किमी विरार–दहाणू रेल चौहरीकरण से उपनगरीय और लंबी दूरी की ट्रेनों के संचालन में सुगमता और यात्री सुविधा में वृद्धि।'
        },
        facts: [
          {
            label: { mr: 'लांबी', en: 'Corridor Length', hi: 'कॉरिडोर लंबाई' },
            value: { mr: '६४ किमी (विरार–डहाणू)', en: '64 km (Virar–Dahanu)', hi: '64 किमी (विरार–दहाणू)' }
          },
          {
            label: { mr: 'अंमलबजावणी', en: 'Implementing Agency', hi: 'क्रियान्वयन एजेंसी' },
            value: { mr: 'MRVC / भारतीय रेल्वे', en: 'MRVC / Indian Railways', hi: 'MRVC / भारतीय रेल' }
          }
        ],
        sourceAttribution: 'Wikimedia Commons Regional Archive · Vasai Road Junction',
        ctaLabel: { mr: 'रेल्वे प्रकल्प पहा', en: 'Explore Rail Upgrades', hi: 'रेल परियोजनाएँ देखें' },
        onCtaClick: () => onNavigate('development', undefined, 'home-development')
      },
      {
        id: 'infra-highway',
        image: '/images/verified/maharashtra_highway.jpg',
        imageAlt: {
          mr: 'विरार-अलिबाग मल्टीमॉडल कॉरिडॉर आणि NH-48 महामार्ग संपर्क',
          en: 'Regional Expressway and NH-48 Highway Connectivity',
          hi: 'विरार-अलिबाग मल्टीमॉडल कॉरिडोर एवं NH-48 राजमार्ग'
        },
        eyebrow: { mr: 'महामार्ग व कॉरिडॉर · MSRDC / NHAI', en: 'Expressway · MSRDC / NHAI', hi: 'राजमार्ग · MSRDC / NHAI' },
        title: {
          mr: 'विरार–अलिबाग मल्टीमॉडल कॉरिडॉर व NH-48 काँक्रीटीकरण',
          en: 'Virar–Alibaug Multimodal Corridor & NH-48 Upgrades',
          hi: 'विरार–अलिबाग मल्टीमॉडल कॉरिडोर एवं NH-48 सुधार'
        },
        locationOrMeta: {
          mr: 'नवघर (विरार) – भिवंडी – पनवेल – अलिबाग · अंमलबजावणी: MSRDC / NHAI',
          en: 'Navghar (Virar) – Bhiwandi – Panvel – Alibaug · Authority: MSRDC / NHAI',
          hi: 'नवघर (विरार) – भिवंडी – पनवेल – अलिबाग · एजेंसी: MSRDC / NHAI'
        },
        description: {
          mr: '१२६ किमी लांबीचा विरार–अलिबाग कॉरिडॉर आणि मुंबई-अहमदाबाद राष्ट्रीय महामार्गाच्या काँक्रीटीकरणामुळे वसई-विरार थेट नवी मुंबई विमानतळ व जेएनपीएशी जोडले जाणार.',
          en: 'The 126 km access-controlled multimodal corridor and NH-48 white-topping upgrades link Virar directly with Navi Mumbai Airport, JNPA, and MMR logistics hubs.',
          hi: '126 किमी लंबा मल्टीमॉडल कॉरिडोर और NH-48 सुधार कार्य वसई-विरार को नवी मुंबई हवाई अड्डे और प्रमुख आर्थिक केंद्रों से सीधे जोड़ेंगे।'
        },
        facts: [
          {
            label: { mr: 'एकूण अंतर', en: 'Corridor Span', hi: 'कुल लंबाई' },
            value: { mr: '१२६ किमी (८ ते १४ मार्गिका)', en: '126 km (8–14 Lanes)', hi: '126 किमी (8–14 लेन)' }
          },
          {
            label: { mr: 'प्राधिकरण', en: 'Authority', hi: 'प्राधिकरण' },
            value: { mr: 'MSRDC व NHAI', en: 'MSRDC & NHAI', hi: 'MSRDC एवं NHAI' }
          }
        ],
        sourceAttribution: 'Wikimedia Commons · Maharashtra Highway Connectivity Archive',
        ctaLabel: { mr: 'महामार्ग माहिती पहा', en: 'View Corridor Details', hi: 'कॉरिडोर विवरण देखें' },
        onCtaClick: () => onNavigate('development', undefined, 'home-development')
      },
      {
        id: 'infra-creek-bridge',
        image: '/images/verified/vasai_creek_bridge.jpg',
        imageAlt: {
          mr: 'वसई खाडी पूल आणि मुंबई-पालघर संपर्क मार्ग',
          en: 'Vasai Creek Bridge connecting Palghar and Mumbai',
          hi: 'वसई खाड़ी पुल — पालघर और मुंबई संपर्क मार्ग'
        },
        eyebrow: { mr: 'खाडी संपर्क व प्रवासी वाहतूक', en: 'Creek Crossing & Mobility', hi: 'खाड़ी संपर्क एवं यातायात' },
        title: {
          mr: 'वसई–भाईंदर खाडी पूल व जलवाहतूक संपर्क',
          en: 'Vasai–Bhayandar Creek Bridge & Ro-Ro Ferry Link',
          hi: 'वसई–भायंदर खाड़ी पुल एवं रो-रो फेरी सेवा'
        },
        locationOrMeta: {
          mr: 'वसई किल्ला – भाईंदर खाडी · अंमलबजावणी: MMRDA / महाराष्ट्र सागरी मंडळ',
          en: 'Vasai – Bhayandar Creek · Authority: MMRDA / Maharashtra Maritime Board',
          hi: 'वसई – भायंदर खाड़ी · एजेंसी: MMRDA / महाराष्ट्र समुद्री बोर्ड'
        },
        description: {
          mr: 'वसई ते भाईंदर रो-रो फेरी सेवेसह प्रस्तावित खाडी पुलामुळे नायगाव, वसई आणि मीरा-भाईंदरमधील प्रवास वेळ लक्षणीयरीत्या कमी होत आहे.',
          en: 'Complementing the active Vasai–Bhayandar Ro-Ro ferry service, the planned creek bridge aims to cut daily road travel time between Vasai-Virar and Mira-Bhayandar.',
          hi: 'वसई–भायंदर रो-रो फेरी सेवा और प्रस्तावित खाड़ी पुल से वसई-विरार तथा मीरा-भायंदर के बीच दैनिक यात्रा समय में भारी कमी।'
        },
        facts: [
          {
            label: { mr: 'क्षेत्र', en: 'Linkage', hi: 'संपर्क' },
            value: { mr: 'वसई – नायगाव – भाईंदर', en: 'Vasai – Naigaon – Bhayandar', hi: 'वसई – नायगांव – भायंदर' }
          },
          {
            label: { mr: 'प्राधिकरण', en: 'Authority', hi: 'प्राधिकरण' },
            value: { mr: 'MMRDA / MMB', en: 'MMRDA / MMB', hi: 'MMRDA / MMB' }
          }
        ],
        sourceAttribution: 'Wikimedia Commons · Vasai Creek Bridge Regional Archive',
        ctaLabel: { mr: 'सविस्तर पहा', en: 'View Details', hi: 'विस्तार से देखें' },
        onCtaClick: () => onNavigate('development', undefined, 'home-development')
      },
      {
        id: 'infra-skywalk',
        image: '/images/verified/vasai_skywalk.jpg',
        imageAlt: {
          mr: 'वसई नागरी पादचारी स्कायवॉक व वाहतूक सुधारणा',
          en: 'Vasai Urban Pedestrian Skywalk and Station Access',
          hi: 'वसई शहरी स्काईवॉक एवं स्टेशन परिसर'
        },
        eyebrow: { mr: 'नागरी सुविधा · VVCMC', en: 'Civic Amenities · VVCMC', hi: 'नागरिक सुविधा · VVCMC' },
        title: {
          mr: 'स्थानक परिसर सुधारणा, पादचारी स्कायवॉक व पावसाळी निचरा',
          en: 'Station Access, Urban Skywalks & Monsoon Drainage',
          hi: 'स्टेशन परिसर सुधार, स्काईवॉक एवं जल निकासी'
        },
        locationOrMeta: {
          mr: 'वसई, नालासोपारा, विरार व नायगाव · अंमलबजावणी: VVCMC',
          en: 'Vasai, Nalasopara, Virar & Naigaon · Municipal Authority: VVCMC',
          hi: 'वसई, नालासोपारा, विरार व नायगांव · निकाय: VVCMC'
        },
        description: {
          mr: 'वसई-विरार महापालिकेच्या २९ प्रभागांमधील रस्ते काँक्रीटीकरण, सुरक्षित पादचारी मार्ग, पथदिवे आणि पावसाळी जलनिचरा प्रकल्पांचा समन्वित पाठपुरावा.',
          en: 'Ward-level civic upgrades across all 29 VVCMC prabhags focusing on safer commuter access, street lighting, concrete roads, and monsoon stormwater drains.',
          hi: 'वसई-विरार नगर निगम के 29 प्रभागों में सुरक्षित पैदल मार्ग, सड़क कांक्रीटीकरण, स्ट्रीट लाइट और वर्षा जल निकासी पर केंद्रित कार्य।'
        },
        facts: [
          {
            label: { mr: 'महानगरपालिका', en: 'Municipality', hi: 'नगर निगम' },
            value: { mr: 'VVCMC (२९ प्रभाग)', en: 'VVCMC (29 Prabhags)', hi: 'VVCMC (29 प्रभाग)' }
          },
          {
            label: { mr: 'भाजप नगरसेवक', en: 'BJP Corporators', hi: 'भाजपा पार्षद' },
            value: { mr: '४३ निर्वाचित सदस्य', en: '43 Elected Members', hi: '43 निर्वाचित सदस्य' }
          }
        ],
        sourceAttribution: 'Wikimedia Commons · Vasai Civic Mobility Archive',
        ctaLabel: { mr: 'सर्व प्रकल्प पहा', en: 'All Projects', hi: 'सभी परियोजनाएँ' },
        onCtaClick: () => onNavigate('development', undefined, 'home-development')
      }
    ],
    [onNavigate]
  );

  // 3. Government Schemes Single-Image Slider (distinct verified regional photography)
  const schemeSlides = useMemo<VisualSliderItem[]>(
    () => [
      {
        id: 'scheme-pmay',
        image: '/images/verified/surya_aerial_treatment_plant.png',
        imageAlt: {
          mr: 'शहरी गृहनिर्माण व पाणीपुरवठा सुविधा — वसई-विरार',
          en: 'Urban housing and water infrastructure serving Vasai-Virar',
          hi: 'वसई-विरार में शहरी आवास एवं जलापूर्ति सुविधा'
        },
        eyebrow: {
          mr: 'केंद्र शासन योजना · गृहनिर्माण व नागरी कार्य मंत्रालय',
          en: 'Central Government Scheme · MoHUA',
          hi: 'केंद्र सरकार योजना · आवासन एवं शहरी कार्य मंत्रालय'
        },
        title: {
          mr: 'प्रधानमंत्री आवास योजना (शहरी) व अमृत २.०',
          en: 'Pradhan Mantri Awas Yojana (Urban) & AMRUT 2.0',
          hi: 'प्रधानमंत्री आवास योजना (शहरी) एवं अमृत 2.0'
        },
        locationOrMeta: {
          mr: 'अधिकृत पोर्टल: pmaymis.gov.in · कोणत्याही पक्ष सदस्यत्वाशिवाय सर्व पात्र नागरिकांसाठी',
          en: 'Official Portal: pmaymis.gov.in · Open to all eligible citizens regardless of party affiliation',
          hi: 'आधिकारिक पोर्टल: pmaymis.gov.in · सभी पात्र नागरिकों के लिए उपलब्ध'
        },
        description: {
          mr: 'आर्थिकदृष्ट्या दुर्बल व मध्यमवर्गीय कुटुंबांसाठी परवडणारी घरे तसेच अमृत २.० अंतर्गत सुरक्षित नळ पाणीपुरवठा व सांडपाणी व्यवस्थापनास शासकीय सहाय्य.',
          en: 'Affordable urban housing support for eligible EWS, LIG, and MIG families alongside AMRUT 2.0 municipal drinking water and urban sanitation upgrades.',
          hi: 'पात्र परिवारों के लिए किफायती शहरी आवास सहायता तथा अमृत 2.0 के अंतर्गत स्वच्छ पेयजल और शहरी स्वच्छता सुविधाओं का विस्तार।'
        },
        facts: [
          {
            label: { mr: 'अंमलबजावणी', en: 'Administered By', hi: 'प्रशासन' },
            value: { mr: 'भारत सरकार / MHADA / VVCMC', en: 'Govt. of India / MHADA / VVCMC', hi: 'भारत सरकार / MHADA / VVCMC' }
          },
          {
            label: { mr: 'पात्रता', en: 'Eligibility', hi: 'पात्रता' },
            value: { mr: 'अधिकृत शासकीय निकषानुसार', en: 'As per official portal criteria', hi: 'आधिकारिक मानदंडों के अनुसार' }
          }
        ],
        sourceAttribution: 'Regional Civic Infrastructure Photo · Official Scheme Info: pmaymis.gov.in',
        ctaLabel: { mr: 'योजना मार्गदर्शिका पहा', en: 'View Scheme Directory', hi: 'योजना निर्देशिका देखें' },
        onCtaClick: () => onNavigate('work', undefined, 'home-work')
      },
      {
        id: 'scheme-ayushman',
        image: '/images/verified/viva_college_virar.png',
        imageAlt: {
          mr: 'विरार परिसरातील शैक्षणिक व सामाजिक नागरी सुविधा',
          en: 'Community education and citizen welfare institutions in Virar',
          hi: 'विरार क्षेत्र में शैक्षणिक एवं सामाजिक नागरिक संस्थान'
        },
        eyebrow: {
          mr: 'आरोग्य संरक्षण · केंद्र व महाराष्ट्र शासन',
          en: 'Healthcare Coverage · Central & State Government',
          hi: 'स्वास्थ्य सुरक्षा · केंद्र एवं महाराष्ट्र सरकार'
        },
        title: {
          mr: 'आयुष्मान भारत (PM-JAY) व महात्मा जोतिराव फुले जन आरोग्य योजना',
          en: 'Ayushman Bharat (PM-JAY) & MJPJAY Healthcare Cover',
          hi: 'आयुष्मान भारत (PM-JAY) एवं महात्मा फुले जन आरोग्य योजना'
        },
        locationOrMeta: {
          mr: 'अधिकृत पोर्टल: beneficiary.nha.gov.in · ₹५ लाखांपर्यंत कॅशलेस उपचार',
          en: 'Official Portal: beneficiary.nha.gov.in · Up to ₹5 Lakh Cashless Hospitalisation',
          hi: 'आधिकारिक पोर्टल: beneficiary.nha.gov.in · ₹5 लाख तक कैशलेस उपचार'
        },
        description: {
          mr: 'महाराष्ट्रातील एकत्रित आयुष्मान व जन आरोग्य योजनेंतर्गत पात्र कुटुंबांना आणि ७० वर्षांवरील ज्येष्ठ नागरिकांना सूचीबद्ध रुग्णालयांत ₹५ लाखांपर्यंत कॅशलेस उपचार.',
          en: 'Integrated health protection providing up to ₹5 lakh cashless secondary and tertiary treatment at empanelled hospitals for eligible families and senior citizens aged 70+.',
          hi: 'एकीकृत स्वास्थ्य सुरक्षा योजना के अंतर्गत पात्र परिवारों और 70+ वरिष्ठ नागरिकों को सूचीबद्ध अस्पतालों में ₹5 लाख तक कैशलेस उपचार।'
        },
        facts: [
          {
            label: { mr: 'कवच मर्यादा', en: 'Coverage Limit', hi: 'कवर सीमा' },
            value: { mr: '₹५ लाख प्रति कुटुंब/वर्ष', en: '₹5 Lakh per family / year', hi: '₹5 लाख प्रति परिवार / वर्ष' }
          },
          {
            label: { mr: 'पोर्टल', en: 'Official Portal', hi: 'आधिकारिक पोर्टल' },
            value: { mr: 'pmjay.gov.in / jeevanadayee.gov.in', en: 'pmjay.gov.in / jeevanadayee.gov.in', hi: 'pmjay.gov.in / jeevanadayee.gov.in' }
          }
        ],
        sourceAttribution: 'Virar Community Campus Archive · Official Info: pmjay.gov.in',
        ctaLabel: { mr: 'सर्व योजना पहा', en: 'All Citizen Schemes', hi: 'सभी योजनाएँ देखें' },
        onCtaClick: () => onNavigate('work', undefined, 'home-work')
      },
      {
        id: 'scheme-ladki-bahin',
        image: '/images/verified/nalasopara_station.jpg',
        imageAlt: {
          mr: 'नालासोपारा व वसई-विरारमधील नागरिक व महिला सक्षमीकरण उपक्रम',
          en: 'Everyday commuters and families across Nalasopara and Vasai-Virar',
          hi: 'नालासोपारा और वसई-विरार के नागरिक एवं परिवार'
        },
        eyebrow: {
          mr: 'महिला सक्षमीकरण · महाराष्ट्र शासन',
          en: 'Women Empowerment · Government of Maharashtra',
          hi: 'महिला सशक्तिकरण · महाराष्ट्र सरकार'
        },
        title: {
          mr: 'मुख्यमंत्री माझी लाडकी बहीण योजना व लखपती दीदी',
          en: 'Mukhyamantri Majhi Ladki Bahin & Lakhpati Didi',
          hi: 'मुख्यमंत्री माझी लाडकी बहिन एवं लखपति दीदी योजना'
        },
        locationOrMeta: {
          mr: 'अधिकृत पोर्टल: ladakibahin.maharashtra.gov.in · महिला व बाल विकास विभाग',
          en: 'Official Portal: ladakibahin.maharashtra.gov.in · Women & Child Development Dept.',
          hi: 'आधिकारिक पोर्टल: ladakibahin.maharashtra.gov.in · महिला एवं बाल विकास विभाग'
        },
        description: {
          mr: 'महाराष्ट्र शासनामार्फत पात्र महिलांना थेट बँक खात्यात (DBT) मासिक आर्थिक सहाय्य तसेच बचत गटांना स्वयंरोजगार व कौशल्य विकासासाठी सहाय्य.',
          en: 'Direct Benefit Transfer (DBT) financial assistance for eligible women in Maharashtra alongside self-help group micro-enterprise support through official state channels.',
          hi: 'पात्र महिलाओं को सीधे बैंक खाते (DBT) में मासिक आर्थिक सहायता तथा महिला स्वयं सहायता समूहों को स्वरोजगार प्रोत्साहन।'
        },
        facts: [
          {
            label: { mr: 'विभाग', en: 'Department', hi: 'विभाग' },
            value: { mr: 'महिला व बाल विकास, महाराष्ट्र', en: 'WCD Dept., Maharashtra', hi: 'महिला एवं बाल विकास, महाराष्ट्र' }
          },
          {
            label: { mr: 'अर्ज माध्यम', en: 'Application', hi: 'आवेदन माध्यम' },
            value: { mr: 'अधिकृत शासकीय पोर्टल / सेतू', en: 'Official State Portal / Setu', hi: 'आधिकारिक पोर्टल / सेतु केंद्र' }
          }
        ],
        sourceAttribution: 'Wikimedia Commons · Nalasopara Civic Life · Info: ladakibahin.maharashtra.gov.in',
        ctaLabel: { mr: 'योजना तपशील पहा', en: 'View Scheme Details', hi: 'योजना विवरण देखें' },
        onCtaClick: () => onNavigate('work', undefined, 'home-work')
      },
      {
        id: 'scheme-mudra',
        image: '/images/verified/rajodi_beach.jpg',
        imageAlt: {
          mr: 'वसई-विरार किनारपट्टीतील स्थानिक लघुउद्योग, मत्स्यव्यवसाय व पर्यटन',
          en: 'Coastal livelihoods, small enterprises, and tourism in Vasai-Virar West',
          hi: 'वसई-विरार तटीय क्षेत्र में लघु उद्योग, मत्स्य एवं पर्यटन'
        },
        eyebrow: {
          mr: 'स्वयंरोजगार व किनारी विकास · भारत सरकार',
          en: 'Self-Employment & Coastal Livelihoods · Govt. of India',
          hi: 'स्वरोजगार एवं तटीय विकास · भारत सरकार'
        },
        title: {
          mr: 'प्रधानमंत्री मुद्रा योजना, पीएम स्वनिधी व मत्स्य संपदा योजना',
          en: 'PM Mudra Yojana, PM SVANidhi & Matsya Sampada',
          hi: 'पीएम मुद्रा योजना, पीएम स्वनिधि एवं मत्स्य संपदा योजना'
        },
        locationOrMeta: {
          mr: 'अधिकृत पोर्टल: mudra.org.in · pmsvanidhi.mohua.gov.in · pmmsy.dof.gov.in',
          en: 'Official Portals: mudra.org.in · pmsvanidhi.mohua.gov.in · pmmsy.dof.gov.in',
          hi: 'आधिकारिक पोर्टल: mudra.org.in · pmsvanidhi.mohua.gov.in · pmmsy.dof.gov.in'
        },
        description: {
          mr: 'वसई-विरारमधील लघुउद्योजक, फेरीवाले आणि अर्नाळा-नायगाव-वसई कोळी बांधवांसाठी विनातारण खेळते भांडवल व आधुनिक मत्स्यव्यवसाय अनुदान योजना.',
          en: 'Collateral-free micro-enterprise credit, street vendor working capital, and modern coastal fisheries modernization grants accessible through nationalised banks.',
          hi: 'लघु उद्यमियों, स्ट्रीट वेंडरों और अर्नाला-वसई के मछुआरा भाइयों के लिए बिना गारंटी कार्यशील पूंजी एवं आधुनिक मत्स्य अनुदान।'
        },
        facts: [
          {
            label: { mr: 'लाभ क्षेत्र', en: 'Key Beneficiaries', hi: 'प्रमुख लाभार्थी' },
            value: { mr: 'लघुउद्योजक, फेरीवाले, मच्छीमार', en: 'MSMEs, Vendors & Fishers', hi: 'लघु उद्यमी, वेंडर एवं मछुआरे' }
          },
          {
            label: { mr: 'बँक माध्यम', en: 'Channel', hi: 'माध्यम' },
            value: { mr: 'अधिकृत बँका व जनसमर्थ पोर्टल', en: 'Scheduled Banks / JanSamarth', hi: 'बैंक एवं जनसमर्थ पोर्टल' }
          }
        ],
        sourceAttribution: 'Wikimedia Commons · Rajodi Coast · Official Info: mudra.org.in',
        ctaLabel: { mr: 'सर्व शासकीय योजना पहा', en: 'Explore All Schemes', hi: 'सभी योजनाएँ देखें' },
        onCtaClick: () => onNavigate('work', undefined, 'home-work')
      }
    ],
    [onNavigate]
  );

  // 4. Regional Heritage & Historical Timeline Single-Image Slider (5 distinct verified photos)
  const heritageSlides = useMemo<VisualSliderItem[]>(
    () => [
      {
        id: 'heritage-vasai-fort',
        image: '/images/verified/vasai_fort.jpg',
        imageAlt: {
          mr: 'ऐतिहासिक किल्ले वसई — चिमाजीअप्पांच्या विजयाचा वारसा',
          en: 'Historic Vasai Fort (Bassein Fort) ramparts and heritage complex',
          hi: 'ऐतिहासिक वसई किला — राष्ट्रीय संरक्षित स्मारक'
        },
        eyebrow: {
          mr: 'ऐतिहासिक वारसा · १७३९ वसई मोहीम',
          en: 'Historic Heritage · 1739 Maratha Campaign',
          hi: 'ऐतिहासिक धरोहर · 1739 मराठा अभियान'
        },
        title: {
          mr: 'किल्ले वसई — शौर्य आणि प्राचीन सागरी वारसा',
          en: 'Vasai Fort — Maratha Valour & Coastal Heritage',
          hi: 'वसई किला — मराठा शौर्य एवं समुद्री धरोहर'
        },
        locationOrMeta: {
          mr: 'किल्ले वसई, वसई पश्चिम · भारतीय पुरातत्त्व सर्वेक्षण (ASI) संरक्षित स्मारक',
          en: 'Vasai West · Archaeological Survey of India (ASI) National Monument',
          hi: 'वसई पश्चिम · भारतीय पुरातत्व सर्वेक्षण (ASI) संरक्षित स्मारक'
        },
        description: {
          mr: 'नरवीर चिमाजीअप्पांच्या नेतृत्वाखाली १७३९ मध्ये मराठ्यांनी जिंकलेला ऐतिहासिक किल्ले वसई आजही वसई-विरारच्या अस्मितेचे व पर्यटनाचे केंद्रबिंदू आहे.',
          en: 'Won by Maratha forces under Chimaji Appa in 1739, the sprawling coastal fortifications of Vasai Fort remain an iconic ASI-protected monument of Palghar district.',
          hi: '1739 में चिमाजीअप्पा के नेतृत्व में मराठों द्वारा विजित ऐतिहासिक वसई किला आज भी पालघर जिले का प्रमुख राष्ट्रीय स्मारक और सांस्कृतिक गौरव है।'
        },
        sourceAttribution: 'Wikimedia Commons · ASI National Monument, Vasai Fort',
        ctaLabel: { mr: 'ऐतिहासिक प्रवास पहा', en: 'Explore Historical Timeline', hi: 'ऐतिहासिक यात्रा देखें' },
        onCtaClick: () => onNavigate('about', 'timeline', 'home-history')
      },
      {
        id: 'heritage-sopara',
        image: '/images/verified/sopara_stupa.jpg',
        imageAlt: {
          mr: 'प्राचीन सोपारा बौद्ध स्तूप — नालासोपारा',
          en: 'Ancient Sopara Buddhist Stupa archaeological site in Nalasopara',
          hi: 'प्राचीन सोपारा बौद्ध स्तूप — नालासोपारा'
        },
        eyebrow: {
          mr: 'मौर्यकालीन वारसा · प्राचीन शूर्पारक बंदर',
          en: 'Mauryan Heritage · Ancient Shurparaka Port',
          hi: 'मौर्यकालीन धरोहर · प्राचीन शूर्पारक बंदरगाह'
        },
        title: {
          mr: 'प्राचीन सोपारा बौद्ध स्तूप (नालासोपारा)',
          en: 'Ancient Sopara Buddhist Stupa (Nalasopara)',
          hi: 'प्राचीन सोपारा बौद्ध स्तूप (नालासोपारा)'
        },
        locationOrMeta: {
          mr: 'नालासोपारा पश्चिम · सम्राट अशोक शिलालेख स्थान · ASI संरक्षित',
          en: 'Nalasopara West · Ashokan Edict Heritage · ASI Protected Site',
          hi: 'नालासोपारा पश्चिम · सम्राट अशोक शिलालेख स्थल · ASI संरक्षित'
        },
        description: {
          mr: 'प्राचीन भारतातील समृद्ध सागरी व्यापारी बंदर ‘शूर्पारक’ येथे सम्राट अशोकांचे शिलालेख व बौद्ध स्तूपाचे अवशेष आढळले आहेत.',
          en: 'Once the thriving ancient maritime port of Shurparaka, Nalasopara preserves the Mauryan-era Sopara Stupa and historic links to Emperor Ashoka’s rock edicts.',
          hi: 'प्राचीन भारत के प्रमुख व्यापारिक बंदरगाह शूर्पारक में स्थित यह मौर्यकालीन स्तूप सम्राट अशोक के शिलालेखों की ऐतिहासिक विरासत का प्रमाण है।'
        },
        sourceAttribution: 'Wikimedia Commons · ASI Protected Monument, Sopara Stupa',
        ctaLabel: { mr: 'प्रादेशिक नकाशा पहा', en: 'Explore Regional Map', hi: 'क्षेत्रीय मानचित्र देखें' },
        onCtaClick: () => onNavigate('explore', undefined, 'home-history')
      },
      {
        id: 'heritage-arnala',
        image: '/images/verified/arnala_fort.jpg',
        imageAlt: {
          mr: 'जंजिरे अर्नाळा जलदुर्ग — विरार पश्चिम किनारा',
          en: 'Arnala Island Sea Fort off Virar West coast',
          hi: 'अर्नाला जलदुर्ग — विरार पश्चिम तट'
        },
        eyebrow: {
          mr: 'सागरी जलदुर्ग · विरार पश्चिम',
          en: 'Island Sea Fort · Virar West',
          hi: 'समुद्री जलदुर्ग · विरार पश्चिम'
        },
        title: {
          mr: 'जंजिरे अर्नाळा जलदुर्ग',
          en: 'Janjire Arnala Island Sea Fort',
          hi: 'जंजीरे अर्नाला समुद्री जलदुर्ग'
        },
        locationOrMeta: {
          mr: 'अर्नाळा बेट, विरार पश्चिम · ऐतिहासिक किनारी किल्ला',
          en: 'Arnala Island, Virar West · Historic Coastal Fortification',
          hi: 'अर्नाला द्वीप, विरार पश्चिम · ऐतिहासिक तटीय किला'
        },
        description: {
          mr: 'वैतरणा नदीच्या मुखावर वसलेला अर्नाळा जलदुर्ग कोकण किनारपट्टीच्या सागरी संरक्षणाचा आणि मच्छीमार संस्कृतीचा जिवंत ठेवा आहे.',
          en: 'Guarding the mouth of the Vaitarna river off Virar West, Arnala Sea Fort showcases resilient maritime architecture and vibrant Konkan coastal heritage.',
          hi: 'वैतरणा नदी के मुहाने पर स्थित अर्नाला जलदुर्ग कोंकण तट की सामुद्रिक सुरक्षा और स्थानीय तटीय संस्कृति की जीवंत पहचान है।'
        },
        sourceAttribution: 'Wikimedia Commons · Palghar District Heritage Archive',
        ctaLabel: { mr: 'स्थानिक पर्यटन पहा', en: 'Explore Landmarks', hi: 'प्रमुख स्थल देखें' },
        onCtaClick: () => onNavigate('explore', undefined, 'home-history')
      },
      {
        id: 'heritage-jivdani',
        image: '/images/verified/jivdani_virar.jpg',
        imageAlt: {
          mr: 'श्री जीवदानी देवी मंदिर डोंगर — विरार पूर्व',
          en: 'Shree Jivdani Devi Hilltop Temple in Virar East',
          hi: 'श्री जीवदानी देवी मंदिर पहाड़ी — विरार पूर्व'
        },
        eyebrow: {
          mr: 'सांस्कृतिक व धार्मिक केंद्र · विरार पूर्व',
          en: 'Cultural & Pilgrimage Landmark · Virar East',
          hi: 'सांस्कृतिक एवं तीर्थ स्थल · विरार पूर्व'
        },
        title: {
          mr: 'श्री जीवदानी देवी मंदिर (विरार पूर्व)',
          en: 'Shree Jivdani Devi Hilltop Temple, Virar East',
          hi: 'श्री जीवदानी देवी मंदिर, विरार पूर्व'
        },
        locationOrMeta: {
          mr: 'जीवदानी डोंगर, विरार पूर्व · १,३००+ पायऱ्या व आधुनिक रोप-वे सुविधा',
          en: 'Jivdani Hill, Virar East · 1,300+ Steps & Ropeway Connectivity',
          hi: 'जीवदानी पहाड़ी, विरार पूर्व · 1,300+ सीढ़ियाँ एवं रोप-वे सुविधा'
        },
        description: {
          mr: 'वसई-विरार व पालघरमधील लाखो भाविकांचे श्रद्धास्थान असलेले श्री जीवदानी देवी मंदिर नवरात्रोत्सवात विशेष सांस्कृतिक केंद्र बनते.',
          en: 'Perched high above Virar East, Shree Jivdani Devi Temple welcomes devotees year-round and stands as one of Palghar district’s most revered cultural landmarks.',
          hi: 'विरार पूर्व की पहाड़ी पर स्थित श्री जीवदानी देवी मंदिर पालघर जिले का प्रमुख आस्था केंद्र और सांस्कृतिक धरोहर है।'
        },
        sourceAttribution: 'Wikimedia Commons · Palghar District Tourism Archive',
        ctaLabel: { mr: 'वसई-विरार नकाशा पहा', en: 'Open Explorer Map', hi: 'मानचित्र खोलें' },
        onCtaClick: () => onNavigate('explore', undefined, 'home-history')
      },
      {
        id: 'heritage-tungareshwar',
        image: '/images/verified/tungareshwar_temple.jpg',
        imageAlt: {
          mr: 'तुंगारेश्वर अभयारण्य आणि निसर्ग वारसा — वसई पूर्व',
          en: 'Tungareshwar Wildlife Sanctuary and Forest Reserve in Vasai East',
          hi: 'तुंगारेश्वर अभयारण्य एवं वन क्षेत्र — वसई पूर्व'
        },
        eyebrow: {
          mr: 'पर्यावरण व वन्यजीव संवर्धन · वसई पूर्व',
          en: 'Environment & Biodiversity · Vasai East',
          hi: 'पर्यावरण एवं वन्यजीव संरक्षण · वसई पूर्व'
        },
        title: {
          mr: 'तुंगारेश्वर अभयारण्य व हरित जैवविविधता',
          en: 'Tungareshwar Wildlife Sanctuary & Green Corridor',
          hi: 'तुंगारेश्वर अभयारण्य एवं हरित जैवविविधता'
        },
        locationOrMeta: {
          mr: 'वसई पूर्व · ८५ चौ. किमी संरक्षित वनक्षेत्र · संजय गांधी राष्ट्रीय उद्यानाशी संलग्न',
          en: 'Vasai East · 85 sq. km Protected Forest · Linked to SGNP Corridor',
          hi: 'वसई पूर्व · 85 वर्ग किमी संरक्षित वन · पर्यावरण कॉरिडोर'
        },
        description: {
          mr: 'वसई-विरारचे नैसर्गिक फुप्फुस मानले जाणारे तुंगारेश्वर अभयारण्य दुर्मिळ वनस्पती, पक्षी, धबधबे आणि प्राचीन महादेव मंदिरासाठी ओळखले जाते.',
          en: 'Serving as the green lung of Vasai-Virar, the 85 sq. km Tungareshwar Wildlife Sanctuary protects rich Sahyadri biodiversity, monsoon streams, and sacred trails.',
          hi: 'वसई-विरार का हरित कवच माना जाने वाला तुंगारेश्वर अभयारण्य समृद्ध जैवविविधता, जलस्रोतों और प्राचीन शिव मंदिर के लिए प्रसिद्ध है।'
        },
        sourceAttribution: 'Wikimedia Commons · Tungareshwar Nature Reserve, Vasai East',
        ctaLabel: { mr: 'प्रादेशिक वारसा पहा', en: 'Explore Region', hi: 'क्षेत्रीय धरोहर देखें' },
        onCtaClick: () => onNavigate('explore', undefined, 'home-history')
      }
    ],
    [onNavigate]
  );

  // Election Summary Bars (factual verified ECI / Maharashtra SEC results)
  const electionMetrics = [
    {
      id: 'vvcmc-2026',
      label: {
        mr: 'वसई-विरार महापालिका निवडणूक (जानेवारी २०२६)',
        en: 'VVCMC Municipal Corporation Election (January 2026)',
        hi: 'वसई-विरार नगर निगम चुनाव (जनवरी 2026)'
      },
      result: {
        mr: '४३ भाजप नगरसेवक (११५ पैकी)',
        en: '43 BJP Corporators (of 115 seats)',
        hi: '43 भाजपा पार्षद (115 में से)'
      },
      percent: 37.4,
      note: {
        mr: 'स्रोत: राज्य निवडणूक आयोग, महाराष्ट्र (mahasec.maharashtra.gov.in)',
        en: 'Source: State Election Commission, Maharashtra (mahasec.maharashtra.gov.in)',
        hi: 'स्रोत: राज्य चुनाव आयोग, महाराष्ट्र (mahasec.maharashtra.gov.in)'
      }
    },
    {
      id: 'nalasopara-2024',
      label: {
        mr: '१३२-नालासोपारा विधानसभा (नोव्हेंबर २०२४) — आ. राजन नाईक',
        en: '132-Nalasopara Assembly (Nov 2024) — MLA Rajan Balkrishna Naik',
        hi: '132-नालासोपारा विधानसभा (नवंबर 2024) — विधायक राजन बालकृष्ण नाइक'
      },
      result: {
        mr: '१,६५,११३ मते · ३६,८७५ मताधिक्याने विजय',
        en: '1,65,113 votes · Won by 36,875 margin',
        hi: '1,65,113 मत · 36,875 मतों से जीत'
      },
      percent: 51.4,
      note: {
        mr: 'स्रोत: भारतीय निवडणूक आयोग (results.eci.gov.in)',
        en: 'Source: Election Commission of India (results.eci.gov.in)',
        hi: 'स्रोत: भारत निर्वाचन आयोग (results.eci.gov.in)'
      }
    },
    {
      id: 'vasai-2024',
      label: {
        mr: '१३३-वसई विधानसभा (नोव्हेंबर २०२४) — आ. अ‍ॅड. स्नेहा दुबे पंडित',
        en: '133-Vasai Assembly (Nov 2024) — MLA Adv. Sneha Dube Pandit',
        hi: '133-वसई विधानसभा (नवंबर 2024) — विधायक एड. स्नेहा दुबे पंडित'
      },
      result: {
        mr: '७७,५५३ मते · ३,१५३ मताधिक्याने विजय',
        en: '77,553 votes · Won by 3,153 margin',
        hi: '77,553 मत · 3,153 मतों से जीत'
      },
      percent: 37.9,
      note: {
        mr: 'स्रोत: भारतीय निवडणूक आयोग (results.eci.gov.in)',
        en: 'Source: Election Commission of India (results.eci.gov.in)',
        hi: 'स्रोत: भारत निर्वाचन आयोग (results.eci.gov.in)'
      }
    },
    {
      id: 'palghar-ls-2024',
      label: {
        mr: '२२-पालघर लोकसभा (जून २०२४) — खा. डॉ. हेमंत विष्णू सवरा',
        en: '22-Palghar Lok Sabha (June 2024) — MP Dr. Hemant Vishnu Savara',
        hi: '22-पालघर लोकसभा (जून 2024) — सांसद डॉ. हेमंत विष्णु सवरा'
      },
      result: {
        mr: '६,०१,२४४ मते · १,८३,३०६ मताधिक्याने विजय',
        en: '6,01,244 votes · Won by 1,83,306 margin',
        hi: '6,01,244 मत · 1,83,306 मतों से जीत'
      },
      percent: 43.7,
      note: {
        mr: 'स्रोत: भारतीय निवडणूक आयोग (results.eci.gov.in)',
        en: 'Source: Election Commission of India (results.eci.gov.in)',
        hi: 'स्रोत: भारत निर्वाचन आयोग (results.eci.gov.in)'
      }
    }
  ];

  return (
    <div className="w-full">
      {/* ============================================================
          SECTION 1: CINEMATIC SINGLE-IMAGE HERO SLIDER
         ============================================================ */}
      <div id="home-hero">
        <Hero
          currentLang={currentLang}
          onNavigate={onNavigate}
          onScrollToSection={scrollToSection}
        />
      </div>

      {/* ============================================================
          SECTION 2: LOCAL MEMBERSHIP CARD (IMMEDIATELY AFTER HERO)
         ============================================================ */}
      <BvaMembershipSection
        currentLang={currentLang}
        prefersReducedMotion={prefersReduced}
      />

      {/* ============================================================
          SECTION 3: REGIONAL KEY STATISTICS (BIDIRECTIONAL COUNTERS)
         ============================================================ */}
      <section
        aria-label={
          currentLang === 'mr'
            ? 'प्रादेशिक प्रमुख आकडेवारी'
            : currentLang === 'hi'
            ? 'क्षेत्रीय प्रमुख आँकड़े'
            : 'Regional Key Statistics'
        }
        className="w-full py-10 sm:py-12 bg-white border-y border-[#E5E7EB]"
      >
        <div className="bva-container">
          <BidirectionalReveal>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center">
              <div className="space-y-1">
                <p className="text-3xl sm:text-4xl font-extrabold text-[#FF6B00] font-display">
                  <AnimatedCounter value={43} />
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] font-marathi">
                  {currentLang === 'mr'
                    ? 'भाजप VVCMC नगरसेवक'
                    : currentLang === 'hi'
                    ? 'भाजपा VVCMC पार्षद'
                    : 'BJP VVCMC Corporators'}
                </p>
                <p className="text-[11px] text-[#64748B]">Jan 2026 · 29 Prabhags</p>
              </div>

              <div className="space-y-1">
                <p className="text-3xl sm:text-4xl font-extrabold text-[#075A39] font-display">
                  <AnimatedCounter value={2} />
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] font-marathi">
                  {currentLang === 'mr'
                    ? 'वसई व नालासोपारा भाजप आमदार'
                    : currentLang === 'hi'
                    ? 'वसई एवं नालासोपारा विधायक'
                    : 'Vasai & Nalasopara MLAs'}
                </p>
                <p className="text-[11px] text-[#64748B]">132-Nalasopara · 133-Vasai</p>
              </div>

              <div className="space-y-1">
                <p className="text-3xl sm:text-4xl font-extrabold text-[#B44300] font-display">
                  <AnimatedCounter value={403} suffix=" MLD" />
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] font-marathi">
                  {currentLang === 'mr'
                    ? 'सूर्या प्रादेशिक पाणी प्रकल्प'
                    : currentLang === 'hi'
                    ? 'सूर्या क्षेत्रीय जल परियोजना'
                    : 'Surya Regional Water Scheme'}
                </p>
                <p className="text-[11px] text-[#64748B]">MMRDA Bulk Water Supply</p>
              </div>

              <div className="space-y-1">
                <p className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] font-display">
                  <AnimatedCounter value={8} />
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] font-marathi">
                  {currentLang === 'mr'
                    ? 'पालघर जिल्ह्यातील तालुके'
                    : currentLang === 'hi'
                    ? 'पालघर जिले के तालुका'
                    : 'Palghar District Talukas'}
                </p>
                <p className="text-[11px] text-[#64748B]">2 Distinct BJP Units</p>
              </div>
            </div>
          </BidirectionalReveal>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: LEADERSHIP SHOWCASE (SINGLE-IMAGE SLIDER)
         ============================================================ */}
      <section
        id="home-leadership"
        aria-labelledby="heading-home-leadership"
        className="w-full py-12 sm:py-16 bg-[#FAF9F5] scroll-mt-20"
      >
        <div className="bva-container">
          <SectionHeader
            titleId="heading-home-leadership"
            currentLang={currentLang}
            eyebrow={{
              mr: 'नेतृत्व व संघटना',
              en: 'Leadership & Representation',
              hi: 'नेतृत्व एवं प्रतिनिधित्व'
            }}
            title={{
              mr: 'राष्ट्रीय, राज्य आणि वसई-विरार नेतृत्व',
              en: 'National, State & Vasai-Virar Leadership',
              hi: 'राष्ट्रीय, राज्य एवं वसई-विरार नेतृत्व'
            }}
            subtitle={{
              mr: 'वसई, नालासोपारा, विरार आणि पालघरच्या विकासासाठी कार्यरत लोकप्रतिनिधी व दोन स्वतंत्र भाजप जिल्हा संघटना.',
              en: 'Elected leadership and two distinct organisational districts — BJP Vasai-Virar and BJP Palghar.',
              hi: 'वसई, नालासोपारा, विरार व पालघर के विकास के लिए कार्यरत जनप्रतिनिधि एवं दो स्वतंत्र जिला संगठन।'
            }}
          />

          <BidirectionalReveal>
            <SingleImageSlider
              items={leadershipSlides}
              currentLang={currentLang}
              ariaLabel="BJP Vasai Virar Leadership Highlights"
              testId="leadership-single-slider"
              viewAllLabel={{
                mr: 'संपूर्ण नेतृत्व व जिल्हा संघटना',
                en: 'Full Leadership & District Units',
                hi: 'संपूर्ण नेतृत्व एवं जिला संगठन'
              }}
              onViewAllClick={() => onNavigate('organisation', undefined, 'home-leadership')}
            />
          </BidirectionalReveal>

          {/* Compact Two-Unit District Clarification Bar */}
          <BidirectionalReveal className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B44300] font-display">
                    BJP Vasai–Virar District
                  </p>
                  <h3 className="text-base font-extrabold text-[#1E293B] font-marathi">
                    {currentLang === 'mr'
                      ? 'श्रीमती प्रज्ञा पाटील — जिल्हाध्यक्ष, भाजप वसई-विरार'
                      : currentLang === 'hi'
                      ? 'श्रीमती प्रज्ञा पाटील — जिलाध्यक्ष, भाजपा वसई-विरार'
                      : 'Smt. Pragya Patil — District President, BJP Vasai-Virar'}
                  </h3>
                  <p className="text-xs text-[#64748B] font-marathi">
                    {currentLang === 'mr'
                      ? 'कार्यक्षेत्र: वसई, विरार, नालासोपारा, नायगाव व सर्व २९ VVCMC प्रभाग.'
                      : currentLang === 'hi'
                      ? 'कार्यक्षेत्र: वसई, विरार, नालासोपारा, नायगांव एवं सभी 29 VVCMC प्रभाग।'
                      : 'Jurisdiction: Vasai, Virar, Nalasopara, Naigaon & all 29 VVCMC prabhags.'}
                  </p>
                </div>
                <Building2 className="w-5 h-5 text-[#FF6B00] shrink-0 mt-1" aria-hidden="true" />
              </div>

              <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#075A39] font-display">
                    BJP Palghar District (Rural / Wider)
                  </p>
                  <h3 className="text-base font-extrabold text-[#1E293B] font-marathi">
                    {currentLang === 'mr'
                      ? 'श्री भारतसिंग राजपूत — जिल्हाध्यक्ष, भाजप पालघर'
                      : currentLang === 'hi'
                      ? 'श्री भारतसिंह राजपूत — जिलाध्यक्ष, भाजपा पालघर'
                      : 'Shri Bharatsing Rajput — District President, BJP Palghar'}
                  </h3>
                  <p className="text-xs text-[#64748B] font-marathi">
                    {currentLang === 'mr'
                      ? 'कार्यक्षेत्र: पालघर, डहाणू, विक्रमगड, जव्हार, मोखाडा, वाडा व तलासरी · खा. डॉ. हेमंत सवरा.'
                      : currentLang === 'hi'
                      ? 'कार्यक्षेत्र: पालघर, दहाणू, विक्रमगढ़, जव्हार, मोखाडा, वाडा व तलासरी · सांसद डॉ. हेमंत सवरा।'
                      : 'Jurisdiction: Palghar, Dahanu, Vikramgad, Jawhar, Mokhada, Wada & Talasari · MP Dr. Hemant Savara.'}
                  </p>
                </div>
                <Landmark className="w-5 h-5 text-[#075A39] shrink-0 mt-1" aria-hidden="true" />
              </div>
            </div>
          </BidirectionalReveal>
        </div>
      </section>

      {/* ============================================================
          SECTION 5: 43 BJP VVCMC CORPORATORS (INTERACTIVE DIRECTORY)
         ============================================================ */}
      <section
        id="nagarsevak-roster"
        aria-labelledby="heading-home-wards"
        className="w-full py-12 sm:py-16 bg-white border-t border-[#E5E7EB] scroll-mt-20"
      >
        <div className="bva-container">
          <SectionHeader
            titleId="heading-home-wards"
            currentLang={currentLang}
            eyebrow={{
              mr: 'वसई-विरार महानगरपालिका · जानेवारी २०२६',
              en: 'VVCMC Municipal Corporation · January 2026',
              hi: 'वसई-विरार नगर निगम · जनवरी 2026'
            }}
            title={{
              mr: '४३ निर्वाचित भाजप नगरसेवक सूची',
              en: '43 Elected BJP Municipal Corporators',
              hi: '43 निर्वाचित भाजपा नगर निगम पार्षद'
            }}
            subtitle={{
              mr: 'प्रभाग क्रमांक, नाव किंवा परिसरावरून तुमच्या प्रभागातील भाजप नगरसेवकांची माहिती त्वरित शोधा.',
              en: 'Search and filter elected BJP corporators across Vasai, Virar, Nalasopara, and Naigaon wards.',
              hi: 'प्रभाग संख्या, नाम या क्षेत्र के आधार पर अपने वार्ड के भाजपा पार्षदों की जानकारी तुरंत खोजें।'
            }}
          />

          <NagarsevakDirectory currentLang={currentLang} />
        </div>
      </section>

      {/* ============================================================
          SECTION 6: DEVELOPMENT & INFRASTRUCTURE (SINGLE-IMAGE SLIDER)
         ============================================================ */}
      <section
        id="home-development"
        aria-labelledby="heading-home-development"
        className="w-full py-12 sm:py-16 bg-[#FAF9F5] border-t border-[#E5E7EB] scroll-mt-20"
      >
        <div className="bva-container">
          <SectionHeader
            titleId="heading-home-development"
            currentLang={currentLang}
            eyebrow={{
              mr: 'पायाभूत सुविधा अभिलेख · MMRDA · MRVC · NHAI · VVCMC',
              en: 'Regional Infrastructure · MMRDA · MRVC · NHAI · VVCMC',
              hi: 'क्षेत्रीय अवसंरचना · MMRDA · MRVC · NHAI · VVCMC'
            }}
            title={{
              mr: 'वसई-विरार व पालघर विकास प्रकल्प',
              en: 'Vasai-Virar & Palghar Infrastructure Projects',
              hi: 'वसई-विरार एवं पालघर विकास परियोजनाएँ'
            }}
            subtitle={{
              mr: 'पाणीपुरवठा, रेल्वे चौपदरीकरण, महामार्ग कॉरिडॉर आणि नागरी प्रकल्पांचे संबंधित वैधानिक प्राधिकरणांसह स्रोत-आधारित विवरण.',
              en: 'Documented bulk water, suburban rail, expressway, and civic works attributed to their statutory implementing authorities.',
              hi: 'जलापूर्ति, रेल चौहरीकरण, राजमार्ग कॉरिडोर और नागरिक परियोजनाओं का संबंधित वैधानिक प्राधिकरणों सहित प्रामाणिक विवरण।'
            }}
          />

          <BidirectionalReveal>
            <SingleImageSlider
              items={infrastructureSlides}
              currentLang={currentLang}
              ariaLabel="Regional Infrastructure Projects Slider"
              testId="development-single-slider"
              imagePosition="right"
              viewAllLabel={{
                mr: 'सर्व पायाभूत प्रकल्प पहा',
                en: 'View All Projects',
                hi: 'सभी परियोजनाएँ देखें'
              }}
              onViewAllClick={() => onNavigate('development', undefined, 'home-development')}
            />
          </BidirectionalReveal>
        </div>
      </section>

      {/* ============================================================
          SECTION 7: GOVERNMENT SCHEMES (SINGLE-IMAGE SLIDER)
         ============================================================ */}
      <section
        id="home-work"
        aria-labelledby="heading-home-work"
        className="w-full py-12 sm:py-16 bg-white border-t border-[#E5E7EB] scroll-mt-20"
      >
        <div className="bva-container">
          <SectionHeader
            titleId="heading-home-work"
            currentLang={currentLang}
            eyebrow={{
              mr: 'जनकल्याण व शासकीय योजना मार्गदर्शिका',
              en: 'Public Welfare & Government Schemes',
              hi: 'जनकल्याण एवं सरकारी योजना निर्देशिका'
            }}
            title={{
              mr: 'केंद्र व महाराष्ट्र शासन योजना माहिती',
              en: 'Central & Maharashtra Government Schemes',
              hi: 'केंद्र एवं महाराष्ट्र सरकार की प्रमुख योजनाएँ'
            }}
            subtitle={{
              mr: 'आवास, आरोग्य, महिला सक्षमीकरण आणि स्वयंरोजगार योजनांच्या अधिकृत शासकीय पोर्टलची माहिती.',
              en: 'Verified citizen guide to housing, healthcare, women empowerment, and micro-credit portals.',
              hi: 'आवास, स्वास्थ्य, महिला सशक्तिकरण और स्वरोजगार योजनाओं के आधिकारिक सरकारी पोर्टलों की जानकारी।'
            }}
          />

          <BidirectionalReveal>
            <SingleImageSlider
              items={schemeSlides}
              currentLang={currentLang}
              ariaLabel="Government Schemes Directory Slider"
              testId="schemes-single-slider"
              viewAllLabel={{
                mr: 'सर्व योजना व अर्ज लिंक',
                en: 'All Schemes & Official Links',
                hi: 'सभी योजनाएँ एवं लिंक'
              }}
              onViewAllClick={() => onNavigate('work', undefined, 'home-work')}
            />
          </BidirectionalReveal>

          <p className="mt-4 text-center text-xs text-[#64748B] max-w-3xl mx-auto leading-relaxed font-marathi">
            {t(GOVERNMENT_SCHEMES_DISCLAIMER, currentLang)}
          </p>
        </div>
      </section>

      {/* ============================================================
          SECTION 8: ELECTORAL PERFORMANCE (ANIMATED DATA BARS)
         ============================================================ */}
      <section
        id="home-elections"
        aria-labelledby="heading-home-elections"
        className="w-full py-12 sm:py-16 bg-[#FAF9F5] border-t border-[#E5E7EB] scroll-mt-20"
      >
        <div className="bva-container">
          <SectionHeader
            titleId="heading-home-elections"
            currentLang={currentLang}
            eyebrow={{
              mr: 'सत्यापित निवडणूक अभिलेख · २०२४–२०२६',
              en: 'Verified Electoral Records · 2024–2026',
              hi: 'सत्यापित चुनाव अभिलेख · 2024–2026'
            }}
            title={{
              mr: 'लोकसभा, विधानसभा आणि महानगरपालिका निकाल',
              en: 'Lok Sabha, Assembly & VVCMC Results',
              hi: 'लोकसभा, विधानसभा एवं नगर निगम परिणाम'
            }}
            subtitle={{
              mr: 'भारतीय निवडणूक आयोग (ECI) आणि महाराष्ट्र राज्य निवडणूक आयोगाच्या अधिकृत आकडेवारीवर आधारित.',
              en: 'Sourced strictly from Election Commission of India (ECI) and Maharashtra SEC official records.',
              hi: 'भारत निर्वाचन आयोग (ECI) और महाराष्ट्र राज्य चुनाव आयोग के आधिकारिक आंकड़ों पर आधारित।'
            }}
          />

          <BidirectionalReveal>
            <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E5E7EB] p-5 sm:p-8 shadow-sm space-y-6">
              {electionMetrics.map((metric) => (
                <div key={metric.id} className="space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h3 className="text-sm sm:text-base font-extrabold text-[#1E293B] font-marathi">
                      {t(metric.label, currentLang)}
                    </h3>
                    <span className="text-xs sm:text-sm font-extrabold text-[#B44300] font-marathi tabular-nums">
                      {t(metric.result, currentLang)}
                    </span>
                  </div>

                  <div className="h-3 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                    <motion.div
                      initial={prefersReduced ? { width: `${metric.percent}%` } : { width: '0%' }}
                      whileInView={{ width: `${metric.percent}%` }}
                      viewport={{ once: false, amount: 0.35 }}
                      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-[#FF6B00] to-[#075A39]"
                    />
                  </div>

                  <p className="text-[11px] text-[#64748B] font-marathi">
                    {t(metric.note, currentLang)}
                  </p>
                </div>
              ))}

              <div className="pt-3 border-t border-[#E5E7EB] flex justify-center">
                <button
                  type="button"
                  onClick={() => onNavigate('elections', undefined, 'home-elections')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#FAF9F5] hover:bg-[#FFF7ED] border border-[#E5E7EB] hover:border-[#FF6B00] text-sm font-bold text-[#1E293B] hover:text-[#B44300] transition-colors cursor-pointer"
                >
                  <span>
                    {currentLang === 'mr'
                      ? 'संपूर्ण निवडणूक अभिलेख पहा'
                      : currentLang === 'hi'
                      ? 'संपूर्ण चुनाव अभिलेख देखें'
                      : 'View Complete Election Records'}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#FF6B00]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </BidirectionalReveal>
        </div>
      </section>

      {/* ============================================================
          SECTION 9: HERITAGE, CULTURE & HISTORICAL TIMELINE SLIDER
         ============================================================ */}
      <section
        id="home-about"
        aria-labelledby="heading-home-history"
        className="w-full py-12 sm:py-16 bg-white border-t border-[#E5E7EB] scroll-mt-20"
      >
        <div id="home-history" className="bva-container scroll-mt-20">
          <SectionHeader
            titleId="heading-home-history"
            currentLang={currentLang}
            eyebrow={{
              mr: 'इतिहास, संस्कृती आणि प्रादेशिक वारसा',
              en: 'Heritage, Landmarks & Regional Identity',
              hi: 'इतिहास, संस्कृति एवं क्षेत्रीय धरोहर'
            }}
            title={{
              mr: 'वसई-विरारचा ऐतिहासिक व सांस्कृतिक वारसा',
              en: 'Historic & Cultural Landmarks of Vasai-Virar',
              hi: 'वसई-विरार की ऐतिहासिक एवं सांस्कृतिक धरोहर'
            }}
            subtitle={{
              mr: 'प्राचीन सोपारा स्तूप, किल्ले वसई, अर्नाळा जलदुर्ग, श्री जीवदानी मंदिर आणि तुंगारेश्वर अभयारण्य.',
              en: 'From Mauryan Sopara Stupa and 1739 Vasai Fort to Arnala Island, Jivdani Hill, and Tungareshwar.',
              hi: 'प्राचीन सोपारा स्तूप, वसई किला, अर्नाला जलदुर्ग, श्री जीवदानी मंदिर एवं तुंगारेश्वर अभयारण्य।'
            }}
          />

          <BidirectionalReveal>
            <SingleImageSlider
              items={heritageSlides}
              currentLang={currentLang}
              ariaLabel="Vasai-Virar Heritage and Cultural Landmarks Slider"
              testId="heritage-single-slider"
              imagePosition="right"
              viewAllLabel={{
                mr: 'भाजप ऐतिहासिक प्रवास (१९५१–२०२६)',
                en: 'BJP Historical Timeline (1951–2026)',
                hi: 'भाजपा ऐतिहासिक यात्रा (1951–2026)'
              }}
              onViewAllClick={() => onNavigate('about', 'timeline', 'home-history')}
            />
          </BidirectionalReveal>
        </div>
      </section>

      {/* ============================================================
          SECTION 10: INTERACTIVE REGIONAL EXPLORER MAP
         ============================================================ */}
      <section
        id="home-explore"
        aria-labelledby="heading-home-explore"
        className="w-full py-12 sm:py-16 bg-[#FAF9F5] border-t border-[#E5E7EB] scroll-mt-20"
      >
        <div className="bva-container">
          <SectionHeader
            titleId="heading-home-explore"
            currentLang={currentLang}
            eyebrow={{
              mr: 'वसई · विरार · नालासोपारा · नायगाव · पालघर',
              en: 'Interactive Regional Map',
              hi: 'इंटरैक्टिव क्षेत्रीय मानचित्र'
            }}
            title={{
              mr: 'वसई-विरार व पालघर परिसर नकाशा',
              en: 'Explore Vasai-Virar & Palghar',
              hi: 'वसई-विरार एवं पालघर मानचित्र'
            }}
            subtitle={{
              mr: 'ऐतिहासिक स्थळे, रेल्वे स्थानके, महापालिका क्षेत्र आणि प्रमुख प्रकल्प नकाशावर पहा.',
              en: 'Inspect civic zones, railway hubs, landmarks, and regional connectivity interactively.',
              hi: 'नागरिक क्षेत्र, रेलवे स्टेशन, प्रमुख स्थल और क्षेत्रीय संपर्क मानचित्र पर देखें।'
            }}
          />

          <BidirectionalReveal>
            <DiscoverVasaiVirarExplorer
              currentLang={currentLang}
              mode="embedded"
              onOpenFullPage={() => onNavigate('explore', undefined, 'home-explore')}
            />
          </BidirectionalReveal>
        </div>
      </section>

      {/* ============================================================
          SECTION 11: VIDEO GALLERY
         ============================================================ */}
      <section
        id="home-videos"
        aria-labelledby="heading-home-videos"
        className="w-full py-12 sm:py-16 bg-white border-t border-[#E5E7EB] scroll-mt-20"
      >
        <div className="bva-container">
          <SectionHeader
            titleId="heading-home-videos"
            currentLang={currentLang}
            eyebrow={{
              mr: 'व्हिडिओ व माध्यम दालन',
              en: 'Video & Media Gallery',
              hi: 'वीडियो एवं मीडिया गैलरी'
            }}
            title={{
              mr: 'वसई-विरार व पालघर व्हिडिओ संग्रह',
              en: 'Regional Updates & Speeches',
              hi: 'क्षेत्रीय अद्यतन एवं वीडियो संग्रह'
            }}
          />

          <BidirectionalReveal>
            <BvaVideoGallery currentLang={currentLang} />
          </BidirectionalReveal>
        </div>
      </section>

      {/* ============================================================
          SECTION 12: JANSAMPARK OFFICES & VERIFIED HELPLINES
         ============================================================ */}
      <section
        id="home-contact"
        aria-labelledby="heading-home-contact"
        className="w-full py-12 sm:py-16 bg-[#FAF9F5] border-t border-[#E5E7EB] scroll-mt-20"
      >
        <div className="bva-container">
          <SectionHeader
            titleId="heading-home-contact"
            currentLang={currentLang}
            eyebrow={{
              mr: 'जनसंपर्क कार्यालये व नागरिक सहाय्य',
              en: 'Jansampark Offices & Public Helplines',
              hi: 'जनसंपर्क कार्यालय एवं नागरिक सहायता'
            }}
            title={{
              mr: 'संपर्क आणि अधिकृत हेल्पलाइन',
              en: 'Contact & Verified Civic Helplines',
              hi: 'संपर्क एवं सत्यापित नागरिक हेल्पलाइन'
            }}
          />

          <BidirectionalReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E5E7EB] p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B44300] font-display">
                    {currentLang === 'mr'
                      ? 'प्रमुख जनसंपर्क केंद्र'
                      : currentLang === 'hi'
                      ? 'प्रमुख जनसंपर्क केंद्र'
                      : 'Featured Jansampark Office'}
                  </p>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B] font-marathi">
                    {t(FEATURED_JANSAMPARK_OFFICE.name, currentLang)}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed font-marathi flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0 mt-1" aria-hidden="true" />
                    <span>{t(FEATURED_JANSAMPARK_OFFICE.address, currentLang)}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E5E7EB]">
                  <button
                    type="button"
                    onClick={() => onNavigate('jansampark-karyalay', undefined, 'home-contact')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    <span>
                      {currentLang === 'mr'
                        ? 'सर्व जनसंपर्क कार्यालये'
                        : currentLang === 'hi'
                        ? 'सभी जनसंपर्क कार्यालय'
                        : 'All Jansampark Offices'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('contact', undefined, 'home-contact')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#FAF9F5] hover:bg-[#FFF7ED] border border-[#E5E7EB] hover:border-[#FF6B00] text-[#1E293B] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#075A39]" aria-hidden="true" />
                    <span>
                      {currentLang === 'mr'
                        ? 'संपर्क, अटी व गोपनीयता'
                        : currentLang === 'hi'
                        ? 'संपर्क, शर्तें एवं गोपनीयता'
                        : 'Contact, Terms & Privacy'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E5E7EB] p-6 space-y-3">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#075A39] font-display">
                  {currentLang === 'mr'
                    ? 'अधिकृत आपत्कालीन व नागरी हेल्पलाइन'
                    : currentLang === 'hi'
                    ? 'आधिकारिक आपातकालीन एवं नागरिक हेल्पलाइन'
                    : 'Verified Public Civic Helplines'}
                </p>
                <ul className="divide-y divide-[#E5E7EB]">
                  {PUBLIC_CIVIC_HELPLINES.slice(0, 4).map((line) => {
                    const telDigits = (line.contact || '').replace(/[^0-9+]/g, '');
                    return (
                      <li
                        key={line.id}
                        className="py-2.5 flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="font-bold text-[#1E293B] font-marathi">
                          {t(line.department, currentLang)}
                        </span>
                        {telDigits ? (
                          <a
                            href={`tel:${telDigits}`}
                            className="inline-flex items-center gap-1.5 font-mono font-extrabold text-[#B44300] hover:text-[#FF6B00] shrink-0"
                          >
                            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{line.contact}</span>
                          </a>
                        ) : (
                          <span className="font-mono font-bold text-[#64748B] shrink-0">
                            {line.contact}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <a
                  href="https://www.bjp.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#075A39] hover:underline pt-1"
                >
                  <span>National BJP Official Website (bjp.org)</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </BidirectionalReveal>
        </div>
      </section>
    </div>
  );
};
