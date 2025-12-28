import React, { memo, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
    View,
    TextInput,
    Text,
    StyleSheet,
    TouchableOpacity,
    StyleProp,
    ViewStyle,
} from 'react-native';
import CountryPicker, { Country, CountryCode } from 'react-native-country-picker-modal';
import { Icon } from 'react-native-elements';
import * as RNLocalize from 'react-native-localize';
import { ActivityIndicator } from 'react-native-paper';
import { colors, fontSize } from '../../themes/theme';
import CountryPickerModal from './county-picker-modal';
import ContactsList from '../../screens/contact/contact-list';
import { Contact } from 'react-native-contacts/type';
import { getAllCountries, ICountry } from 'react-native-country-select';
import {
    convertToNormalizedCountry,
    getPossibleNumberLengths,
    NormalizedCountry,
    validatePhoneForCountry,
    debounce,
    getNumbersFromString,
    getCountryCode,
    getCountryNameFromCode
} from './coutry-utils';
import { parsePhoneNumberFromString, AsYouType } from 'libphonenumber-js';
import { resetContactNumber } from '../../screens/contact/contact-utils/contact-utils';

interface InputCountyCodePickerProps {
    contactID?: string;
    disable?: boolean;
    onChangeText: (text: string, contactInfo: any) => void;
    onChange: (value: {
        country: NormalizedCountry | null;
        phoneNumber: string;
        isValid: boolean;
        countyCode: string;
        contactData: Contact | null;
        internationalNumber?: string;
        errorMsg: string
    }) => void;
    defaultCountry?: CountryCode;
    defaultValue?: string;
    label?: string;
    errorMsg?: string;
    showAsterisk?: boolean;
    required?: boolean;
    validationDelay?: number;
}

const InputCountyCodePicker: React.FC<InputCountyCodePickerProps> = ({
    disable = false,
    onChange = () => { },
    onChangeText = () => { },
    defaultCountry,
    defaultValue = '',
    contactID,
    errorMsg = '',
    showAsterisk = false,
    label = '',
    required = false,
    validationDelay = 300,
}) => {

    // Get device country
    const deviceCountry: CountryCode = RNLocalize.getCountry() as CountryCode;
    const initialCountry: CountryCode = useMemo(() => (defaultCountry?.toUpperCase() ?? deviceCountry ?? 'US') as CountryCode, [defaultCountry, deviceCountry, defaultValue]);

    // State management
    const [countryCode, setCountryCode] = useState<CountryCode>(initialCountry);
    const [phoneNumber, setPhoneNumber] = useState(defaultValue);
    const [error, setError] = useState<string>(errorMsg);
    const [isFocused, setIsFocused] = useState(false);
    const [isValidating, setIsValidating] = useState(false);
    const [isPickerModalVisible, setIsPickerModalVisible] = useState(false);
    const [isContactModal, setIsContactModal] = useState(false);
    const [country, setCountry] = useState<NormalizedCountry | null>(null);
    const [loading, setLoading] = useState(false);
    const [countryList, setCountryList] = useState<NormalizedCountry[]>([]);
    const [hasBlurred, setHasBlurred] = useState(false);
    const [isFlagLoading, setIsFlagLoading] = useState(true);
    const [isFlageChange, setIsFlageChange] = useState(true);
    const [lastValidationResult, setLastValidationResult] = useState<any>(null);
    const [showSuccessIndicator, setShowSuccessIndicator] = useState(false);

    const validationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const successTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const inputValidationTimeout = useRef<NodeJS.Timeout | null>(null);

    // remove specil character ---
    // useEffect(() => {
    //     if (defaultValue && countryList.length > 0) {
    //         const cleanedNumber = getNumbersFromString(defaultValue);
    //         setPhoneNumber(cleanedNumber);

    //         if (country) {
    //             const result = validateImmediate(cleanedNumber, country);
    //             if (result?.canProceedToFullValidation) {
    //                 validateFull(cleanedNumber, country);
    //             }
    //         }
    //     } else if (!defaultValue) {
    //         setCountryCode(initialCountry);
    //     }
    // }, [defaultValue, country, countryList, defaultCountry]);


    useEffect(() => {
        if (defaultValue) {
            // Remove all non-numeric characters
            const sanitizedNumber = defaultValue.replace(/\D/g, '');
            setPhoneNumber(sanitizedNumber);
        } else {
            setPhoneNumber('');
        }
    }, [defaultValue, defaultCountry]);


    useEffect(() => {
        if (defaultCountry) {
            const countryUpper = countryCode.toUpperCase() as CountryCode;
            // console.log('@@@@@ defaultCountry =>>>>>', defaultCountry, countryUpper);
            setCountryCode(countryUpper);
            const matched = countryList.find(c => c.cca2 === countryUpper);
            // console.log('@@@@@ countryList =>>>>>', defaultCountry, countryList);
            if (matched) setCountry(matched);
        }
    }, [defaultCountry]);


    useEffect(() => {
        if (countryList.length > 0 && !country) {
            const match = countryList.find(c => c.cca2 === countryCode);
            if (match) setCountry(match);
        }
    }, [countryList, countryCode]);


    // Dynamic max length based on selected country
    const maxLength = useMemo(() => {
        if (country && country.cca2) {
            const possibleLengths = getPossibleNumberLengths(country.cca2);
            const maxPossibleLength = Math.max(...possibleLengths);
            // console.log(`${country.name} max length:`, maxPossibleLength + 3);
            return maxPossibleLength + 3; // Add buffer for formatting
        }
        return 20; // Generous fallback
    }, [country]);

    // Reset all validation states
    const resetValidationStates = useCallback(() => {
        // console.log('🔄 Resetting all validation states');
        setError('');
        setIsValidating(false);
        setLastValidationResult(null);
        setShowSuccessIndicator(false);
        setHasBlurred(false);
        onChange({ country: country, phoneNumber: '', isValid: true, countyCode: "1", contactData: null, errorMsg: '' });
        // Clear any pending timeouts
        if (validationTimeoutRef.current) {
            clearTimeout(validationTimeoutRef.current);
            validationTimeoutRef.current = null;
        }
        if (successTimeoutRef.current) {
            clearTimeout(successTimeoutRef.current);
            successTimeoutRef.current = null;
        }
        if (inputValidationTimeout.current) {
            clearTimeout(inputValidationTimeout.current);
            inputValidationTimeout.current = null;
        }
    }, []);

    // Set success indicator with auto-reset after 3 seconds
    const setSuccessWithTimeout = useCallback(() => {
        setShowSuccessIndicator(true);

        // Clear any existing timeout
        if (successTimeoutRef.current) {
            clearTimeout(successTimeoutRef.current);
        }

        // Set new timeout to hide success indicator after 3 seconds
        successTimeoutRef.current = setTimeout(() => {
            // console.log('⏰ Auto-hiding success indicator after 3 seconds');
            setShowSuccessIndicator(false);
        }, 3000) as any;
    }, []);

    // Find country by calling code
    const findCountryByCallingCode = useCallback((callingCode: string): NormalizedCountry | null => {
        return countryList.find(ctry =>
            ctry.callingCode.some(code => code === callingCode)
        ) || null;
    }, [countryList]);

    // Enhanced NANP country detection using area codes
    const findNANPCountryByAreaCode = useCallback((phoneNumber: string): NormalizedCountry | null => {
        const detectedCountryCode = getCountryCode(phoneNumber);
        const detectedCountry = countryList.find(c =>
            c.cca2.toLowerCase() === detectedCountryCode.toLowerCase()
        );

        if (detectedCountry) {
            // console.log(`🎯 NANP Detection: ${phoneNumber} → ${detectedCountryCode.toUpperCase()} (${detectedCountry.name})`);
            return detectedCountry;
        }

        return null;
    }, [countryList]);

    // Parse contact number and detect country
    const parseContactNumber = useCallback(
        (contactNumber: string): {
            country: NormalizedCountry | null;
            nationalNumber: string;
            internationalNumber: string;
            isValid: boolean;
        } => {
            // console.log('📞 Parsing contact number:', contactNumber);

            try {
                // Clean and prepare the number
                const cleaned = contactNumber.replace(/[^\d+]/g, '');

                // First, try to parse as international number
                let parsed = parsePhoneNumberFromString(contactNumber);

                // If that fails, try with different country contexts
                if (!parsed && countryList.length > 0) {
                    // Try with device country first
                    const deviceCtry = countryList.find(c => c.cca2 === deviceCountry);
                    if (deviceCtry) {
                        try {
                            parsed = parsePhoneNumberFromString(contactNumber, deviceCountry as any);
                        } catch (e) {
                            // console.log('Device country parsing failed:', e);
                        }
                    }

                    // If still no luck, try with current country
                    if (!parsed && country) {
                        try {
                            parsed = parsePhoneNumberFromString(contactNumber, country.cca2 as any);
                        } catch (e) {
                            // console.log('Current country parsing failed:', e);
                        }
                    }

                    // Try adding +1 for potential NANP numbers
                    if (!parsed && cleaned.length >= 10 && !cleaned.startsWith('1')) {
                        const testNumber = '+1' + cleaned;
                        try {
                            parsed = parsePhoneNumberFromString(testNumber);
                        } catch (e) {
                            // console.log('NANP parsing failed:', e);
                        }
                    }

                    // Last resort: try with US
                    if (!parsed) {
                        try {
                            parsed = parsePhoneNumberFromString(contactNumber, 'US');
                        } catch (e) {
                            // console.log('US parsing failed:', e);
                        }
                    }
                }

                if (parsed && parsed.isValid()) {
                    let detectedCountry = null;

                    // For NANP (+1) numbers, use enhanced area code detection
                    if (parsed.countryCallingCode === '1') {
                        detectedCountry = findNANPCountryByAreaCode(parsed.number || contactNumber);
                    }

                    // Fallback to basic calling code lookup
                    if (!detectedCountry) {
                        detectedCountry = findCountryByCallingCode(String(parsed.countryCallingCode));
                    }

                    // console.log('✅ Successfully parsed contact:', {
                    //     rawInput: contactNumber,
                    //     country: parsed.country,
                    //     callingCode: parsed.countryCallingCode,
                    //     nationalNumber: parsed.nationalNumber,
                    //     internationalNumber: parsed.number,
                    //     detectedCountry: detectedCountry?.name
                    // });

                    return {
                        country: detectedCountry,
                        nationalNumber: parsed.nationalNumber,
                        internationalNumber: parsed.number,
                        isValid: true,
                    };
                }

                // If parsing failed, try NANP detection on cleaned digits
                const digitsOnly = contactNumber.replace(/[^\d]/g, '');
                if (digitsOnly.length >= 10) {
                    const nanpCountry = findNANPCountryByAreaCode(digitsOnly);
                    if (nanpCountry) {
                        // console.log('⚡ NANP fallback detection successful');
                        return {
                            country: nanpCountry,
                            nationalNumber: digitsOnly.length === 11 && digitsOnly.startsWith('1')
                                ? digitsOnly.substring(1)
                                : digitsOnly,
                            internationalNumber: digitsOnly.length === 11 && digitsOnly.startsWith('1')
                                ? '+' + digitsOnly
                                : '+1' + digitsOnly,
                            isValid: false
                        };
                    }
                }

                // Final fallback
                // console.log('⚠️ All parsing strategies failed, using current country');
                return {
                    country: country,
                    nationalNumber: digitsOnly,
                    internationalNumber: contactNumber,
                    isValid: false
                };

            } catch (error) {
                console.error('❌ Error parsing contact number:', error);

                // Fallback to current country with cleaned digits
                const cleaned = contactNumber.replace(/[^\d]/g, '');
                return {
                    country: country,
                    nationalNumber: cleaned,
                    internationalNumber: contactNumber,
                    isValid: false
                };
            }
        }, [countryList, deviceCountry, country, findCountryByCallingCode, findNANPCountryByAreaCode]);

    // Fetch and normalize all countries
    const fetchCountryList = useCallback(async ({ code = "US" }: { code: CountryCode }) => {
        setLoading(true);
        try {
            const response = await getAllCountries();
            // console.log('Raw countries fetched:', response?.length || 0);

            if (Array.isArray(response)) {
                const normalizedList = response
                    .map(convertToNormalizedCountry)
                    .filter((c): c is NormalizedCountry => c !== null && c.callingCode.length > 0)
                    .sort((a, b) => a.name.localeCompare(b.name)); // <-- sort alphabetically

                // console.log('Normalized countries:', normalizedList);
                setCountryList(normalizedList);

                // First try to detect country from defaultValue if it exists
                let detectedCountry = null;
                if (defaultValue && defaultValue.trim()) {
                    // console.log('🔍 Trying to detect country from defaultValue:', defaultValue);

                    // Use NANP detection for +1 numbers
                    const detectedCountryCode = getCountryCode(defaultValue);
                    detectedCountry = normalizedList.find(c =>
                        c.cca2.toLowerCase() === detectedCountryCode.toLowerCase()
                    );

                    if (detectedCountry) {
                        // console.log('✅ Detected country from defaultValue:', detectedCountry.name);
                    }
                }

                // Use detected country or fallback to provided code
                const targetCountry = detectedCountry || normalizedList.find((f) => f.cca2 === code);
                if (targetCountry) {
                    // console.log('Setting country:', targetCountry.name);
                    setCountry(targetCountry);
                    setCountryCode(targetCountry.cca2 as CountryCode);
                } else {
                    // Fallback to US
                    const usMatch = normalizedList.find((f) => f.cca2 === 'US');
                    if (usMatch) {
                        setCountry(usMatch);
                        setCountryCode('US');
                    }
                }
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error) {
            console.error("Failed to fetch countries:", error);
            setCountryList([]);
            // Set fallback US country
            const fallbackCountry: NormalizedCountry = {
                cca2: 'US',
                name: 'United States',
                callingCode: ['1'],
                flag: "🇺🇸",
                idd: { root: '+1', suffixes: [] }
            };
            setCountry(fallbackCountry);
        } finally {
            setLoading(false);
        }
    }, []);


    const fetchInitialCountryList = useCallback(async ({ code = "US" }: { code: CountryCode }) => {
        setLoading(true);
        try {
            const response = await getAllCountries();
            // console.log('Raw countries fetched: fetchInitialCountryList', response);

            if (Array.isArray(response)) {
                const normalizedList = response
                    .map(convertToNormalizedCountry)
                    .filter((c): c is NormalizedCountry => c !== null && c.callingCode.length > 0)
                    .sort((a, b) => a.name.localeCompare(b.name)); // <-- sort alphabetically

                // console.log('Normalized countries:', normalizedList);
                setCountryList(normalizedList);


                // First try to detect country from defaultValue if it exists
                let detectedCountry = null;
                // if (defaultValue && defaultValue.trim()) {
                //     console.log('🔍 Trying to detect country from defaultValue:', defaultValue);

                //     // Use NANP detection for +1 numbers
                //     const detectedCountryCode = getCountryCode(defaultValue);
                //     detectedCountry = normalizedList.find(c =>
                //         c.cca2.toLowerCase() === detectedCountryCode.toLowerCase()
                //     );

                //     if (detectedCountry) {
                //         console.log('✅ Detected country from defaultValue:', detectedCountry.name);
                //     }
                // }

                // Use detected country or fallback to provided code
                // const targetCountry = detectedCountry || normalizedList.find((f) => f.cca2 === code);
                // if (targetCountry) {
                //     console.log('Setting country:', targetCountry.name);
                //     setCountry(targetCountry);
                //     setCountryCode(targetCountry.cca2 as CountryCode);
                // } else {
                //     // Fallback to US
                //     const usMatch = normalizedList.find((f) => f.cca2 === 'US');
                //     if (usMatch) {
                //         setCountry(usMatch);
                //         setCountryCode('US');
                //     }
                // }
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error) {
            console.error("Failed to fetch countries:", error);
            setCountryList([]);
            // Set fallback US country
            const fallbackCountry: NormalizedCountry = {
                cca2: 'US',
                name: 'United States',
                callingCode: ['1'],
                flag: "🇺🇸",
                idd: { root: '+1', suffixes: [] }
            };
            setCountry(fallbackCountry);
        } finally {
            setLoading(false);
        }
    }, []);

    // Immediate validation for quick feedback (length checks only)
    const validateImmediate = useCallback((number: string, ctry: NormalizedCountry | null) => {
        if (!ctry || !ctry.callingCode || ctry.callingCode.length === 0) {
            setError('Country not properly loaded');
            return { canProceedToFullValidation: false };
        }

        const cleaned = number.replace(/[^\d]/g, '');
        const possibleLengths = getPossibleNumberLengths(ctry.cca2);
        const minLength = Math.min(...possibleLengths);
        const maxLengthForCountry = Math.max(...possibleLengths);

        // console.log('📏 Immediate validation:', {
        //     cleaned: cleaned.length,
        //     possible: possibleLengths,
        //     min: minLength,
        //     max: maxLengthForCountry
        // });

        // Handle empty input - RESET ALL VALIDATION
        if (!number || cleaned.length === 0) {
            // console.log('📝 Input is empty - resetting validation');
            const errorMsg = (required || hasBlurred) ? `${label || 'Phone number'} is required` : '';
            setError(errorMsg);
            setShowSuccessIndicator(false); // Hide success indicator immediately
            return { canProceedToFullValidation: false, isEmpty: true };
        }

        // Show progress while typing
        if (cleaned.length < minLength) {
            if (hasBlurred) {
                setError(`Too short for ${ctry.name} (${cleaned.length}/${possibleLengths.join('/')} digits)`);
            } else {
                setError(`Enter ${possibleLengths.join(' or ')} digits for ${ctry.name} (${cleaned.length}/${maxLengthForCountry})`);
            }
            setShowSuccessIndicator(false); // Hide success indicator
            return { canProceedToFullValidation: false };
        }

        if (cleaned.length > maxLengthForCountry) {
            setError(`Too long for ${ctry.name}. Expected ${possibleLengths.join(' or ')} digits, got ${cleaned.length}.`);
            setShowSuccessIndicator(false); // Hide success indicator
            return { canProceedToFullValidation: false };
        }

        // Clear error if length is acceptable
        setError('');
        return {
            canProceedToFullValidation: possibleLengths.includes(cleaned.length),
            cleaned,
            possibleLengths
        };
    }, [required, hasBlurred, label]);

    // Full validation (with libphonenumber-js)
    const validateFull = useCallback(async (number: string, ctry: NormalizedCountry | null, contactData: any = null) => {
        // console.log('🔍 Full validation:', { number, country: ctry?.name });

        if (!ctry || !ctry.callingCode || ctry.callingCode.length === 0) {
            const defaultCountryValues  =  { callingCode: ['1'], cca2: 'US', name: 'United States', idd: { root: '+1', suffixes: [], flag: "🇺🇸" } }
            setCountry(null);
            setCountryCode('US');
            onChange({ country: defaultCountryValues, phoneNumber: number, isValid: false, countyCode: '', contactData: null, errorMsg: error });
            return;
        }

        const cleaned = number.replace(/[^\d]/g, '');
        const callingCode = ctry.callingCode[0];

        // If empty, return early with reset
        if (cleaned.length === 0) {
            const defaultCountryValues  =  { callingCode: ['1'], cca2: 'US', name: 'United States', idd: { root: '+1', suffixes: [], flag: "🇺🇸" } }
            setCountry(null);
            setCountryCode('US');
            onChange({ country: defaultCountryValues, phoneNumber: number, isValid: false, countyCode: '', contactData: null, errorMsg: error });
            return;
        }

        try {
            setIsValidating(true);

            // Use validatePhoneForCountry utility
            const validationResult = validatePhoneForCountry(cleaned, ctry);
            // console.log('✅ Full validation result:', validationResult);

            const result = {
                errorMsg: error,
                country: ctry,
                countyCode: callingCode,
                phoneNumber: validationResult.isValid ? validationResult.nationalNumber : number,
                isValid: validationResult.isValid,
                contactData,
                internationalNumber: validationResult.internationalNumber
            };

            if (validationResult.isValid) {
                setError('');
                setLastValidationResult(result);
                setSuccessWithTimeout(); // Show success with 3-second timeout
                onChange(result);
            } else {
                // Only show error if we expected it to be valid
                const possibleLengths = getPossibleNumberLengths(ctry.cca2);
                if (possibleLengths.includes(cleaned.length)) {
                    setError(validationResult.error || `Invalid format for ${ctry.name}`);
                }
                setShowSuccessIndicator(false); // Hide success indicator
                setLastValidationResult(result);
                onChange(result);
            }
        } catch (err) {
            console.error('Validation error:', err);
            setError(`Validation error for ${ctry.name}`);
            setShowSuccessIndicator(false); // Hide success indicator
            onChange({ country: ctry, phoneNumber: number, isValid: false, countyCode: callingCode, contactData: contactData, errorMsg: error });
        } finally {
            setIsValidating(false);
        }
    }, [onChange, setSuccessWithTimeout]);

    // Debounced full validation
    const debouncedValidateFull = useCallback(
        debounce(validateFull, validationDelay),
        [validateFull, validationDelay]
    );

    // Combined validation handler
    const validateNumber = useCallback((number: string, ctry: NormalizedCountry | null, contactData: any = null, immediate = false) => {
        // Always do immediate validation first
        const immediateResult = validateImmediate(number, ctry);

        // Cancel any pending validation
        if (validationTimeoutRef.current) {
            clearTimeout(validationTimeoutRef.current);
        }

        // If input is empty, reset everything
        if (immediateResult.isEmpty) {
            resetValidationStates();
            const callingCode = ctry?.callingCode?.[0] || '';
            onChange({ country: ctry, phoneNumber: number, isValid: false, countyCode: callingCode, contactData: null, errorMsg: error });
            return;
        };

        if (immediate || !immediateResult.canProceedToFullValidation) {
            // Run full validation immediately (for blur, country change, etc.)
            if (immediateResult.canProceedToFullValidation) {
                validateFull(number, ctry, contactData);
            } else {
                // Send basic result for incomplete input
                const callingCode = ctry?.callingCode?.[0] || '';
                onChange({ country: ctry, phoneNumber: number, isValid: false, countyCode: callingCode, contactData: null, errorMsg: error });
            }
        } else {
            // Use debounced validation for typing
            setIsValidating(true);
            debouncedValidateFull(number, ctry, contactData);
        }
    }, [validateImmediate, validateFull, debouncedValidateFull, onChange, resetValidationStates]);

    // Handle text input changes
    const handlePhoneChange = useCallback((input: string) => {
            const sanitized = input.replace(/\D/g, ''); // accept only numbers
            setPhoneNumber(sanitized);
            if (!sanitized.trim()) {
                resetValidationStates();
                return;
            }
            // 🧭 Debounced validation to avoid lag ---
            if (inputValidationTimeout.current) clearTimeout(inputValidationTimeout.current);
            inputValidationTimeout.current = setTimeout(() => {
                if (country && countryCode === 'US') {
                    setIsFlageChange(true);
                    handleContactSelection(`+${countryCode} ${sanitized}`, {});
                } else {
                    setIsFlageChange(false);
                    validateNumber(sanitized, country, null, false);
                }
                onChangeText(sanitized, null);
            }, 100);
        },
        [country, countryCode, validateNumber, onChangeText, resetValidationStates]
    );
    // Handle country selection
    const handleCountrySelect = useCallback((selectedCountry: Country) => {
        // console.log('🌍 Country selected:', selectedCountry);

        const normalizedCountry = convertToNormalizedCountry(selectedCountry);
        if (!normalizedCountry) return;

        // Update country state
        setCountryCode(normalizedCountry.cca2 as CountryCode);
        setCountry(normalizedCountry);

        // ✅ Reset phone number and validation states
        setPhoneNumber('');
        resetValidationStates();
        if (inputValidationTimeout.current) clearTimeout(inputValidationTimeout.current);
    }, [resetValidationStates, onChange]);


    // Handle contact selection with automatic country detection
    const handleContactSelection = useCallback((contactPhoneNumber: string | undefined, contactData: any) => {
        if (!contactPhoneNumber) {
            // console.log('❌ No contact phone number provided');
            setIsContactModal(false);
            return;
        }
        setIsValidating(true);
        // console.log('📞 Contact selected:', { contactPhoneNumber, contactData });

        // Parse the contact number and detect country
        const parsedContact = parseContactNumber(contactPhoneNumber);

        // console.log('🔍 Parsed contact result:', parsedContact);

        // Update phone number
        setPhoneNumber(parsedContact.nationalNumber);
        setHasBlurred(true);

        // Update country if detected
        if (parsedContact.country && parsedContact.country.cca2 !== country?.cca2 && countryCode === 'US') {
            // console.log('🌍 Updating country to:', parsedContact.country.name);
            setCountry(parsedContact.country);
            setCountryCode(parsedContact.country.cca2 as CountryCode);
        };

        // Use the detected country or fallback to current country
        const targetCountry = parsedContact.country || country;

        // Validate with the detected/current country
        if (targetCountry) {
            let timer = null;
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => {
                validateNumber(parsedContact.nationalNumber, targetCountry, contactData, true);
            }, 10);
            return timer;
        }

        // Notify parent component
        // onChangeText(parsedContact.nationalNumber, contactData);
        setIsContactModal(false);
        contactID && resetContactNumber({ id: contactID });
    }, [parseContactNumber, country, validateNumber, onChangeText]);

    // Event handlers
    const handleFocus = useCallback(() => {
        setIsFocused(true);
    }, []);

    const handleBlur = useCallback(() => {
        setIsFocused(false);
        setHasBlurred(true);
        // if (country) {
        //     validateNumber(phoneNumber, country, null, true); // Immediate validation on blur
        // }
    }, [country, phoneNumber, validateNumber]);

    // Effects
    // useEffect(() => {
    //     fetchCountryList({ code: initialCountry });
    // }, [initialCountry, fetchCountryList, countryCode]);


    useEffect(() => {
        (async () => { await fetchInitialCountryList({ code: initialCountry }); })();
    }, [initialCountry]);



    useEffect(() => {
        if (errorMsg) setError(errorMsg);
    }, [errorMsg]);

    // Cleanup all timeouts on unmount
    useEffect(() => {
        return () => {
            if (validationTimeoutRef.current) {
                clearTimeout(validationTimeoutRef.current);
            }
            if (successTimeoutRef.current) {
                clearTimeout(successTimeoutRef.current);
            }
            if (inputValidationTimeout.current) clearTimeout(inputValidationTimeout.current);
        };
    }, []);

    // Styling
    const inputRowStyle: StyleProp<ViewStyle> = useMemo(
        () => ({
            borderWidth: error ? 2 : isFocused ? 2 : 1,
            backgroundColor: disable ? '#D9D9D9' : colors.white,
            borderColor: error ? colors.error : isFocused ? colors.primary : '#ccc',
        }),
        [error, isFocused, disable]
    );

    // console.log('@@@@@ inputRowStyle ==========>>>>>>',country, countryCode )
    return (
        <View style={styles.container}>
            <View pointerEvents={disable ? 'none' : 'auto'} style={[styles.inputRow, inputRowStyle]}>
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setIsPickerModalVisible(true)}
                    style={styles.buttonContainerStyle}
                >
                    <View style={styles.countyFlagContainer}>
                        <View pointerEvents={"none"}>
                            <Text style={styles.flagTextSty}>{country?.flag ?? "🇺🇸"}</Text>
                        </View>
                        <Icon name={"sort-down"} type={"font-awesome"} size={16} color={colors.black} style={{ bottom: 2 }} />
                    </View>
                    <Text style={styles.dialCode}>
                        +{country?.callingCode?.[0] ?? '1'}
                    </Text>
                </TouchableOpacity>

                <View style={styles.divider} />

                <TextInput
                    style={styles.input}
                    placeholder={isFocused ? '' : label}
                    keyboardType="number-pad"
                    value={phoneNumber}
                    editable={!disable}
                    onChangeText={handlePhoneChange}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    placeholderTextColor={colors.black_light2}
                    maxLength={maxLength}
                />

                {/* Show validation status with success indicator timeout */}
                {isValidating ? (
                    <ActivityIndicator size={20} color={colors.primary} />
                ) : (showSuccessIndicator && lastValidationResult?.isValid) ? (
                    <Icon size={20} name="check-circle" type="material" color={colors.success || '#4CAF50'} />
                ) : (
                    <TouchableOpacity
                        disabled={disable}
                        onPress={() => setIsContactModal(true)}
                        style={{ paddingRight: 7, alignItems: 'flex-end' }}
                    >
                        <Icon size={22} name="contacts-outline" type="material-community" color={colors.black_light2} />
                    </TouchableOpacity>
                )}
            </View>

            {((phoneNumber.length > 0 || isFocused) && label) && (
                <View style={styles.labelContainer}>
                    <Text style={styles.labelTextStyle}>
                        {label}
                        {showAsterisk && <Text style={{ color: 'red' }}> *</Text>}
                    </Text>
                </View>
            )}

            {error && (<Text style={styles.error}>{error}</Text>)}

            {/* Enhanced ContactsList with automatic country detection */}
            <ContactsList
                isVisible={isContactModal}
                onClose={() => setIsContactModal(false)}
                onChangeValues={handleContactSelection}
            />

            <CountryPickerModal
                defaultValues={country as any}
                isModalVisible={isPickerModalVisible}
                handleClose={() => setIsPickerModalVisible(false)}
                onSelectItems={handleCountrySelect as any}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginVertical: 12,
    },
    inputRow: {
        height: 55,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 8,
        borderColor: '#ccc',
        paddingHorizontal: 8,
        paddingVertical: 6,
        backgroundColor: '#fff',
    },
    dialCode: {
        color: '#000',
        fontSize: fontSize.lg,
        marginHorizontal: 5,
    },
    input: {
        flex: 1,
        fontSize: fontSize.lg,
        padding: 6,
        color: '#000',
    },
    error: {
        color: colors.error,
        fontSize: fontSize.base,
        marginTop: 5,
        marginLeft: 5,
    },
    labelContainer: {
        position: 'absolute',
        top: -6,
        left: 13,
        backgroundColor: colors.white,
        paddingHorizontal: 4,
    },
    labelTextStyle: {
        color: colors.black,
        fontSize: fontSize.xs,
        paddingHorizontal: 4,
    },
    countyFlagContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: 5,
        paddingRight: 2,
    },
    divider: {
        width: 1,
        height: '70%',
        backgroundColor: '#ccc',
        marginHorizontal: 5,
    },
    buttonContainerStyle: {
        flexDirection: 'row',
        gap: 2,
        alignItems: 'center',
    },
    flagTextSty: {
        fontSize: 25,
        marginRight: 10
    }
});

export default memo(InputCountyCodePicker);
