import React, { useRef } from "react";
import { View, Modal, StyleSheet, Text, TouchableOpacity, Dimensions, Platform, Alert, StatusBar } from "react-native";
// import ViewShot from "react-native-view-shot";
import RNFS from "react-native-fs";
import Share from "react-native-share";
// import XLSX from "xlsx";
import CustomTable, { TableHeader, TableRow } from "./custom-table";
import { SafeAreaView } from "react-native";

const { width, height } = Dimensions.get("window");

interface FullScreenTableModalProps {
    visible: boolean;
    onClose: () => void;
    tableData: TableRow[];
    tableHead: TableHeader[];
    hideFullScreen?: boolean;
    hideSearchBar?: boolean;
}

const FullScreenTableModal: React.FC<FullScreenTableModalProps> = ({
    visible = false,
    onClose = () => { },
    tableData = [],
    tableHead = [],
    hideFullScreen = false,
    hideSearchBar = false,
}) => {



    const viewShotRef = useRef(null);
    const handleScreenshotShare = async () => {
        try {
            const uri = await viewShotRef.current?.capture?.();
            if (uri) {
                await Share.open({
                    url: Platform.OS === 'android' ? `file://${uri}` : uri,
                    type: "image/png",
                    title: "Share Table Screenshot"
                });
            }
        } catch (error) {
            Alert.alert("Error", "Failed to share screenshot");
        }
    };

    const handleExcelExport = async () => {
        // try {
        //   const wsData = [
        //     tableHead.map(h => h.title),
        //     ...tableData.map(row =>
        //       row.rowValues.map(cell =>
        //         typeof cell === "object" ? cell?.value ?? "-" : cell
        //       )
        //     )
        //   ];

        //   const ws = XLSX.utils.aoa_to_sheet(wsData);
        //   const wb = XLSX.utils.book_new();
        //   XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

        //   const wbout = XLSX.write(wb, { type: "binary", bookType: "xlsx" });
        //   const path = `${RNFS.DocumentDirectoryPath}/table_data_${Date.now()}.xlsx`;

        //   await RNFS.writeFile(path, wbout, "ascii");

        //   await Share.open({
        //     url: Platform.OS === "android" ? `file://${path}` : path,
        //     type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        //     title: "Share Excel File"
        //   });
        // } catch (error) {
        //   Alert.alert("Error", "Failed to export Excel");
        // }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            supportedOrientations={['landscape', 'portrait']}
            onRequestClose={onClose}
        >
            <View style={styles.safeArea}>
                <StatusBar
                    backgroundColor="#AD113A"
                    barStyle="light-content"
                    translucent={false}
                />
                <View style={styles.container}>
                    {/* <ViewShot ref={viewShotRef} options={{ format: "png", quality: 0.9 }}> */}
                    <View style={{ marginTop: 20, flex: 1 }}>
                        <CustomTable
                            tableHead={tableHead}
                            tableData={tableData}
                            hidePagination
                            hideSearchBar
                            hideFullScreen
                        />
                    </View>
                    {/* </ViewShot> */}
                    <View style={styles.actions}>
                        <TouchableOpacity onPress={handleScreenshotShare} style={styles.button}>
                            <Text style={styles.buttonText}>Share Screenshot</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleExcelExport} style={styles.button}>
                            <Text style={styles.buttonText}>Export to Excel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={onClose} style={styles.button}>
                            <Text style={styles.buttonText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#fff",
        paddingHorizontal: 10,
        justifyContent: "flex-start",
    },
    container: {
        flex: 1,
        backgroundColor: "#fff",
        paddingHorizontal: 10,
        justifyContent: "flex-start",
        // flexDirection: 'row-reverse',
    },
    actions: {
        flex: 1,
        alignItems: 'flex-end',
        flexDirection: "row",
        justifyContent: "space-around",
        marginVertical: 10
    },
    button: {
        backgroundColor: "#AD113A",
        padding: 10,
        borderRadius: 6,
    },
    buttonText: {
        color: "#fff",
        fontWeight: "bold"
    }
});

export default FullScreenTableModal;
