import React from "react";
import { Image, StyleSheet, View } from "react-native";
import GradientBackground from "../../../components/GradientBackground";
import CustomText from "../../../components/CustomText";
import { colors } from "../../../themes/theme";
import MainCustomButton from "../../../components/mainButtonComponents/MainCustomButton";


interface DashboardBannerCardProps {
    bannerData: {
        title: string;
        detail: string
    }
}

const DashboardBannerCard: React.FC<DashboardBannerCardProps> = ({
    bannerData
}) => {

    const ImageSrc = require('../../../assets/images/circle_pattern.png');
    return (
        <View style={style.container}>
            <View style={{ flexDirection: 'row' }}>
                <View style={{ flex: 1, justifyContent: 'center',  padding: 10 }}>
                    <CustomText
                        text={bannerData.title}
                        color={colors.white}
                        fontSize={16}
                        fontWeight={'bold'}
                    />
                    <CustomText fontWeight={'300'} fontSize={12} style={{marginTop: 5}}text={bannerData.detail} color={colors.white} />
                    <MainCustomButton
                        onPress={() => null}
                        title={"Know More"}
                        backgroundColor={colors.white}
                        textColor={colors.primary}
                        style={style.knowBtnStyle}
                    />
                </View>
                <View style={style.circleBannerImageContStyle}>
                    <Image source={ImageSrc} style={style.circleBannerImageStyle} />
                </View>
            </View>
        </View>
    )
}



const style = StyleSheet.create({
    container: {
        width: '100%',
        padding: 5,
        borderRadius: 15,
        backgroundColor: '#65001A',
        height: 150,
    },
    knowBtnStyle: {
        width: 110,
        paddingHorizontal: 0,
        paddingVertical: 5,
        marginTop: 20,
    },
    circleBannerImageStyle: {
        width: 100,
        height: 100,
        resizeMode: 'contain'
    },
    circleBannerImageContStyle: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    containervalue: {
    },
    divider: {
        height: 1,
        backgroundColor: '#555',
        marginBottom: 10,
    },
});

export default DashboardBannerCard;