// eslint-disable-next-line sonarjs/no-nested-ternary
// NOSONAR
import React, { memo, useEffect, useRef } from "react";
import {
    StyleSheet,
    Text,
    View,
    ViewStyle,
    TouchableOpacity,
    TextStyle,
    Animated,
    Easing,
    Dimensions,
    TextProps,
    Pressable
} from "react-native";
import { Icon } from "react-native-elements";
import Pagination from "./pagination";
import CustomSearchBar from "../CustomSearchBar";
import FullScreenTableModal from "./table-modal";
import { t } from "i18next";


const { width, height } = Dimensions.get('window');

// Guidelines for standard screen 
const guidelineBaseWidth = 320;
const guidelineBaseHeight = 568;

const scale = (size: number) => (width / guidelineBaseWidth) * size;
const verticalScale = (size: number) => (height / guidelineBaseHeight) * size;
const moderateScale = (size: number, factor = 0.5) =>
    size + (scale(size) - size) * factor;

// Ensure minimum size to avoid layout breakage on very small devices
const scaledWithMin = (size: number, minSize = 10) => Math.max(scale(size), minSize);
export const fontWithMin = (size: number, minSize = 12) => Math.max(moderateScale(size), minSize);

type FontSizeKey = 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl' | '3xl';


interface TableTextProps extends TextProps {
    children: React.ReactNode;
    size?: number | FontSizeKey;
    color?: string;
    style?: TextStyle | TextStyle[]
    textTransform?: TextStyle['textTransform'];
    fontWeight?: TextStyle['fontWeight']
    textAlign?: TextStyle['textAlign'];
    textDecorationLine?: TextStyle['textDecorationLine'];
}

const fontSizeMap: Record<FontSizeKey, number> = { xs: 10, s: 12, m: 14, l: 16, xl: 18, xxl: 20, ['3xl']: 22 };


interface TableSubCellProps {
    values: string[] | string;
    hideCell?: boolean;
    id: number;
}

interface TableRowCell {
    id: number;
    value: string;
    disabled?: boolean;
    transformerContent?: (cell: TableRowCell, rowIndex: number) => React.ReactNode;
    subCell?: (string | TableSubCellProps)[];
    hideCell?: boolean;
    [key: string]: any;
}

export interface TableRow {
    id: number;
    rowValues: (string | TableRowCell)[];
    disabled?: boolean;
    other_data?: any;
    hideRow?: boolean;
    bgColor?: string;
    [key: string]: any;
}

export interface TableHeader {
    id: number;
    key: string;
    title: string | React.ReactNode;
    hideRowCell?: boolean;
    rowTextStyle?: TextStyle;
    headerTextStyle?: TextStyle;
    rowContainerStyle?: ViewStyle;
    headerContainerStyle?: ViewStyle;
    transformRowCellValue?: (val: string) => string | React.ReactNode;
    renderCell?: (rowData: TableRow, rowIndex: number) => React.ReactNode;
}

interface CustomTableProps {
    loading?: boolean;
    pageLimit?: number;
    currentPage?: number;
    tableData: TableRow[];
    totalPageCount?: number;
    tableHead: TableHeader[];
    hidePagination?: boolean;
    tableContainerPadding?: number;
    tableHeaderStyle?: ViewStyle;
    tableContainerStyle?: ViewStyle;
    onHeaderOnPress?: (header: TableHeader, headerIndex: number) => void;
    onPageChange?: (page: number) => void;
    rowStyle?: (rowIndex: number) => ViewStyle;
    onRowPress?: (rowData: any, rowIndex: number) => void;
    cellStyle?: (rowIndex: number, colIndex: number) => ViewStyle;
    rowTextStyle?: (rowIndex: number, cellContent: any) => TextStyle;
    onCellPress?: (cellData: any, rowIndex: number, colIndex: number) => void;
    tableHeaderTextStyle?: (tableHeaderData: TableHeader, index: any) => TextStyle;
    tableMainContainerStyle?: ViewStyle;
    searchPlaceholder?: string;
    hideSearchBar?: boolean;
    hideFullScreen?: boolean;
}

const TABLE_COLOR = {
    black: '#000',
    white: '#fff',
    tableHeaderBgColor: '#E8E8E8',
    primaryBgColor: '#AD113A',
    primaryBorderColor: '#A4A4A4',
    disableRowColor: '#D1D5DB'
}

export const TableText: React.FC<TableTextProps> = ({ children, size = 'xs', style, textAlign, textDecorationLine, fontWeight = '500', textTransform = 'capitalize', color = '#000', ...props }) => {
    const computedSize = typeof size === 'string' ? fontSizeMap[size] : size;
    return (
        <Text
            {...props}
            allowFontScaling={false}
            style={[{ color, fontSize: computedSize, textAlign, textDecorationLine, fontWeight, textTransform }, style]}
        >
            {children}
        </Text>
    );
};


const CustomTable: React.FC<CustomTableProps> = memo(({
    tableHead = [],
    tableData = [],
    loading = false,
    currentPage = 1,
    tableContainerPadding = 5,
    totalPageCount = 5,
    pageLimit = 10,
    hidePagination = true,
    hideFullScreen = false,
    tableContainerStyle = {},
    tableHeaderStyle = {},
    onPageChange = () => { },
    onRowPress = () => { },
    onCellPress = () => { },
    rowStyle = () => ({}),
    cellStyle = () => ({}),
    rowTextStyle = () => ({}),
    onHeaderOnPress = () => { },
    tableHeaderTextStyle = () => ({}),
    tableMainContainerStyle = {},
    searchPlaceholder = 'Search here...',
    hideSearchBar = false,
}) => {


    const [onInitialLoading, setInitialLoading] = React.useState(true);
    const [onPageLoading, setPageLoading] = React.useState(false);
    const [onCurrentPage, setCurrentPage] = React.useState(1);
    const [tableRoeData, setTableRowData] = React.useState<TableRow[]>([]);
    const [fullScreenModalVisible, setFullScreenModalVisible] = React.useState(false);
    const emergencycontact = `screens.emergencycontact`;


    const spinValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.timing(spinValue, {
                toValue: 1,
                duration: 1500,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();
    }, [onCurrentPage, tableData, hidePagination, currentPage, onPageLoading]);

    const spin = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    // Calculate paginated data
    useEffect(() => {
        setInitialLoading(true);
        if (tableData.length) {
            if (hidePagination) {
                // Show all data if pagination is hidden
                setTableRowData(tableData);
                setInitialLoading(false);
            } else {
                // Slice data for the current page (10 items per page)
                const startIndex = (onCurrentPage - 1) * pageLimit;
                const endIndex = startIndex + pageLimit;
                setTableRowData(tableData.slice(startIndex, endIndex));
                setInitialLoading(false);
            }
        } else {
            setTableRowData([]);
            setInitialLoading(false);
        }
    }, [onCurrentPage, tableData, hidePagination, currentPage]);


    // useEffect(() => {
    //     if (loading) {
    //       setPageLoading(false);
    //     } else {
    //       const timer = setTimeout(() => setPageLoading(false), 500);
    //       return () => clearTimeout(timer);
    //     }
    // }, [loading, onCurrentPage]);


    const handleSearchList = (searchQuery: string) => {
        const searchValues = searchQuery.trim().toLowerCase();
        let filterArray = [];
        if (searchValues.length > 1) {
            filterArray = tableData.filter((row) => row?.rowValues?.some((cell: string) => cell.toLowerCase().includes(searchValues)));
        } else {
            filterArray = tableData;
        }
        setTableRowData(filterArray);
    };



    const calculatedTotalPageCount = hidePagination ? 1 : Math.ceil(tableData.length / pageLimit);

    return (
        <View>
            <View>
                {hideSearchBar &&
                    <CustomSearchBar
                        placeholder={searchPlaceholder}
                        onChangeText={(val) => { handleSearchList(val); }}
                    />
                }
            </View>
            <View style={styles.tableContainer}>
                <View style={[styles.tableMainContainer, tableContainerStyle,]}>
                    <View style={[styles.tableHeader, tableHeaderStyle]}>
                        {/* table head */}
                        {tableHead.map((header, index) => {
                            if (header.hideRowCell) return null;
                            const visibleHeaders = tableHead.filter(h => !h.hideRowCell);
                            return (
                                <Pressable
                                    key={index * 3}
                                    onPress={() => { onHeaderOnPress(header, index); }}
                                    style={[
                                        styles.cellContainer,
                                        header.headerContainerStyle,
                                        index === (visibleHeaders.length - 1) && { borderRightWidth: 0 },
                                    ]}
                                >
                                    <Text style={[styles.headerCell, header.headerTextStyle, tableHeaderTextStyle?.(header, index)]}>{header.title}</Text>
                                </Pressable>
                            )
                        })}
                    </View>
                    <View>
                        {/* table data */}
                        {(loading || onPageLoading || onInitialLoading) ? (
                            <View style={styles.loaderContainer}>
                                <Animated.View style={{ transform: [{ rotate: spin }] }}>
                                    <Icon name={"loader"} type={"feather"} size={50} color={TABLE_COLOR.primaryBgColor} />
                                </Animated.View>
                                <Text style={styles.listEmptyText}>fetching data...</Text>
                            </View>
                        ) : tableRoeData.length > 0 ? (
                            tableRoeData.map((rowData, rowIndex) => {
                                const isRowDisabled = rowData?.disabled;
                                const rowHide = rowData?.hideRow;
                                if (rowHide) return null;
                                return (
                                    <View key={rowIndex * 4}>
                                        <TouchableOpacity
                                            disabled={isRowDisabled}
                                            activeOpacity={1}
                                            onPress={() => { onRowPress(rowData, rowIndex); }}
                                            style={[
                                                styles.row,
                                                rowStyle(rowIndex, rowData),
                                                isRowDisabled && {
                                                    backgroundColor: rowData?.bgColor ?? TABLE_COLOR.disableRowColor,
                                                    opacity: 0.6 // 👈 Dim the entire row if disabled
                                                }
                                            ]}
                                        >

                                            {tableHead.map((header, colIndex) => {

                                                let cell = Array.isArray(rowData?.rowValues)
                                                    ? rowData?.rowValues[colIndex]
                                                    : rowData?.rowValues;

                                                let value = '';
                                                let transformerContent: ((cell: TableRowCell, rowIndex: number) => React.ReactNode) | null = null;
                                                let isCellDisabled = false;

                                                if (typeof cell === 'object' && cell !== null) {
                                                    value = 'value' in cell ? cell.value : '-';
                                                    transformerContent = 'transformerContent' in cell ? cell.transformerContent || null : null;
                                                    isCellDisabled = cell?.disabled || false;
                                                } else {
                                                    value = cell || '-';
                                                }

                                                const transformedValue = header.transformRowCellValue
                                                    ? header.transformRowCellValue(value)
                                                    : value;

                                                let cellContent: React.ReactNode = null;
                                                const finalTextColor = (isCellDisabled || isRowDisabled) ? 'black' : '#000';

                                                // helper inside CustomTable component
                                                const disabledTextStyle: TextStyle = {
                                                    color: finalTextColor,
                                                    textDecorationLine: 'none',
                                                };


                                                if (transformerContent) {
                                                    cellContent = (
                                                        <Text style={[styles.cellText, disabledTextStyle]}>
                                                            {transformerContent(cell as TableRowCell, rowIndex)}
                                                        </Text>
                                                    );
                                                } else if (header.renderCell) {
                                                    // keep renderCell raw (don’t wrap in <Text>, otherwise duplicates styles)
                                                    cellContent = header.renderCell(rowData, rowIndex);
                                                } else {
                                                    cellContent = (
                                                        <Text style={[styles.cellText, disabledTextStyle]}>
                                                            {transformedValue}
                                                        </Text>
                                                    );
                                                }



                                                const isPrimitive = typeof cellContent === 'string' || typeof cellContent === 'number';
                                                const isPrimitiveArrayCell = Array.isArray(cell?.subCell);
                                                const subCell = cell?.subCell;

                                                return (
                                                    <TouchableOpacity
                                                        key={colIndex}
                                                        disabled={isCellDisabled || isRowDisabled}
                                                        activeOpacity={1}
                                                        style={[
                                                            styles.cellContainer,
                                                            { padding: tableContainerPadding },
                                                            header.rowContainerStyle,
                                                            cellStyle(rowIndex, colIndex),
                                                            (cell && typeof cell === "object" && cell.cellStyle) ? cell.cellStyle : {},
                                                            colIndex === tableHead.length - 1 && { borderRightWidth: 0 },
                                                            rowIndex === tableRoeData.length - 1 && { borderBottomWidth: 0 },
                                                            (isCellDisabled || isRowDisabled) && {
                                                                backgroundColor: rowData?.bgColor ?? TABLE_COLOR.disableRowColor,
                                                            },
                                                        ]}
                                                        onPress={() => { onCellPress(cellContent, rowIndex, colIndex); }}
                                                    >

                                                        {isPrimitive && !isPrimitiveArrayCell ? (
                                                            <Text style={[styles.cellText, rowTextStyle(rowIndex, cellContent), header.rowTextStyle]}>
                                                                {cellContent}
                                                            </Text>
                                                        ) : isPrimitiveArrayCell ? (
                                                            <View style={styles.subCellContainer}>
                                                                {subCell.map((item, index) => {

                                                                    if (item.hideCell) return null;
                                                                    let itemValue = '';
                                                                    let itemTransformerContent: ((cell: TableRowCell, rowIndex: number) => React.ReactNode) | null = null;

                                                                    if (typeof item === 'object' && item !== null) {
                                                                        itemValue = 'value' in item ? item.value : '-';
                                                                        itemTransformerContent = 'transformerContent' in item ? item.transformerContent || null : null;
                                                                    } else {
                                                                        itemValue = item || '-';
                                                                    }

                                                                    const transformed = header.transformRowCellValue
                                                                        ? header.transformRowCellValue(itemValue)
                                                                        : itemValue;

                                                                    const finalRender = itemTransformerContent
                                                                        ? itemTransformerContent(item, rowIndex)
                                                                        : transformed;

                                                                    const isSimple = typeof finalRender === 'string' || typeof finalRender === 'number';
                                                                    return (
                                                                        <View
                                                                            key={index}
                                                                            style={[styles.subCellMainContainer,
                                                                            index === subCell.length - 1 && { borderRightWidth: 0 }
                                                                            ]}
                                                                        >
                                                                            {isSimple ? (
                                                                                <Text style={[styles.cellText, rowTextStyle(rowIndex, finalRender), header.rowTextStyle]}>
                                                                                    {finalRender}
                                                                                </Text>
                                                                            ) : (
                                                                                finalRender
                                                                            )}
                                                                        </View>
                                                                    );
                                                                })}
                                                            </View>
                                                        ) : (
                                                            cellContent
                                                        )}
                                                    </TouchableOpacity>
                                                );
                                            })}
                                        </TouchableOpacity>
                                    </View>
                                );
                            }
                            )
                        ) : (
                            <View style={styles.listEmptyContainer}>
                                {/* No data available */}
                                <Icon name={'file-search-outline'} type={'material-community'} size={50} color={'#ddd'} />
                                <Text style={styles.listEmptyText}> {t(`${emergencycontact}.no_data_available`)}</Text>
                            </View>
                        )}
                    </View>
                </View>
            </View>
            {hideFullScreen && tableRoeData.length > 0 && (
                <TouchableOpacity
                    style={styles.fullScreenIconContainer}
                    onPress={() => setFullScreenModalVisible(true)}
                >
                    <Icon name={'screen-full'} type={'octicon'} size={20} color={TABLE_COLOR.primaryBgColor} />
                </TouchableOpacity>
            )}
            {!hidePagination && tableData.length > pageLimit && (
                <View style={styles.pagenationContainer}>
                    <Pagination
                        totalPages={calculatedTotalPageCount}
                        currentPage={onCurrentPage}
                        onPageChange={(page) => {
                            setCurrentPage(page);
                            if (page === onCurrentPage) return;
                            // setPageLoading(true);
                            onPageChange?.(page);
                        }}
                        totalEntries={tableData.length}
                        entriesContainerStyle={{ marginHorizontal: 5 }}
                    />
                </View>
            )}
            <FullScreenTableModal
                visible={fullScreenModalVisible}
                onClose={() => setFullScreenModalVisible(false)}
                tableData={tableRoeData}
                tableHead={tableHead}
                hideFullScreen
                hideSearchBar
            />
        </View>
    );
});

const styles = StyleSheet.create({
    tableContainer: {
        marginTop: 10,
        marginBottom: 10,
        borderRadius: 8,
        overflow: 'hidden',
    },
    tableHeader: {
        // height: 50,
        flexDirection: 'row',
        backgroundColor: TABLE_COLOR.tableHeaderBgColor,
    },
    headerCell: {
        color: TABLE_COLOR.black,
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'center',
        paddingVertical: 4
    },
    row: {
        flexDirection: 'row',
        backgroundColor: TABLE_COLOR.white,
    },
    cellContainer: {
        flex: 1,
        padding: 5,
        // paddingVertical: 6,
        borderRightWidth: 1,
        borderColor: TABLE_COLOR.primaryBorderColor,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: 1,
    },
    cellText: {
        fontSize: 12,
        color: TABLE_COLOR.black,
        fontWeight: '500',
        textAlign: 'center',
    },
    listEmptyContainer: {
        paddingVertical: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listEmptyText: {
        fontSize: 16,
        color: '#999',
        textAlign: 'center',
        marginTop: 7,
        fontWeight: 'bold',
        fontStyle: 'italic',
    },
    tableMainContainer: {
        borderWidth: 1,
        borderColor: TABLE_COLOR.primaryBorderColor,
        borderRadius: 10,
        overflow: 'hidden',
    },
    loaderContainer: {
        paddingVertical: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pagenationContainer: {
        marginTop: 10,
    },
    tableTextStyle: {
        color: TABLE_COLOR.black,
    },
    subCellContainer: {
        flex: 1,
        height: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    subCellMainContainer: {
        flex: 1,
        borderRightWidth: 1,
        borderColor: TABLE_COLOR.primaryBorderColor,
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
    },
    fullScreenIconContainer: {
        position: 'absolute',
        bottom: 10,
        right: 0,
        zIndex: 10,
        padding: 8,
        borderRadius: 100,
        backgroundColor: TABLE_COLOR.white,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.7,
        shadowRadius: 4,
        elevation: 3,
    },
});

export default CustomTable;


/**
 * CustomTable is a simple and reusable table component for React Native.
 * It takes in a list of headers and rows, and renders them in a table format.
 * 
 * - `tableHead`: Array of column headers. You can optionally style them or render custom cells.
 * - `tableData`: Array of row data. Each row has values that match the number of columns.
 * - Supports press actions for rows and individual cells.
 * - Cells can be simple strings or custom renderable objects.
 * 
 * Example usage:

    const tableHead = [
        { id: 1, title: 'Student Name', rowTextStyle: styles.rowTextStyle },
        { id: 2, title: 'eREC ID' },
        {
            id: 3,
            title: 'Action',
            renderCell: (rowData: any, rowIndex: number) => (
                <Pressable onPress={() => handleDelete(rowData.id)}>
                    <Icon type="antdesign" name="delete" size={20} color={colors.primary} />
                </Pressable>
            ),
        },
    ];

    const tableData = [
        {
            id: 1,
            disabled: true,  ------>>> handle the table row as disable true | false,
            rowValues: [
                { 
                    id: 1, 
                    value: 'Liam, Thompson',
                    disabled: true, ------>>> handle the table cell as disable true | false,
                    transformerContent: (rowData, rowIndex) =>{
                        // console.log('@@@ transformerContent ===>>>>>', rowData?.value)
                        return(
                            <View style={{backgroundColor: 'red'}}>
                                <Text>{rowData?.value}</Text>
                            </View>
                        )
                    }
                },
                { id: 2, value: '8473629150' }
            ]
        },
        { id: 2, rowValues: ['Noah, Johnson', '2958476130'] },
        { id: 3, rowValues: ['Oliver, Martinez', '7384951620'] },
    ];

    <CustomTable
        tableHead={tableHead}
        tableData={tableData}
        onRowPress={(row, index) => { handle row press }}
        onCellPress={(cell, row, col) =>
            // console.log(`Cell pressed at row ${row}, col ${col} with value: ${cell}`)
        }
    />
*/
