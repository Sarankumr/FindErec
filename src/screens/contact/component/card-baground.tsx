import React, { useState, useEffect, useRef } from 'react';
import { Dimensions, ImageBackground, Platform, ScrollView, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { IMAGES } from '../../../assets';



export interface CardBagroundProps {
    children: React.ReactNode;
}


const CardBaground: React.FC<CardBagroundProps> = ({
    children,
}) => {

    const viewRef = useRef<View>(null);
    return (
        <View style={styles.container}>
            <ImageBackground 
                source={IMAGES.Logo} 
                style={StyleSheet.absoluteFill} // Full screen
                // style={styles.imageStyle}
                imageStyle={styles.imageInnerStyle}
            >
                <View style={{ flex: 1 }}>
                    <View style={styles.childenContainer} ref={viewRef}>
                        {children}  
                    </View>
                </View>
            </ImageBackground>
        </View>
    )
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    imageInnerStyle: {
        flex: 1,
        opacity: 0.5,
        width: '100%',
        height: '100%',
        resizeMode: 'contain',
    },
    childenContainer: {
        flex: 1,
        // padding: 15,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    }
});

export default CardBaground;