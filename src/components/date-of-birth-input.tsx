// components/DateOfBirthInput.tsx
import React, { useState } from 'react';
import moment from 'moment';
import DatePicker from 'react-native-date-picker';
import FloatingLabelInput from './FloatingLabelInput';
import { TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { t } from 'i18next';

interface DateOfBirthInputProps {
    label: string;
    value: string;
    onDateChange: (formattedDate: string, age: string) => void;
    onBlur: (e: any) => void;
    error?: string | undefined | null;
    touched?: boolean;
    editable?: boolean;
    backgroundColor?: string;
    showAsterisk?: boolean;
    minAge?: number;
    maxAge?: number;
}

const DateOfBirthInput: React.FC<DateOfBirthInputProps> = ({
    label,
    value,
    onDateChange,
    onBlur,
    error,
    touched,
    editable = true,
    backgroundColor = 'white',
    showAsterisk = true,
    minAge = 18,
    maxAge = 100,
}) => {
    const [openDate, setOpenDate] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date>(
        new Date(new Date().getFullYear() - minAge, new Date().getMonth(), new Date().getDate())
    );

    const handleTextChange = (text: string) => {
        const digitsOnly = text.replace(/\D/g, '');
        let formatted = digitsOnly;

        // Format as MM-DD-YYYY
        if (digitsOnly.length >= 3 && digitsOnly.length <= 4) {
            formatted = `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(2)}`;
        } else if (digitsOnly.length >= 5) {
            formatted = `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(2, 4)}-${digitsOnly.slice(4, 8)}`;
        }

        // Validate complete date
        if (formatted.length === 10) {
            let [mm, dd, yyyy] = formatted.split('-');

            // Handle 2-digit year
            if (parseInt(yyyy) < 100) {
                yyyy = (2000 + parseInt(yyyy)).toString();
                formatted = `${mm}-${dd}-${yyyy}`;
            }

            const parsed = moment(formatted, 'MM-DD-YYYY', true);

            if (parsed.isValid()) {
                const age = moment().diff(parsed, 'years');

                // Enforce age limits
                if (age >= minAge && age <= maxAge) {
                    onDateChange(formatted, age.toString());
                    return;
                }
            }
        }

        // For incomplete or invalid dates, clear age
        onDateChange(formatted, '');
    };

    const handleDatePickerConfirm = (pickedDate: Date) => {
        const formattedDate = moment(pickedDate).format('MM-DD-YYYY');
        const age = moment().diff(moment(pickedDate), 'years');

        setOpenDate(false);
        setSelectedDate(pickedDate);
        onDateChange(formattedDate, age.toString());
    };

    const getMaximumDate = () => {
        return new Date(
            new Date().getFullYear() - minAge,
            new Date().getMonth(),
            new Date().getDate()
        );
    };

    const getMinimumDate = () => {
        return new Date(
            new Date().getFullYear() - maxAge,
            new Date().getMonth(),
            new Date().getDate()
        );
    };

    const getDatePickerDate = () => {
        if (value && moment(value, 'MM-DD-YYYY', true).isValid()) {
            return new Date(moment(value, 'MM-DD-YYYY').toISOString());
        }
        return selectedDate;
    };

    return (
        <View 
            pointerEvents={!editable ? 'none' : 'auto'}
            style={{ paddingHorizontal: 0 }}
        >
            <TouchableOpacity disabled={!editable} onPress={() => { setOpenDate(true); }}>
                <View pointerEvents={'none'}>
                    <FloatingLabelInput
                        label={label}
                        onChangeText={handleTextChange}
                        onBlur={onBlur}
                        value={value || ''}
                        showAsterisk={showAsterisk}
                        icon="calendar-blank-outline"
                        iconColor="#808080"
                        keyboardType="numeric"
                        maxLength={10}
                        onPressIcon={() => setOpenDate(true)}
                        error={error ?? undefined}
                        backgroundColor={backgroundColor}
                    />
                </View>
            </TouchableOpacity>

            <DatePicker
                modal
                maximumDate={getMaximumDate()}
                minimumDate={getMinimumDate()}
                open={openDate}
                date={getDatePickerDate()}
                mode="date"
                onConfirm={handleDatePickerConfirm}
                onCancel={() => setOpenDate(false)}
            />
        </View>
    );
};

export default DateOfBirthInput;
