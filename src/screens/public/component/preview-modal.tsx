import React, { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import CustomModal from "../../../components/CustomModal";
import { Button, Icon } from "react-native-elements";
import CustomTable, { TableHeader, TableRow, TableText } from "../../../components/table/custom-table";
import { colors } from "../../../themes/theme";
import { CustomListAllMemberData } from "../../../api/endpoints/group-user-api/data-type";

interface PreviewTableModalProps {
    isVisible: boolean;
    listData: any;
    onCloseAction: () => void;
    onHandleSaveDetails: () => void;
    onChangeValues: (ides: any, details: any) => void;
}


const PreviewTableModal: React.FC<PreviewTableModalProps> = ({
    listData = [],
    isVisible = false,
    onCloseAction = () => { },
    onChangeValues = () => { },
    onHandleSaveDetails = () => { }
}) => {

    const [page, setPage] = React.useState(1);
    const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
    const [selectedMemberDetails, setSelectedMemberDetails] = useState<any>(null);
    const [filterMemberList, setFilterMemberList] = React.useState<TableRow[]>([]);

    const AddCustomTableHead = useMemo<TableHeader[]>(() => [
        {
            id: 1,
            title: 'Select',
            key: 'student',
            renderCell: (rowData: TableRow, index: number) => (
                <Pressable
                    style={{ paddingVertical: 5 }}
                    onPress={() => handleSelect(rowData.id, rowData.other_data)}
                >
                    <Icon
                        size={25}
                        type={'material-community'}
                        color={selectedIndices.includes(rowData.id) ? colors.primary : colors.black_light2}
                        name={selectedIndices.includes(rowData.id) ? 'checkbox-marked' : 'checkbox-blank-outline'}
                    />
                </Pressable>
            ),
        },
        {
            id: 2,
            title: 'Member Name',
            key: 'm-name',
            renderCell: (rowData: TableRow, index: number) => {
                const rowCell = rowData.rowValues[1];
                return (
                    <Pressable onPress={() => { }} style={{ width: '100%' }}>
                        <TableText style={[styles.rowTextStyle, { color: selectedIndices.includes(rowData.id) ? colors.primary : '#0279ff' }]} numberOfLines={1}>{String(rowCell)}</TableText>
                    </Pressable>
                );
            },
        },
        { id: 3, title: 'Co-Member Name', key: 'cm-name' },
    ], [selectedMemberDetails, selectedIndices]);



    const handleSelect = (id: number, member: CustomListAllMemberData) => {
        setSelectedIndices((prev) => {
            if (prev.includes(id)) {
                setSelectedMemberDetails((prevMembers) => prevMembers.filter((m) => m.member_id !== id));
                return prev.filter((i) => i !== id);
            } else {
                setSelectedMemberDetails((prevMembers) => [...prevMembers, member]);
                return [...prev, id];
            }
        });
    };

    
    useEffect(() => {
        const formattedResponse = listData.map((item, index) => {
            const fullName = `${item.m_first_name ?? ''} ${item.m_last_name ?? ''}`.trim();
            return {
                id: index + 1,
                other_data: item,
                rowValues: ['action', fullName, item.member_id],
            };
        });
    
        if (isVisible) {
            const allIndices = formattedResponse.map((item) => item.id);
            const allMembers = formattedResponse.map((item) => item.other_data);
            setSelectedIndices(allIndices);
            setSelectedMemberDetails(allMembers);
            setFilterMemberList(formattedResponse);
        }
    }, [isVisible, listData]);


    return (
        <CustomModal
            visible={isVisible}
            onClose={() => { onCloseAction?.() }}
        >
            <View style={styles.container}>
                <View style={styles.titleHeaderStyle}>
                    <Text style={styles.title}>Preview Table</Text>
                    <Pressable onPress={() => onCloseAction?.()}>
                        <Icon name="closecircle" type={"antdesign"} size={20} color="#000" />
                    </Pressable>
                </View>
                <ScrollView>
                    <View style={{ marginTop: 5 }}>
                        <CustomTable
                            totalPageCount={10}
                            tableHead={AddCustomTableHead}
                            tableData={filterMemberList}
                            hidePagination={false}
                            onPageChange={(page) => { setPage(page); }}
                            currentPage={page}
                            onRowPress={(row, index) => { }}
                            onCellPress={(cell, row, col) => {
                                // console.log(`Cell pressed at row ${row}, col ${col} with value: ${cell}`);
                            }}
                        />
                    </View>
                    <View style={styles.btnMainContainer}>
                        <Button
                            title="Back"
                            onPress={() => { onCloseAction?.() }}
                            buttonStyle={styles.outlineButtonStyle}
                            titleStyle={styles.outlineBtnTitleStyle}
                            containerStyle={styles.buttonContainerStyle}
                        />
                        <Button
                            title="Save Details"
                            onPress={() => { 
                                onHandleSaveDetails?.();
                                onChangeValues?.(selectedIndices, selectedMemberDetails);
                                onCloseAction?.() 
                             }}
                            buttonStyle={[styles.buttonStyle]}
                            titleStyle={{ fontSize: 16, fontWeight: 'bold' }}
                            containerStyle={styles.buttonContainerStyle}
                        />
                    </View>
                </ScrollView>
            </View>
        </CustomModal>
    );
}

const styles = StyleSheet.create({
    container: {
    },
    titleHeaderStyle: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 5,
        alignContent: 'center',
        justifyContent: 'space-between',
        marginBottom: 20
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
    },
    text: {
        fontSize: 16,
        color: '#333',
    },
    rowTextStyle: {
        textDecorationLine: 'underline',
        color: colors.primary,
        textDecorationStyle: 'solid',
        fontSize: 13,
        fontWeight: 'bold',
        paddingHorizontal: 15,
        width: '100%',
        textAlign: 'left',
    },
    btnMainContainer: {
        flexDirection: 'row',
        gap: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 10
    },
    buttonContainerStyle: {
        width: '40%',
    },
    buttonStyle: {
        // flex: 1,
        borderWidth: 1,
        borderRadius: 10,
        borderColor: colors.primary,
        backgroundColor: colors.primary
    },
    outlineButtonStyle: {
        // flex: 1,
        borderWidth: 1,
        borderRadius: 10,
        borderColor: colors.black,
        backgroundColor: colors.white,
    },
    outlineBtnTitleStyle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
    },
});

export default PreviewTableModal;