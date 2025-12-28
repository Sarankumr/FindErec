import React from "react";
import { StyleSheet, View, Text } from "react-native";



interface DashboardGeneralInfoProps {
    generalInfoData: any
}



const DashboardGeneralInfo: React.FC<DashboardGeneralInfoProps> = ({
    generalInfoData 
}) => {

    return (
        <View style={styles.container}>
            <View style={{ marginTop: 10 }}>
                {generalInfoData.map((item: any, index: number) => (
                    <View key={index} style={styles.rowContainer}>
                        <Text style={styles.labelText}>{item.label}</Text>
                        <Text style={styles.valueText}>{item.value}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        paddingHorizontal: 5,
    },
    rowContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
    },
    labelText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#000',
        flex: 1,
    },
    valueText: {
        fontSize: 15,
        color: '#333',
        textAlign: 'right',
        flex: 1,
    },
});

export default DashboardGeneralInfo;
