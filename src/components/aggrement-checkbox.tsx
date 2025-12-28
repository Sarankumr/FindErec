// components/AgreementCheckbox.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle, Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicon from 'react-native-vector-icons/Ionicons';
import CustomModal from './CustomModal'; // adjust import path
import CustomText from './CustomText'; // adjust import path
import { colors, fontSize } from '../themes/theme';
import { API_URLS } from '../utils/apiUrls';
import LottieView from 'lottie-react-native';
import { IMAGES } from '../assets';


interface AgreementLink {
    text: string;
    type: 'tc' | 'pp' | 'disclaimer';
}

interface AgreementCheckboxProps {
    checked: boolean;
    onToggle: (checked: boolean) => void;
    agreementText: string;
    links: AgreementLink[];
    separator?: string;
    lastSeparator?: string;
    disabled?: boolean;
    baseUrl?: string;
    containerStyle?: ViewStyle;
    textStyle?: TextStyle;
    linkStyle?: TextStyle;
}

const AgreementCheckbox: React.FC<AgreementCheckboxProps> = ({
    checked,
    onToggle,
    agreementText,
    links,
    separator = ', ',
    lastSeparator = ' and ',
    disabled = false,
    baseUrl = API_URLS.PDF_BASE_URL,
    containerStyle,
    textStyle,
    linkStyle,
}) => {


    const [isModalVisible, setIsModalVisible] = useState(false);
    const [modalType, setModalType] = useState<'tc' | 'pp' | 'disclaimer' | null>(null);

    const openModal = async (type: 'tc' | 'pp' | 'disclaimer') => {
        setModalType(type);
        const findeMatchUrl = await getModalUrl();
        Linking.openURL(findeMatchUrl)
        // setIsModalVisible(true);
    };

    const closeModal = () => {
        setIsModalVisible(false);
        setModalType(null);
    };

    const getModalTitle = () => {
        switch (modalType) {
            case 'pp':
                return 'Privacy Policy';
            case 'tc':
                return 'Terms of Service';
            case 'disclaimer':
                return 'eREC Disclaimer';
            default:
                return '';
        }
    };

    const getModalUrl = () => {
        switch (modalType) {
            case 'pp':
                return `${baseUrl}privacy-policy`;
            case 'tc':
                return `${baseUrl}terms-and-conditions`;
            case 'disclaimer':
                return `${baseUrl}disclaimer`;
            default:
                return `${baseUrl}privacy-policy`;
        }
        
    };

    const renderLinks = () => {
        return links.map((link, index) => {
            const isLast = index === links.length - 1;
            const isSecondToLast = index === links.length - 2;

            return (
                <React.Fragment key={link.type}>
                    <Text
                        style={[styles.linkText, linkStyle]}
                        onPress={() => openModal(link.type)}>
                        {link.text}
                    </Text>
                    {!isLast && (
                        <Text style={[styles.agreementText, textStyle]}>
                            {isSecondToLast ? lastSeparator : separator}
                        </Text>
                    )}
                </React.Fragment>
            );
        });
    };

    return (
        <View>
            <View style={[styles.agreementContainer, containerStyle]}>
                <TouchableOpacity
                    onPress={() => onToggle(!checked)}
                    style={styles.checkbox}
                    disabled={disabled}>
                    <MaterialIcons
                        name={checked ? 'check-box' : 'check-box-outline-blank'}
                        size={24}
                        color={checked ? colors.primary : colors.black_light2}
                    />
                </TouchableOpacity>

                <Text style={[styles.agreementText, textStyle]}>
                    {agreementText}{' '}
                    {renderLinks()}
                </Text>
            </View>

            <CustomModal height="80%" visible={isModalVisible} onClose={closeModal}>
                <View style={styles.modalHeader}>
                    <CustomText
                        text={getModalTitle()}
                        color={colors.primary}
                        fontSize={fontSize.lg}
                        fontWeight="bold"
                    />
                    <TouchableOpacity onPress={closeModal}>
                        <Ionicon name="close-circle" size={22} color={colors.black} />
                    </TouchableOpacity>
                </View>
                <View style={styles.webViewContainer}>
                    <WebView
                        source={{ uri: getModalUrl() }}
                        style={styles.webView}
                        scalesPageToFit={true}
                        startInLoadingState={true}
                        renderLoading={() => (
                            <View style={styles.loadingContainer}>
                                <LottieView
                                    source={IMAGES.LoadingSpinner}
                                    style={{ width: 40, height: 40 }}
                                    autoPlay
                                    loop
                                />
                            </View>
                        )}
                    />
                </View>
            </CustomModal>
        </View>
    );
};

const styles = StyleSheet.create({
    agreementContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginVertical: 10,
    },
    checkbox: {
        marginRight: 8,
        marginTop: 2,
    },
    agreementText: {
        flex: 1,
        fontSize: 14,
        color: colors.black,
        lineHeight: 20,
    },
    linkText: {
        fontSize: 15,
        color: colors.primary,
        textDecorationLine: 'underline',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    webViewContainer: {
        flex: 1,
        borderRadius: 10,
        borderColor: colors.black_light,
        borderWidth: 1,
        overflow: 'hidden',
    },
    webView: {
        flex: 1,
    },
    loadingContainer: {
        flex: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        fontSize: 16,
        color: colors.black_light,
    },
});

export default AgreementCheckbox;
