import { getExampleNumber, parsePhoneNumberFromString, getCountryCallingCode, MetadataJson } from 'libphonenumber-js';
import metadata from 'libphonenumber-js/metadata.full.json';
import { useRef } from 'react';
import { CountryCode } from 'react-native-country-picker-modal';

export interface NormalizedCountry {
    cca2: string;
    name: string;
    callingCode: string[];
    idd: {
        root: string;
        suffixes: string[];
    };
    flag?: string;
    otherCountyData?: any;
}

// ✅ Get all possible national number lengths for a given country
export const getPossibleNumberLengths = (countryCode: string): number[] => {
    // console.log('📏 getPossibleNumberLengths called for:', countryCode);
    
    try {
        // First try to get lengths from metadata directly
        // @ts-ignore: accessing metadata internals
        const countryMeta = metadata.countries?.[countryCode];
        if (countryMeta && Array.isArray(countryMeta[3])) {
            const possibleLengths = countryMeta[3]; // libphonenumber stores lengths here
            // console.log('📊 Possible lengths from metadata:', possibleLengths);
            return possibleLengths;
        }

        // Fallback to example number
        const example = getExampleNumber(countryCode as any, metadata as any);
        // console.log('📋 Example number:', example?.nationalNumber);
        
        if (example) {
            const baseLength = example.nationalNumber.length;
            // console.log('📐 Base length from example:', baseLength);
            return [baseLength];
        }

        // Country-specific defaults for common cases
        const defaults: { [key: string]: number[] } = {
            'IN': [10], // India mobile numbers are 10 digits
            'US': [10], // US numbers are 10 digits
            'CA': [10], // Canada numbers are 10 digits
            'GB': [10, 11], // UK numbers can be 10 or 11 digits
            'DE': [10, 11, 12], // Germany has variable lengths
        };

        if (defaults[countryCode]) {
            // console.log('📦 Using country-specific default:', defaults[countryCode]);
            return defaults[countryCode];
        }

        // console.log('⚠️ No metadata found, defaulting to [10]');
        return [10];
    } catch (error) {
        // console.log('💥 Error in getPossibleNumberLengths:', error);
        return [10];
    }
};

// ✅ Universal country converter that handles ALL data formats
export const convertToNormalizedCountry = (country: any): NormalizedCountry | null => {
    if (!country) return null;

    let callingCode: string[] = [];
    let countryName = '';
    let countryCode = '';

    // Handle country code (cca2)
    if (country.cca2) {
        countryCode = country.cca2;
    } else if (country.code) {
        countryCode = country.code;
    } else if (country.countryCode) {
        countryCode = country.countryCode;
    }

    // Handle country name
    if (typeof country.name === 'string') {
        countryName = country.name;
    } else if (country.name?.common) {
        countryName = country.name.common;
    } else if (country.name?.official) {
        countryName = country.name.official;
    } else if (country.label) {
        countryName = country.label;
    }

    // Handle calling codes
    if (country.callingCode && Array.isArray(country.callingCode)) {
        callingCode = country.callingCode.map((code: string) => code.replace(/^\+/, ''));
    } else if (country.callingCodes && Array.isArray(country.callingCodes)) {
        callingCode = country.callingCodes.map((code: string) => code.replace(/^\+/, ''));
    } else if (country.dialCode) {
        callingCode = [country.dialCode.replace(/^\+/, '')];
    } else if (country.cca2) {
        try {
            const code = getCountryCallingCode(country.cca2 as any);
            callingCode = [code];
        } catch {
            callingCode = [];
        }
    }

    return {
        cca2: countryCode,
        name: countryName,
        callingCode,
        idd: {
            root: '+' + (callingCode[0] || ''),
            suffixes: country.idd?.suffixes || []
        },
        flag: country.flag || country.emoji,
        otherCountyData: country
    };
};

// ✅ Validate phone number for any country
export const validatePhoneForCountry = (
    phoneNumber: string,
    country: NormalizedCountry
): {
    isValid: boolean;
    nationalNumber: string;
    internationalNumber: string;
    error?: string;
} => {
    // console.log('🔍 validatePhoneForCountry called with:', { phoneNumber, countryName: country?.name, countryCode: country?.cca2 });
    
    if (!phoneNumber || !country || !country.callingCode[0]) {
        const error = 'Invalid country or phone number';
        // console.log('❌ Early validation failure:', error);
        return {
            isValid: false,
            nationalNumber: phoneNumber,
            internationalNumber: '',
            error: 'Invalid country or phone number'
        };
    }

    try {
        const cleaned = phoneNumber.replace(/[^\d]/g, '');
        const callingCode = country.callingCode[0];
        const possibleLengths = getPossibleNumberLengths(country.cca2);

        // console.log('📊 Validation data:', {
        //     cleaned,
        //     cleanedLength: cleaned.length,
        //     callingCode,
        //     possibleLengths,
        //     countryCode: country.cca2
        // });

        const isLengthValid = possibleLengths.includes(cleaned.length);
        // console.log('📏 Length validation:', { isLengthValid, expectedLengths: possibleLengths, actualLength: cleaned.length });

        if (!isLengthValid) {
            const error = `Invalid length for ${country.name}. Expected ${possibleLengths.join(' or ')} digits.`;
            // console.log('❌ Length validation failed:', error);
            return {
                isValid: false,
                nationalNumber: cleaned,
                internationalNumber: '+' + callingCode + cleaned,
                error
            };
        }

        const fullNumber = '+' + callingCode + cleaned;
        // console.log('📞 Parsing full number:', fullNumber);
        
        const parsed = parsePhoneNumberFromString(fullNumber, country.cca2 as any);
        // console.log('📱 Parse result:', {
        //     parsed: !!parsed,
        //     isValid: parsed?.isValid(),
        //     nationalNumber: parsed?.nationalNumber,
        //     internationalNumber: parsed?.number
        // });

        if (parsed && parsed.isValid()) {
            // console.log('✅ Validation successful');
            return {
                isValid: true,
                nationalNumber: parsed.nationalNumber,
                internationalNumber: parsed.number,
            };
        } else {
            const error = `Invalid format for ${country.name}`;
            // console.log('❌ Format validation failed:', error);
            return {
                isValid: false,
                nationalNumber: cleaned,
                internationalNumber: fullNumber,
                error
            };
        }
    } catch (error) {
        // console.log('💥 Exception in validation:', error);
        return {
            isValid: false,
            nationalNumber: phoneNumber,
            internationalNumber: '',
            error: 'Validation error occurred'
        };
    }
};

// ✅ Utility debounce function
export function debounce<T extends (...args: any[]) => void>(func: T, delay: number): T {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const debounced = (...args: Parameters<T>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      func(...args);
    }, delay);
  };

  return debounced as T;
}


export function getNumbersFromString(inputString: string) {
  // Use a regular expression to match anything that is NOT a digit (0-9)
  // and replace it with an empty string.
  // The 'g' flag ensures all occurrences are replaced, not just the first.
  return inputString.replace(/[^0-9]/g, '');
}

// NANP (North American Numbering Plan) Area Code Mappings
const NANP_AREA_CODES = {
  us: new Set([
    201, 202, 203, 205, 206, 207, 208, 209, 210, 212, 213, 214, 215, 216, 217, 218, 219, 220, 223, 224, 225, 227, 228, 229, 231, 234, 235, 239, 240, 248, 251, 252, 253, 254, 256, 257, 260, 262, 267, 269, 270, 272, 274, 276, 279, 281, 283, 301, 302, 303, 304, 305, 307, 308, 309, 310, 312, 313, 314, 315, 316, 317, 318, 319, 320, 321, 323, 324, 325, 326, 327, 329, 330, 331, 332, 334, 336, 337, 339, 341, 346, 347, 350, 351, 352, 353, 357, 360, 361, 363, 364, 369, 380, 385, 386, 401, 402, 404, 405, 406, 407, 408, 409, 410, 412, 413, 414, 415, 417, 419, 423, 424, 425, 430, 432, 434, 435, 436, 440, 442, 443, 445, 447, 448, 457, 458, 460, 463, 464, 469, 470, 471, 472, 475, 478, 479, 480, 483, 484, 500, 501, 502, 503, 504, 505, 507, 508, 509, 510, 512, 513, 515, 516, 517, 518, 520, 521, 522, 523, 524, 525, 526, 527, 528, 529, 530, 531, 532, 533, 534, 535, 537, 538, 539, 540, 541, 542, 543, 544, 545, 546, 547, 549, 550, 551, 552, 553, 554, 556, 557, 558, 559, 561, 562, 563, 564, 566, 567, 568, 569, 570, 571, 572, 573, 574, 575, 577, 578, 580, 582, 585, 586, 588, 589, 600, 601, 602, 603, 605, 606, 607, 608, 609, 610, 612, 614, 615, 616, 617, 618, 619, 620, 621, 622, 623, 624, 626, 628, 629, 630, 631, 633, 636, 640, 641, 644, 645, 646, 650, 651, 655, 656, 657, 659, 660, 661, 662, 667, 669, 677, 678, 679, 680, 681, 682, 686, 688, 689, 700, 701, 702, 703, 704, 706, 707, 708, 710, 712, 713, 714, 715, 716, 717, 718, 719, 720, 724, 725, 726, 727, 728, 729, 730, 731, 732, 734, 737, 738, 740, 743, 747, 748, 754, 757, 760, 762, 763, 765, 769, 770, 771, 772, 773, 774, 775, 779, 781, 785, 786, 800, 801, 802, 803, 804, 805, 806, 808, 810, 812, 813, 814, 815, 816, 817, 818, 820, 821, 822, 826, 828, 830, 831, 832, 833, 835, 837, 838, 839, 840, 843, 844, 845, 847, 848, 850, 851, 854, 855, 856, 857, 858, 859, 860, 861, 862, 863, 864, 865, 866, 870, 872, 877, 878, 880, 881, 882, 883, 884, 885, 886, 887, 888, 889, 900, 901, 903, 904, 906, 907, 908, 909, 910, 912, 913, 914, 915, 916, 917, 918, 919, 920, 924, 925, 928, 929, 930, 931, 934, 936, 937, 938, 940, 941, 942, 943, 945, 947, 948, 949, 951, 952, 954, 956, 959, 970, 971, 972, 973, 975, 978, 979, 980, 983, 984, 985, 986, 989
  ]),
  ca: new Set([
    204, 226, 236, 249, 250, 263, 289, 306, 343, 354, 365, 367, 368, 382, 387, 403, 416, 418, 428, 431, 437, 438, 450, 468, 474, 506, 514, 519, 548, 579, 581, 584, 587, 604, 613, 639, 647, 672, 683, 705, 709, 742, 753, 778, 780, 782, 807, 819, 825, 867, 873, 879, 902, 905
  ]),
  as: new Set([684]), // American Samoa
  ai: new Set([264]), // Anguilla
  ag: new Set([268]), // Antigua and Barbuda
  bs: new Set([242]), // Bahamas
  bb: new Set([246]), // Barbados
  bm: new Set([441]), // Bermuda
  vg: new Set([284]), // British Virgin Islands
  ky: new Set([345]), // Cayman Islands
  dm: new Set([767]), // Dominica
  do: new Set([809, 829, 849]), // Dominican Republic
  gd: new Set([473]), // Grenada
  gu: new Set([671]), // Guam
  jm: new Set([658, 876]), // Jamaica
  ms: new Set([664]), // Montserrat
  mp: new Set([670]), // Northern Mariana Islands
  pr: new Set([787, 939]), // Puerto Rico
  kn: new Set([869]), // Saint Kitts and Nevis
  lc: new Set([758]), // Saint Lucia
  vc: new Set([784]), // Saint Vincent and the Grenadines
  sx: new Set([721]), // Sint Maarten
  tt: new Set([868]), // Trinidad and Tobago
  tc: new Set([649]), // Turks and Caicos Islands
  vi: new Set([340]), // U.S. Virgin Islands
};

/**
 * Determines the correct country code for NANP (+1) numbers based on area code
 * @param phoneNumber - Phone number with or without +1 prefix
 * @returns Two-letter lowercase country code or "us" as default
 */
export function getCountryCode(phoneNumber: string): string {
  // Clean the phone number - remove all non-digits
  const cleaned = phoneNumber.replace(/[^\d]/g, '');
  
  // Handle different input formats
  let areaCodeStr = '';
  
  if (cleaned.startsWith('1') && cleaned.length >= 11) {
    // Format: 1AAANNNNNN (11 digits starting with 1)
    areaCodeStr = cleaned.substring(1, 4);
  } else if (cleaned.length >= 10) {
    // Format: AAANNNNNN (10 digits, assuming US/CA format)
    areaCodeStr = cleaned.substring(0, 3);
  } else if (cleaned.length >= 3) {
    // Format: AAA... (at least 3 digits)
    areaCodeStr = cleaned.substring(0, 3);
  } else {
    // Not enough digits
    return 'us';
  }
  
  // Convert area code to number
  const areaCode = parseInt(areaCodeStr, 10);
  
  // Check if area code is valid (3 digits)
  if (isNaN(areaCode) || areaCode < 100 || areaCode > 999) {
    return 'us';
  }
  
  // Search through all NANP countries/territories
  for (const [countryCode, areaCodes] of Object.entries(NANP_AREA_CODES)) {
    if (areaCodes.has(areaCode)) {
    //   console.log(`📍 Area code ${areaCode} detected as ${countryCode.toUpperCase()}`);
      return countryCode;
    }
  }
  
  // Default to US if not found in any dataset
//   console.log(`📍 Area code ${areaCode} not found in datasets, defaulting to US`);
  return 'us';
}

/**
 * Gets the full country name from country code
 * @param countryCode - Two-letter country code
 * @returns Full country name
 */
export function getCountryNameFromCode(countryCode: string): string {
  const countryNames: Record<string, string> = {
    us: 'United States',
    ca: 'Canada',
    as: 'American Samoa',
    ai: 'Anguilla',
    ag: 'Antigua and Barbuda',
    bs: 'Bahamas',
    bb: 'Barbados',
    bm: 'Bermuda',
    vg: 'British Virgin Islands',
    ky: 'Cayman Islands',
    dm: 'Dominica',
    do: 'Dominican Republic',
    gd: 'Grenada',
    gu: 'Guam',
    jm: 'Jamaica',
    ms: 'Montserrat',
    mp: 'Northern Mariana Islands',
    pr: 'Puerto Rico',
    kn: 'Saint Kitts and Nevis',
    lc: 'Saint Lucia',
    vc: 'Saint Vincent and the Grenadines',
    sx: 'Sint Maarten',
    tt: 'Trinidad and Tobago',
    tc: 'Turks and Caicos Islands',
    vi: 'U.S. Virgin Islands',
  };
  
  return countryNames[countryCode.toLowerCase()] || 'United States';
}