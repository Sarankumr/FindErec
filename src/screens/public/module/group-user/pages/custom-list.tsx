import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Pressable, Platform, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import LottieView from 'lottie-react-native';
import { Icon } from 'react-native-elements';
import { useToast } from '../../../../../contexts/ToastContext';
import { TableHeader, TableRow, TableText } from '../../../../../components/table/custom-table';
import { GroupCustomListResponse } from '../../../../../api/endpoints/group-user-api/data-type';
import { MemberListApiParams } from '../../../../../api/endpoints/public-api/data-type';
import { RootState } from '../../../../../store/store';
import { useDeleteCustomListApiMutation, useGetCustomListApiQuery } from '../../../../../api/endpoints/group-user-api/custom-list-api';
import { IMAGES } from '../../../../../assets';
import { colors } from '../../../../../themes/theme';
import GradientBackground from '../../../../../components/GradientBackground';
import CustomText from '../../../../../components/CustomText';
import ErecMemberListDetails from '../../../../school/component/erec-member-list';
import MainCustomButton from '../../../../../components/mainButtonComponents/MainCustomButton';
import { Modal } from '../../../../homeScreens/component/CustomAlert';
import LoaderComponent from '../../../../../components/LoaderComponent';
import { statusBarHeight } from '../../../../../utils/utils';


const CustomList: React.FC = () => {

    const navigation = useNavigation();
    const { showToast } = useToast();

    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [filterListData, setFilterListData] = useState<TableRow[]>([]);
    const [onSelectedIndex, setOnSelectedIndex] = useState<number | null>(null);
    const [selectedMemberDetails, setSelectedMemberDetails] = useState<GroupCustomListResponse[]>();
    const [filter, setFilter] = useState<MemberListApiParams['filtervalue']>('FilterStudent');

    const dashboardData = useSelector((state: RootState) => state.groupAdmin.groupDashboard);

    // Check if refID and companyID are available before making the API call
    const [deleteCustomList, { isSuccess: deleteIsLoading, error }] = useDeleteCustomListApiMutation();
    const { data, isLoading, isSuccess, isFetching, error: listerror, refetch } = useGetCustomListApiQuery(null, {
        refetchOnFocus: true,
        refetchOnReconnect: true,
        continuePreviousData: true,
        refetchOnMountOrArgChange: true,
    });


    useFocusEffect(
        useCallback(() => {
            refetch(); 
        }, [refetch])
    );

    useEffect(() => {
        if (isSuccess) {
            const formateResponce = data.data.customList?.map((item, index) => {
                const userName = `${item.list_name}`
                return {
                    id: index + 1,
                    other_data: item,
                    rowValues: [userName, 'action'],
                };
            })
            setFilterListData(formateResponce);
        }
    }, [isSuccess, data]);


    const handleDelete = async () => {
        try {
            setDeleteModalVisible(false);
            const ApiBody = { list_id: selectedMemberDetails.list_id }
            const deleteResponce = await deleteCustomList(ApiBody.list_id).unwrap();
            if (deleteResponce.status === 'success') {
                const removeData = filterListData.filter((item) => item.other_data.list_id !== selectedMemberDetails.list_id);
                setFilterListData(removeData);
                const successMsg = deleteResponce?.message ?? 'Member deleted successfully';
                showToast({ type: 'success', message: successMsg });
                setSelectedMemberDetails([]);
            } else {
                const errorMessage = deleteResponce?.message ?? 'Failed to delete member';
                setSelectedMemberDetails([]);
                showToast({ type: 'error', message: errorMessage });
            }
        }
        catch (error) {
            console.error('Error deleting member:', error);
            setDeleteModalVisible(false);
            showToast({ type: 'error', message: 'Failed to delete member' });
        } finally {
            setOnSelectedIndex(null);
            refetch();
        }
    };

    // Define the table headers for List Name
    const CustomTableHead: TableHeader[] = [
        {
            id: 1, title: 'List Name', key: "student",
            renderCell: (rowData: any, rowIndex: number) => {
                const rowCell = rowData.rowValues[0];
                // console.log('@@@@@@@@ navigation ====>>>>>>>', rowData)
                return (
                    <Pressable onPress={() => { navigation.navigate('EditNewCustomList', { listDetails: rowData }); }} style={{ width: '100%' }}>
                        <TableText style={styles.rowTextStyle} numberOfLines={1}>{String(rowCell)}</TableText>
                    </Pressable>
                );
            },
        },
        {
            id: 3, title: 'Action', key: "action",
            renderCell: (rowData: any, rowIndex: number) => {
                return (
                    <Pressable
                        disabled={deleteIsLoading}
                        onPress={() => {
                            setDeleteModalVisible(true);
                            setOnSelectedIndex(rowIndex);
                            setSelectedMemberDetails(rowData.other_data);
                        }}
                    >
                        {onSelectedIndex === rowIndex && deleteIsLoading ? (
                            <LottieView loop autoPlay source={IMAGES.LoadingSpinner} style={styles.loaderStyle} />
                        ) : (
                            <Icon type={'antdesign'} name={'delete'} size={20} color={colors.primary} />
                        )}
                    </Pressable>
                );
            },
        },
    ];

    return (
        <GradientBackground>
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => { navigation.goBack(); }}>
                        <Icon name={"arrow-back"} type={'material'} size={30} color={colors.primary} />
                    </TouchableOpacity>
                    <CustomText text={"Custom List"} fontSize={18} fontWeight={"bold"} color={colors.black} style={styles.headerText} />
                </View>

                <View style={styles.card}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Icon name={"bars"} type={'antdesign'} size={29} color={"brown"} />
                        <CustomText text={"Custom List"} fontSize={18} fontWeight={"bold"} style={{ marginLeft: 12 }} />
                    </View>
                    <View style={styles.horizontalLine} />
                    <ScrollView>
                        <ErecMemberListDetails
                            isDropDownFilter={false}
                            tableLoading={isLoading ? false : isFetching}
                            tableData={filterListData}
                            tableHead={CustomTableHead}
                            searchPlaceholder={'Find Custom List Via Name'}
                            onChangeDropdown={(data) => {
                                setOnSelectedIndex(null);
                                setFilterListData([]);
                                setFilter(data.values as MemberListApiParams['filtervalue']);
                                refetch();
                            }}
                            hideTotalText={false}
                        />
                        <View style={{ marginVertical: 20 }}>
                            <MainCustomButton
                                title={'Create New Custom List'}
                                backgroundColor={colors.primary}
                                textColor={colors.white}
                                onPress={() => { navigation.navigate('AddNewCustomList'); }}
                            />
                        </View>
                    </ScrollView>
                </View>
            </View>

            <Modal
                visible={deleteModalVisible}
                title={'Are your Sure?'}
                body={
                    <>
                        Deleting the member{' '}<Text style={{ fontWeight: 'bold' }}>{selectedMemberDetails?.list_name}</Text>{' '}
                        will permanently remove from the group account
                    </>
                }
                actions={[
                    { label: 'Cancel', onPress: () => { setDeleteModalVisible(false); } },
                    { label: `Yes, Delete`, onPress: () => { handleDelete() }, type: 'default' }
                ]}
                onClose={() => { setDeleteModalVisible(false); }}
            />
            <LoaderComponent visible={isLoading} />
        </GradientBackground>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingVertical: 20,
        paddingHorizontal: 10,
        marginTop: Platform.OS === 'ios' ? statusBarHeight + 40 : statusBarHeight,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerText: {
        marginLeft: 10,
    },
    card: {
        marginTop: 12,
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    horizontalLine: {
        height: 1,
        backgroundColor: '#ddd',
        marginVertical: 10,
    },
    rowTextStyle: {
        textDecorationLine: "underline",
        color: colors.primary,
        textDecorationStyle: "solid",
        fontSize: 13,
        fontWeight: "bold",
        paddingHorizontal: 15,
        width: '100%',
        textAlign: 'left',
    },
    loaderStyle: {
        width: 20,
        height: 20,
    },
    rowContainerStyle: {
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        paddingVertical: 10,
        paddingHorizontal: 5,
        width: '100%',
    }
});

export default CustomList;