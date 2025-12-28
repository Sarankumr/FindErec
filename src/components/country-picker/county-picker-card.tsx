import React from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { colors, fontSize } from "../../themes/theme";
import { ICountry } from "react-native-country-select";

export type CountryItem = ICountry;

interface CountryPickerCardProps {
    isSelected?: boolean;
    data: ICountry;
}

const CountryPickerCard: React.FC<CountryPickerCardProps> = ({
    isSelected = false,
    data,
}) => {
    if (!data) return null;
    return (
        <View style={[styles.container, isSelected && styles.selectedContainer]}>
            <View style={styles.flagContainer} pointerEvents="none">
                <Text style={styles.flagTextSty}>{data?.flag}</Text>
            </View>
            <Text style={[styles.countryName, { color: isSelected ? colors.white : colors.black }]}>{data?.name?.common}</Text>
            <Text style={[styles.dialCode, { color: isSelected ? colors.white : colors.black }]}>{data?.idd?.root}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 15,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        marginHorizontal: 10,
        borderBottomColor: colors.black,
    },
    selectedContainer: {
        backgroundColor: colors.primary,
        borderBottomWidth: 0,
        borderRadius: 10
    },
    flagContainer: {
        marginRight: 12,
        justifyContent: "center",
        alignItems: "center",
    },
    countryName: {
        flex: 1,
        fontSize: fontSize.lgPlus,
        color: colors.black,
        fontWeight: "500",
    },
    dialCode: {
        fontSize: fontSize.lgPlus,
        color: colors.black,
        marginLeft: 10,
        fontWeight: "500",
    },
    flagTextSty: {
        fontSize: 25,
        opacity: 1
    }
});

export default CountryPickerCard;
