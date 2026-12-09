import { type LocalizedText } from './types';

export type AdminWardCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';

export interface NagarsevakRecord {
  srNo: number;
  seat: string;
  wardNumber: number;
  seatLetter: string;
  adminWard: AdminWardCode;
  name: string;
  localizedName: LocalizedText;
  party: 'BJP';
  sourceUrl: string;
  lastVerified: string;
}

/**
 * 43 Elected BJP Municipal Corporators in VVCMC (January 2026 Research Dataset)
 * Official source reference: https://vvcmc.in/ & https://mahasec.maharashtra.gov.in/
 * Administrative ward distribution: A=8, B=11, C=0, D=12, E=4, F=3, G=1, H=4, I=0 (Total=43)
 */
const RAW_BJP_NAGARSEVAKS_2026: ReadonlyArray<
  readonly [number, string, AdminWardCode, string, string, string]
> = [
  [1, '2A', 'A', 'Rina Umakant Wagh', 'रीना उमाकांत वाघ', 'रीना उमाकांत वाघ'],
  [2, '2B', 'A', 'Sanvi Sanjog Yande', 'सानवी संजोग यंदे', 'सान्वी संजोग यंदे'],
  [3, '2C', 'A', 'Ravi Srigopal Purohit', 'रवी श्रीगोपाल पुरोहित', 'रवि श्रीगोपाल पुरोहित'],
  [4, '2D', 'A', 'Jitesh Harishchandra Raut', 'जितेश हरिश्चंद्र राऊत', 'जितेश हरिश्चंद्र राउत'],
  [5, '5A', 'A', 'Gaurav Vasant Raut', 'गौरव वसंत राऊत', 'गौरव वसंत राउत'],
  [6, '5B', 'A', 'Sanjana Ganesh Bhayde', 'संजना गणेश भायडे', 'संजना गणेश भायड़े'],
  [7, '5C', 'A', 'Adv. Darshana Tripathi Kotak', 'अ‍ॅड. दर्शना त्रिपाठी कोटक', 'एड. दर्शना त्रिपाठी कोटक'],
  [8, '5D', 'A', 'Mehul Ashok Shah', 'मेहुल अशोक शहा', 'मेहुल अशोक शाह'],
  [9, '6A', 'B', 'Yogita Gawli Karanjkar', 'योगिता गवळी करंजकर', 'योगिता गवली करंजकर'],
  [10, '6C', 'B', 'Narayan Suresh Manjrekar', 'नारायण सुरेश मांजरेकर', 'नारायण सुरेश मांजरेकर'],
  [11, '6D', 'B', 'Hitesh Narendra Jadhav', 'हितेश नरेंद्र जाधव', 'हितेश नरेंद्र जाधव'],
  [12, '10A', 'B', 'Kishor Nana Patil', 'किशोर नाना पाटील', 'किशोर नाना पाटिल'],
  [13, '10B', 'B', 'Dimple (Ekta Kaushalendra Singh)', 'डिंपल (एकता कौशलेंद्र सिंग)', 'डिंपल (एकता कौशलेंद्र सिंह)'],
  [14, '10C', 'B', 'Anju Harikesh Tiwari', 'अंजू हरिकेश तिवारी', 'अंजू हरिकेश तिवारी'],
  [15, '10D', 'B', 'Pankaj Dattatray Deshmukh', 'पंकज दत्तात्रय देशमुख', 'पंकज दत्तात्रेय देशमुख'],
  [16, '11A', 'E', 'Namita Pritesh Pawar', 'नमिता प्रितेश पवार', 'नमिता प्रीतेश पवार'],
  [17, '11B', 'E', 'Jitendra Manohar Patil', 'जितेंद्र मनोहर पाटील', 'जितेंद्र मनोहर पाटिल'],
  [18, '11C', 'E', 'Rasika Rajesh Dhage', 'रसिका राजेश ढगे', 'रसिका राजेश ढगे'],
  [19, '11D', 'E', 'Manoj Gopal Patil', 'मनोज गोपाळ पाटील', 'मनोज गोपाल पाटिल'],
  [20, '15A', 'D', 'Pragya Kamlakar Patil', 'प्रज्ञा कमलाकर पाटील', 'प्रज्ञा कमलाकर पाटिल'],
  [21, '15B', 'D', 'Ritu Sachin Chaubey', 'रितू सचिन चौबे', 'रितु सचिन चौबे'],
  [22, '15C', 'D', 'Yogesh Suresh Prasad Singh', 'योगेश सुरेश प्रसाद सिंग', 'योगेश सुरेश प्रसाद सिंह'],
  [23, '15D', 'D', 'Chandrakant Yashwant Gorivale', 'चंद्रकांत यशवंत गोरीवले', 'चंद्रकांत यशवंत गोरीवले'],
  [24, '16A', 'B', 'Nimesh Ramesh Chaudhary', 'निमेश रमेश चौधरी', 'निमेश रमेश चौधरी'],
  [25, '16B', 'B', 'Meera Nikam', 'मीरा निकम', 'मीरा निकम'],
  [26, '16C', 'B', 'Bunty Tiwari', 'बंटी तिवारी', 'बंटी तिवारी'],
  [27, '16D', 'B', 'Jayprakash Singh (J. P. Singh)', 'जयप्रकाश सिंग (जे. पी. सिंग)', 'जयप्रकाश सिंह (जे. पी. सिंह)'],
  [28, '17A', 'D', 'Smita Bhupendra Patil', 'स्मिता भूपेंद्र पाटील', 'स्मिता भूपेंद्र पाटिल'],
  [29, '17B', 'D', 'Babita Devraj Singh', 'बबिता देवराज सिंग', 'बबीता देवराज सिंह'],
  [30, '17C', 'D', 'Jayprakash Suresh Vaze', 'जयप्रकाश सुरेश वझे', 'जयप्रकाश सुरेश वझे'],
  [31, '17D', 'D', 'Sharad Shankar Surve', 'शरद शंकर सुर्वे', 'शरद शंकर सुर्वे'],
  [32, '18A', 'F', 'Ganesh Balkrishna Patil', 'गणेश बाळकृष्ण पाटील', 'गणेश बालकृष्ण पाटिल'],
  [33, '18C', 'F', 'Khyati Sandeep Gharat', 'ख्याती संदीप घरत', 'ख्याति संदीप घरत'],
  [34, '18D', 'F', 'Gangeshwar Lal Awadhesh Shrivastava', 'गंगेश्वर लाल अवधेश श्रीवास्तव', 'गंगेश्वर लाल अवधेश श्रीवास्तव'],
  [35, '21A', 'G', 'Vishal Ramesh Jadhav', 'विशाल रमेश जाधव', 'विशाल रमेश जाधव'],
  [36, '22A', 'D', 'Ashok Gajanan Shelke', 'अशोक गजानन शेळके', 'अशोक गजानन शेलके'],
  [37, '22B', 'D', 'Pinky Kanwar Rathod', 'पिंकी कंवर राठोड', 'पिंकी कंवर राठौड़'],
  [38, '22C', 'D', 'Kalpana Ashish Nagpure', 'कल्पना आशिष नागपुरे', 'कल्पना आशीष नागपुरे'],
  [39, '22D', 'D', 'Abhay Rasikbhai Kakkad', 'अभय रसिकभाई कक्कड', 'अभय रसिकभाई कक्कड़'],
  [40, '23A', 'H', 'Aparna Padmakar Patil', 'अपर्णा पद्माकर पाटील', 'अपर्णा पद्माकर पाटिल'],
  [41, '23B', 'H', 'Mahesh Sadashiv Saravankar', 'महेश सदाशिव सरवणकर', 'महेश सदाशिव सरवणकर'],
  [42, '23C', 'H', 'Nimmi Nipun Doshi', 'निम्मी निपुण दोशी', 'निम्मी निपुण दोशी'],
  [43, '23D', 'H', 'Pradeep Narsingh Pawar', 'प्रदीप नरसिंग पवार', 'प्रदीप नरसिंह पवार']
];

export const BJP_NAGARSEVAKS_2026: readonly NagarsevakRecord[] = RAW_BJP_NAGARSEVAKS_2026.map(
  ([srNo, seat, adminWard, en, mr, hi]) => {
    const match = /^(\d+)([A-Z])$/.exec(seat);
    return {
      srNo,
      seat,
      wardNumber: match ? Number(match[1]) : 0,
      seatLetter: match ? match[2] : '',
      adminWard,
      name: en,
      localizedName: { en, mr, hi },
      party: 'BJP' as const,
      sourceUrl: 'https://vvcmc.in/',
      lastVerified: '2026-12-09'
    };
  }
);

export const ALL_ADMIN_WARDS: readonly AdminWardCode[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

export const ADMIN_WARD_DISTRIBUTION: ReadonlyArray<{ ward: AdminWardCode; count: number }> =
  ALL_ADMIN_WARDS.map((ward) => ({
    ward,
    count: BJP_NAGARSEVAKS_2026.filter((r) => r.adminWard === ward).length
  }));

/** Backward-compatible alias retained for legacy imports */
export const BVA_NAGARSEVAKS_2026 = BJP_NAGARSEVAKS_2026;
