import React from 'react';
import { Dimensions, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { Button, Icon, ListItem } from 'react-native-elements';
import { colors, fontSize } from '../../../themes/theme';
import { checkAndRemoveSpecialCaracter } from '../../../utils/utils';

export interface ContactRefetchCardProps {
    data: any;
    index: number;
    isLast: boolean;
    onListIndex: {
        index: number | null;
        buttonType: 'cancel' | 'update';
    };
    isLoading: boolean;
    contactChanges: any[];
    onCancelBtnPress?: (id: number, index: number, data: any) => void;
    onUpdateBtnPress?: (id: number, index: number, data: any) => void;
}


const ContactRefetchCard: React.FC<ContactRefetchCardProps> = ({
    data = { },
    index,
    onListIndex = { index: null, buttonType: '' },
    isLoading,
    contactChanges,
    onCancelBtnPress = () => { },
    onUpdateBtnPress = () => { },
}) => {

    const isLast = index === contactChanges?.length - 1;
    const iconName = data?.memberType === 'Member' ? 'account-outline' : 'account-group';
    const userName = data?.fullName ?? '';

    const checkNewnumber = data?.newNumber === null ? '' : data?.newNumber;

    const isEmergencyContactUserName = `${data?.otherData?.emergencyContactData?.first_name ?? ''} ${data?.otherData?.emergencyContactData?.last_name ?? ''}`.trim();
    const emergencyContactType = data?.otherData?.emergencyContactData?.type ?? '';

    const checkNumberList = !data?.newNumber?.length;
    const oldNumCountyCode = data?.otherData?.selectedContact?.selectedCountyDetails?.cca2 ?? data?.otherData?.countryDetails?.idd?.cca2;
    const selectedCounrtyCode = data?.otherData?.selectedContact?.selectedCountyDetails?.idd?.root ?? data?.selectedCountyDetails?.idd?.root ?? data?.otherData?.countryDetails?.idd?.root;
    const { cleanedNumber: formattedNumber } = checkAndRemoveSpecialCaracter(String(data?.newNumber), selectedCounrtyCode)
    const { cleanedNumber: oldFormattedNumber } = checkAndRemoveSpecialCaracter(String(data?.oldNumber), selectedCounrtyCode)

    return (
        // @ts-ignore 
        <View style={styles.innerContainerStyle(isLast)}>
            <View style={styles.accordienTextStyl}>
                <Icon name={iconName} type={"material-community"} color={"#AD113A"} size={25} />
                <Text style={styles.memberTypeTextStyle}>
                    {data?.memberType} {emergencyContactType ? `( ${emergencyContactType ? emergencyContactType.charAt(0).toUpperCase() + emergencyContactType.slice(1) : ''} )` : ''} - {data.contactType}
                </Text>
            </View>
            {/* @ts-ignore */}
            <View style={styles.cardContainerStyle(true)}>
                <Text style={styles.FiledNameTextStyle}>Field:
                    <Text style={{ color: colors.black }}>{' '}{data.otherData?.emergencyContactLabel ?? data.label}</Text>
                </Text>
                <Text style={styles.NametextStyle} numberOfLines={1} ellipsizeMode={'tail'}>
                    <Text style={{ color: colors.black_light2a }}>Name: </Text>{userName}</Text>
                {isEmergencyContactUserName && (
                    <Text style={styles.emergancyContactNameTextStyle} numberOfLines={1} ellipsizeMode={'tail'}>
                        <Text style={{ color: colors.black_light2a }}>
                            Emergency Contact: 
                        </Text>
                        {' '}{isEmergencyContactUserName}
                    </Text>
                )}
                <ListItem containerStyle={{ padding: 5 }}>
                    <View style={styles.valuesNumberContStyle}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.lableTextStyle}>Old Number:</Text>
                            {/* <Text style={styles.oldNumberTextStyle}>{formatEnteredPhoneNumber(data.oldNumber)}</Text> */}
                            <Text style={styles.oldNumberTextStyle}>{selectedCounrtyCode + ' ' +oldFormattedNumber}</Text>
                        </View>
                        <View style={{ flex: 0.4, justifyContent: 'center', alignItems: 'center' }}>
                            <Icon name={"swap"} type={"antdesign"} color={"#AD113A"} size={30} />
                        </View>
                        <View style={{ flex: 1, alignItems: 'flex-end' }}>
                            <Text style={styles.lableTextStyle}>New Number:</Text>
                            {/* <Text style={styles.numberTextStyle(!checkNumberList)}>{!checkNewnumber ? '' : formatEnteredPhoneNumber(data.newNumber)}</Text> */}
                            {/* <Text style={styles.numberTextStyle(!checkNumberList)}>{!checkNewnumber ? '' : formatPhoneNumberByCountry(formattedNumber, oldNumCountyCode)}</Text>  */}
                            {/* @ts-ignore */}
                            <Text style={styles.numberTextStyle(!checkNumberList)}>{!checkNewnumber ? '' : selectedCounrtyCode + ' ' + formattedNumber}</Text> 
                        </View>
                    </View>
                </ListItem>
                {!checkNewnumber && (
                    <View style={styles.errorMsgContainer}>
                        <Text style={styles.errorMsgTextStyle}>{"We couldn't find the contact. It may have been removed from the list. Please add it again."}</Text>
                    </View>
                )}
                {/* {checkNumberList && (
                    <View style={styles.errorMsgContainer}>
                        <Text style={styles.errorMsgTextStyle}>
                            {"The phone number you entered is invalid. Please update it to a valid 10-digit number."}
                        </Text>
                    </View>
                )} */}
                <View style={styles.btnContainer}>
                    <View style={{ flex: 1 }}>
                        <Button
                            title={!checkNewnumber ? 'Remove' : 'Cancel'}
                            // @ts-ignore
                            titleStyle={styles.cancelBtnTextStyle(!checkNewnumber)}
                            // @ts-ignore
                            buttonStyle={styles.canelBtnContainerStyle(!checkNewnumber)}
                            onPress={() => { onCancelBtnPress(data, index, data); }}
                            loading={onListIndex?.index === index && isLoading && onListIndex?.buttonType === 'cancel'}
                            loadingProps={{
                                color: !checkNewnumber ? 'red' : colors.primary,
                                size: 20
                            }}
                        />
                    </View>
                    {checkNewnumber && (
                        <View style={{ flex: 1 }}>
                            <Button
                                title={"Update"}
                                titleStyle={styles.updateBtnTextStyle}
                                buttonStyle={styles.updateBtnContainerStyle}
                                onPress={() => { onUpdateBtnPress(data, index, data); }}
                                loadingProps={{
                                    color: colors.white,
                                    size: 20
                                }}
                                disabled={checkNumberList ? true : false}
                                disabledTitleStyle={{ color: colors.black }}
                                disabledStyle={styles.updateDisabledBtnContainerStyle}
                                loading={onListIndex?.index === index && isLoading && onListIndex?.buttonType === 'update'}
                            />
                        </View>
                    )}
                </View>
            </View>
        </View>
    );

}



const styles = StyleSheet.create({
    container: {
        paddingTop: 10,
        paddingHorizontal: 20,
    },
    titleTextStyle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        marginBottom: 15,
        textAlign: 'center',
    },
    // @ts-ignore
    innerContainerStyle: (isLast: boolean) => {
        return {
            flex: 1,
            marginBottom: isLast ? 0 : 20,
            borderBottomWidth: isLast ? 0 : 1,
            borderBottomColor: colors.black_light2a,
        } as ViewStyle;
    },
    memberTypeTextStyle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.black,
        marginTop: 3,
        flex: 1
    },
    accordienTextStyl: {
        marginBottom: 5,
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center',
        // flex: 1
    },
    lableTextStyle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: colors.black_light2a,
        marginRight: 10,
    },
    // @ts-ignore
    numberTextStyle: (isValid: boolean) => ({
        fontSize: 15,
        fontWeight: 'bold',
        color: isValid ? colors.black : 'red',
        flex: 1,
    } as TextStyle),
    oldNumberTextStyle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: colors.black,
        flex: 1,
    },
    updateBtnContainerStyle: {
        backgroundColor: colors.primary,
        flex: 1,
        borderWidth: 1,
        borderColor: colors.primary,
        height: 50,
        borderRadius: 10,
        overflow: 'hidden',
    },
    // @ts-ignore
    canelBtnContainerStyle: (isCancel: boolean) => {
        return {
            backgroundColor: colors.white,
            flex: 1,
            borderWidth: 1,
            borderColor: isCancel ? 'red' : colors.primary,
            height: 50,
            borderRadius: 10,
            overflow: 'hidden',
            marginLeft: 10
        } as ViewStyle
    },
    updateBtnTextStyle: {
        color: colors.white,
        fontWeight: '600',
        fontSize: 15,
    },
    // @ts-ignore
    cancelBtnTextStyle: (isCancel: boolean) => {
        return {
            color: isCancel ? 'red' : colors.black,
            fontWeight: '600',
            fontSize: 15,
        } as TextStyle
    },
    contactTextStyle: {
        color: colors.primary,
        fontWeight: 'bold',
        fontSize: 15,
        marginHorizontal: 5,
        marginVertical: 10,
    },
    NametextStyle: {
        color: colors.black,
        fontWeight: 'bold',
        fontSize: 16,
        marginHorizontal: 5,
        marginVertical: 10,
        textTransform: 'capitalize',
    },
    emergancyContactNameTextStyle: {
        color: colors.black,
        fontWeight: 'bold',
        fontSize: 16,
        marginHorizontal: 5,
        marginTop: 0,
        marginBottom: 10,
        textTransform: 'capitalize',
    },
    // @ts-ignore
    cardContainerStyle: (isLast: boolean): ViewStyle => {
        return {
            borderBottomWidth: isLast ? 0 : 1,
            marginBottom: 20,
            marginTop: 10,
            borderBottomColor: colors.black_light2a,
        };
    },
    FiledNameTextStyle: {
        color: colors.black_light2a,
        fontWeight: 'bold',
        fontSize: 17,
        marginHorizontal: 5,
        textTransform: 'capitalize',
    },
    valuesNumberContStyle: {
        flex: 1,
        flexDirection: 'row',
        gap: 10,
    },
    loadingContainerStyle: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 20,
    },
    loadingContectTextStyle: {
        color: colors.black_light2a,
        fontWeight: 'bold',
        fontSize: 17,
        marginVertical: 5,
        marginHorizontal: 5,
        marginBottom: 30,
        fontStyle: 'italic',
    },
    lottieViewStyle: {
        width: 50,
        height: 50,
        marginBottom: 20,
    },
    noChangesContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        height: Dimensions.get('window').height * 0.25,
    },
    noChangesText: {
        fontSize: 18,
        marginTop: 20,
        marginVertical: 5,
        marginHorizontal: 5,
        marginBottom: 30,
        fontStyle: 'italic',
        fontWeight: '500',
        color: colors.black_light,
    },
    btnContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 10,
        marginRight: 10,
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: colors.black_light2a,
        marginBottom: 20,
    },
    logoStyle: {
        width: 40,
        height: 40,
        resizeMode: 'contain',
        bottom: 10
    },
    errorMsgContainer: {
        // flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorMsgTextStyle: {
        fontSize: fontSize.base,
        color: 'red',
        textAlign: 'center',
        fontWeight: '400',
        fontStyle: 'italic',
        padding: 10,
        paddingTop: 15
    },
    updateDisabledBtnContainerStyle: {
        borderColor: 'transparent',
    },
});

export default ContactRefetchCard;