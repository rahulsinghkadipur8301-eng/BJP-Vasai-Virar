import { type LocalizedText } from './types';

export type VideoCategoryId =
  | 'parliamentary'
  | 'public-office'
  | 'municipal-elections'
  | 'infrastructure'
  | 'reserved';

export interface BvaVideoRecord {
  id: string;
  order: number;
  youtubeId: string;
  youtubeUrl: string;
  channelHandle: string;
  channelUrl: string;
  publisherName: string;
  officialTitle: string;
  localizedSubtitle: LocalizedText;
  categoryId: VideoCategoryId;
  categoryLabel: LocalizedText;
  duration: string;
  aspectRatio: '16:9' | '9:16';
  thumbnailUrl: string;
  fallbackThumbnailUrl: string;
  verificationStatus: 'research-link-subject-to-validation' | 'reserved-slot';
  isReservedSlot?: boolean;
  summary: LocalizedText;
}

/**
 * Regional Video Gallery preserving the 6-slot gallery layout:
 * 4 provided YouTube research links (subject to validation) + 2 reserved slots for approved regional videos.
 */
export const BJP_REGIONAL_VIDEOS: BvaVideoRecord[] = [
  {
    id: 'bjp-vid-01-hemant-savara',
    order: 1,
    youtubeId: 'ZjCQqvyvRnc',
    youtubeUrl: 'https://www.youtube.com/watch?v=ZjCQqvyvRnc',
    channelHandle: 'Sansad TV',
    channelUrl: 'https://www.youtube.com/@SansadTV',
    publisherName: 'Sansad TV (Research Reference)',
    officialTitle: 'Aapke Saansad — Dr. Hemant Vishnu Savara (Palghar MP)',
    localizedSubtitle: {
      mr: 'आपले खासदार — डॉ. हेमंत विष्णू सावरा (संसद टीव्ही मुलाखत)',
      en: 'Aapke Saansad — Dr. Hemant Vishnu Savara, Sansad TV',
      hi: 'आपके सांसद — डॉ. हेमंत विष्णु सावरा (संसद टीवी)'
    },
    categoryId: 'parliamentary',
    categoryLabel: {
      mr: 'संसदीय प्रतिनिधित्व',
      en: 'Parliamentary Profile',
      hi: 'संसदीय प्रतिनिधित्व'
    },
    duration: 'Sansad TV',
    aspectRatio: '16:9',
    thumbnailUrl: 'https://i.ytimg.com/vi/ZjCQqvyvRnc/hqdefault.jpg',
    fallbackThumbnailUrl: 'https://i.ytimg.com/vi/ZjCQqvyvRnc/mqdefault.jpg',
    verificationStatus: 'research-link-subject-to-validation',
    summary: {
      mr: '२२-पालघर (अ.ज.) लोकसभा मतदारसंघाचे खासदार डॉ. हेमंत विष्णू सावरा यांच्यावरील संसद टीव्ही कार्यक्रम (संशोधन दुवा).',
      en: 'Sansad TV profile featuring 22-Palghar (ST) Member of Parliament Dr. Hemant Vishnu Savara (research video link subject to validation).',
      hi: '22-पालघर (अ.ज.) सांसद डॉ. हेमंत विष्णु सावरा पर आधारित संसद टीवी कार्यक्रम (सत्यापन योग्य शोध लिंक)।'
    }
  },
  {
    id: 'bjp-vid-02-vasai-jansampark',
    order: 2,
    youtubeId: 'bOlhWH91h30',
    youtubeUrl: 'https://www.youtube.com/watch?v=bOlhWH91h30',
    channelHandle: 'Regional Coverage',
    channelUrl: 'https://www.youtube.com/watch?v=bOlhWH91h30',
    publisherName: 'Public Media Coverage (Research Reference)',
    officialTitle: 'Vasai MLA Jansampark Karyalay Inauguration (June 2025)',
    localizedSubtitle: {
      mr: 'वसई आमदार जनसंपर्क कार्यालय उद्घाटन सोहळा (१६ जून २०२५)',
      en: 'Vasai Jansampark Karyalay Inauguration Coverage',
      hi: 'वसई जनसंपर्क कार्यालय उद्घाटन कवरेज'
    },
    categoryId: 'public-office',
    categoryLabel: {
      mr: 'जनसंपर्क कार्यालय',
      en: 'Public-Contact Office',
      hi: 'जनसंपर्क कार्यालय'
    },
    duration: 'Coverage',
    aspectRatio: '16:9',
    thumbnailUrl: 'https://i.ytimg.com/vi/bOlhWH91h30/hqdefault.jpg',
    fallbackThumbnailUrl: 'https://i.ytimg.com/vi/bOlhWH91h30/mqdefault.jpg',
    verificationStatus: 'research-link-subject-to-validation',
    summary: {
      mr: 'माणिकपूर, वसई पश्चिम येथील आमदार अ‍ॅड. स्नेहा दुबे पंडित यांच्या जनसंपर्क कार्यालय उद्घाटनाची चित्रफीत (संशोधन दुवा).',
      en: 'Coverage of the Vasai West Jansampark Karyalay inauguration of MLA Adv. Sneha Dube Pandit (research link subject to validation).',
      hi: 'वसई पश्चिम जनसंपर्क कार्यालय उद्घाटन की वीडियो कवरेज (सत्यापन योग्य शोध लिंक)।'
    }
  },
  {
    id: 'bjp-vid-03-vvcmc-coverage',
    order: 3,
    youtubeId: '3KeBZCFqjS8',
    youtubeUrl: 'https://www.youtube.com/watch?v=3KeBZCFqjS8',
    channelHandle: 'Regional Coverage',
    channelUrl: 'https://www.youtube.com/watch?v=3KeBZCFqjS8',
    publisherName: 'Regional News Coverage (Research Reference)',
    officialTitle: 'VVCMC Municipal Election & Opposition Coverage (2026)',
    localizedSubtitle: {
      mr: 'वसई–विरार महापालिका निवडणूक व भाजप विरोधी पक्ष भूमिका वृत्तांकन',
      en: 'VVCMC Municipal Election & Opposition Coverage',
      hi: 'VVCMC नगर निगम चुनाव एवं विपक्ष कवरेज'
    },
    categoryId: 'municipal-elections',
    categoryLabel: {
      mr: 'महापालिका निवडणूक',
      en: 'Municipal Coverage',
      hi: 'नगर निगम कवरेज'
    },
    duration: 'News Clip',
    aspectRatio: '16:9',
    thumbnailUrl: 'https://i.ytimg.com/vi/3KeBZCFqjS8/hqdefault.jpg',
    fallbackThumbnailUrl: 'https://i.ytimg.com/vi/3KeBZCFqjS8/mqdefault.jpg',
    verificationStatus: 'research-link-subject-to-validation',
    summary: {
      mr: 'जानेवारी २०२६ च्या वसई–विरार शहर महानगरपालिका निवडणुकीतील निकाल व भाजपच्या ४३ नगरसेवकांवरील माध्यम वृत्तांकन.',
      en: 'Regional coverage of the January 2026 VVCMC municipal election and the 43-seat BJP municipal group (research link subject to validation).',
      hi: 'जनवरी 2026 के VVCMC चुनाव और 43 भाजपा पार्षदों से जुड़ी क्षेत्रीय समाचार कवरेज।'
    }
  },
  {
    id: 'bjp-vid-04-boisar-hsr',
    order: 4,
    youtubeId: 'MNqzeaKRIzw',
    youtubeUrl: 'https://www.youtube.com/watch?v=MNqzeaKRIzw',
    channelHandle: 'Infrastructure Update',
    channelUrl: 'https://www.youtube.com/watch?v=MNqzeaKRIzw',
    publisherName: 'Infrastructure Progress Coverage (NHSRCL Corridor)',
    officialTitle: 'Boisar Bullet Train Station Construction Update (Mumbai–Ahmedabad HSR)',
    localizedSubtitle: {
      mr: 'बोईसर बुलेट ट्रेन स्थानक बांधकाम प्रगती अद्यतन (NHSRCL कॉरिडॉर)',
      en: 'Boisar Bullet Train Station Construction Update',
      hi: 'बोईसर बुलेट ट्रेन स्टेशन निर्माण प्रगति अपडेट'
    },
    categoryId: 'infrastructure',
    categoryLabel: {
      mr: 'पायाभूत सुविधा प्रगती',
      en: 'Infrastructure Update',
      hi: 'अवसंरचना प्रगति'
    },
    duration: 'Infra Update',
    aspectRatio: '16:9',
    thumbnailUrl: 'https://i.ytimg.com/vi/MNqzeaKRIzw/hqdefault.jpg',
    fallbackThumbnailUrl: 'https://i.ytimg.com/vi/MNqzeaKRIzw/mqdefault.jpg',
    verificationStatus: 'research-link-subject-to-validation',
    summary: {
      mr: 'मुंबई–अहमदाबाद हाय-स्पीड रेल्वे प्रकल्पातील पालघर जिल्ह्यातील बोईसर स्थानकाच्या बांधकाम प्रगतीची चित्रफीत (अंमलबजावणी: NHSRCL).',
      en: 'Construction progress coverage for the Boisar station on NHSRCL’s Mumbai–Ahmedabad High-Speed Rail corridor (research link subject to validation).',
      hi: 'NHSRCL की मुंबई–अहमदाबाद हाई-स्पीड रेल परियोजना के बोईसर स्टेशन निर्माण का वीडियो अपडेट।'
    }
  },
  {
    id: 'bjp-vid-05-reserved-vasai-virar',
    order: 5,
    youtubeId: '',
    youtubeUrl: 'https://www.youtube.com/@bjp',
    channelHandle: 'Reserved Slot',
    channelUrl: 'https://www.youtube.com/@bjp',
    publisherName: 'Reserved Regional Slot (Pending Approved Video)',
    officialTitle: 'Reserved Slot 5 — Approved Vasai-Virar Public Information Video',
    localizedSubtitle: {
      mr: 'राखीव जागा ५ — अधिकृत वसई–विरार प्रादेशिक चित्रफितीसाठी',
      en: 'Reserved Slot 5 — Approved Vasai-Virar Regional Video',
      hi: 'आरक्षित स्थान 5 — स्वीकृत वसई–विरार क्षेत्रीय वीडियो हेतु'
    },
    categoryId: 'reserved',
    categoryLabel: {
      mr: 'राखीव कक्ष (संपादनीय)',
      en: 'Reserved Slot',
      hi: 'आरक्षित स्थान'
    },
    duration: 'Pending',
    aspectRatio: '16:9',
    thumbnailUrl: '/images/verified/vasai_fort.jpg',
    fallbackThumbnailUrl: '/images/verified/vasai_fort.jpg',
    verificationStatus: 'reserved-slot',
    isReservedSlot: true,
    summary: {
      mr: 'अधिकृत प्रादेशिक चित्रफीत प्राप्त झाल्यावर या ५ व्या जागेवर प्रकाशित केली जाईल.',
      en: 'Reserved slot preserved in the 6-video layout awaiting an officially approved Vasai-Virar regional video.',
      hi: 'अधिकृत वसई–विरार क्षेत्रीय वीडियो उपलब्ध होने पर इस 5वें स्थान पर प्रकाशित किया जाएगा।'
    }
  },
  {
    id: 'bjp-vid-06-reserved-palghar',
    order: 6,
    youtubeId: '',
    youtubeUrl: 'https://www.youtube.com/channel/UC3oWvf2yKdvFa0Z-AnO40Jw',
    channelHandle: 'Reserved Slot',
    channelUrl: 'https://www.youtube.com/channel/UC3oWvf2yKdvFa0Z-AnO40Jw',
    publisherName: 'Reserved Regional Slot (Pending Approved Video)',
    officialTitle: 'Reserved Slot 6 — Approved Palghar District Public Information Video',
    localizedSubtitle: {
      mr: 'राखीव जागा ६ — अधिकृत पालघर जिल्हा प्रादेशिक चित्रफितीसाठी',
      en: 'Reserved Slot 6 — Approved Palghar District Regional Video',
      hi: 'आरक्षित स्थान 6 — स्वीकृत पालघर जिला क्षेत्रीय वीडियो हेतु'
    },
    categoryId: 'reserved',
    categoryLabel: {
      mr: 'राखीव कक्ष (संपादनीय)',
      en: 'Reserved Slot',
      hi: 'आरक्षित स्थान'
    },
    duration: 'Pending',
    aspectRatio: '16:9',
    thumbnailUrl: '/images/verified/surya_regional_water_supply_project.png',
    fallbackThumbnailUrl: '/images/verified/surya_regional_water_supply_project.png',
    verificationStatus: 'reserved-slot',
    isReservedSlot: true,
    summary: {
      mr: 'अधिकृत पालघर जिल्हा चित्रफीत प्राप्त झाल्यावर या ६ व्या जागेवर प्रकाशित केली जाईल.',
      en: 'Reserved slot preserved in the 6-video layout awaiting an officially approved Palghar district video.',
      hi: 'अधिकृत पालघर जिला वीडियो उपलब्ध होने पर इस 6ठे स्थान पर प्रकाशित किया जाएगा।'
    }
  }
];

/** Backward-compatible export alias */
export const BVA_PUBLISHED_VIDEOS = BJP_REGIONAL_VIDEOS;
