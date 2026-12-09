export interface MunicipalElectionResult {
  year: number;
  totalSeats: number;
  bjpSeats: number;
  bjpSeatSharePct: number;
  rulingParty: string;
  status: 'verified' | 'pending-review';
  breakdown: {
    party: string;
    seats: number;
    color: string;
  }[];
  keyTakeawayEn: string;
  keyTakeawayMr: string;
  source: string;
}

export interface AssemblyElectionResult {
  year: number;
  constituencyCode: string;
  constituencyNameEn: string;
  constituencyNameMr: string;
  reservation: 'General' | 'ST';
  winnerNameEn: string;
  winnerNameMr: string;
  winnerParty: string;
  winnerVotes?: number;
  margin?: number;
  source: string;
}

export const MUNICIPAL_ELECTIONS: MunicipalElectionResult[] = [
  {
    year: 2026,
    totalSeats: 115,
    bjpSeats: 43,
    bjpSeatSharePct: 37.39,
    rulingParty: 'Bahujan Vikas Aaghadi (70) · BJP Principal Opposition (43)',
    status: 'verified',
    breakdown: [
      { party: 'Bahujan Vikas Aaghadi', seats: 70, color: '#475569' },
      { party: 'Bharatiya Janata Party', seats: 43, color: '#FF6B00' },
      { party: 'Shiv Sena', seats: 1, color: '#D4A000' },
      { party: 'Indian National Congress', seats: 1, color: '#138808' }
    ],
    keyTakeawayEn:
      'January 2026 VVCMC General Election across 29 electoral wards (115 seats, majority 58). BJP won 43 seats (37.39% seat share); Ashok Gajanan Shelke announced as BJP municipal group leader (subject to confirmation).',
    keyTakeawayMr:
      'जानेवारी २०२६ च्या VVCMC सार्वत्रिक निवडणुकीत २९ प्रभाग व ११५ जागांपैकी भाजपने ४३ जागा (३७.३९% जागा हिस्सा) जिंकल्या; अशोक गजानन शेळके यांची गटनेतेपदी घोषणा (पुष्टीच्या अधीन).',
    source: 'Research seed dataset — verify against final Maharashtra State Election Commission (SEC) results'
  }
];

export const ASSEMBLY_ELECTIONS: AssemblyElectionResult[] = [
  {
    year: 2024,
    constituencyCode: '128',
    constituencyNameEn: 'Dahanu (ST)',
    constituencyNameMr: 'डहाणू (अ.ज.)',
    reservation: 'ST',
    winnerNameEn: 'Vinod Nikole',
    winnerNameMr: 'विनोद निकोले',
    winnerParty: 'CPI(M)',
    source: 'ECI / CEO Maharashtra Assembly 2024 (Verify Form-20)'
  },
  {
    year: 2024,
    constituencyCode: '129',
    constituencyNameEn: 'Vikramgad (ST)',
    constituencyNameMr: 'विक्रमगड (अ.ज.)',
    reservation: 'ST',
    winnerNameEn: 'Harishchandra Sakharam Bhoye',
    winnerNameMr: 'हरिश्चंद्र सखाराम भोये',
    winnerParty: 'BJP',
    winnerVotes: 114514,
    margin: 41408,
    source: 'ECI / CEO Maharashtra Assembly 2024 (Research Seed Record)'
  },
  {
    year: 2024,
    constituencyCode: '130',
    constituencyNameEn: 'Palghar (ST)',
    constituencyNameMr: 'पालघर (अ.ज.)',
    reservation: 'ST',
    winnerNameEn: 'Rajendra Gavit',
    winnerNameMr: 'राजेंद्र गावित',
    winnerParty: 'Shiv Sena',
    source: 'ECI / CEO Maharashtra Assembly 2024 (Verify Form-20)'
  },
  {
    year: 2024,
    constituencyCode: '131',
    constituencyNameEn: 'Boisar (ST)',
    constituencyNameMr: 'बोईसर (अ.ज.)',
    reservation: 'ST',
    winnerNameEn: 'Vilas Tare',
    winnerNameMr: 'विलास तरे',
    winnerParty: 'Shiv Sena',
    source: 'ECI / CEO Maharashtra Assembly 2024 (Verify Form-20)'
  },
  {
    year: 2024,
    constituencyCode: '132',
    constituencyNameEn: 'Nalasopara',
    constituencyNameMr: 'नालासोपारा',
    reservation: 'General',
    winnerNameEn: 'Rajan Balkrishna Naik',
    winnerNameMr: 'राजन बाळकृष्ण नाईक',
    winnerParty: 'BJP',
    winnerVotes: 165113,
    margin: 36875,
    source: 'ECI / CEO Maharashtra Assembly 2024 (Research Seed Record)'
  },
  {
    year: 2024,
    constituencyCode: '133',
    constituencyNameEn: 'Vasai',
    constituencyNameMr: 'वसई',
    reservation: 'General',
    winnerNameEn: 'Adv. Sneha Dube Pandit',
    winnerNameMr: 'अ‍ॅड. स्नेहा दुबे पंडित',
    winnerParty: 'BJP',
    winnerVotes: 77553,
    margin: 3153,
    source: 'ECI / CEO Maharashtra Assembly 2024 (Research Seed Record)'
  }
];

export const LOK_SABHA_ELECTIONS = [
  {
    year: 2024,
    seatName: '22 - Palghar (ST)',
    winnerNameEn: 'Dr. Hemant Vishnu Savara',
    winnerNameMr: 'डॉ. हेमंत विष्णू सावरा',
    winnerParty: 'BJP',
    winnerVotes: 601244,
    voteSharePct: 43.69,
    margin: 183306,
    notesEn: 'Elected to the 18th Lok Sabha in June 2024 representing all six Assembly segments of Palghar district (Research seed record; verify against ECI certified returns).',
    notesMr: 'जून २०२४ मध्ये १८ व्या लोकसभेवर २२-पालघर (अ.ज.) मतदारसंघातून ४३.६९% मतहिस्सा व १,८३,३०६ मताधिक्यासह निवड (ECI अंतिम नोंदीशी पडताळणीयोग्य).',
    source: 'ECI General Election 2024 (results.eci.gov.in)'
  }
];
