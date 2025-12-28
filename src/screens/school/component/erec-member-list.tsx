import React, { useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  StyleProp,
  ViewStyle,
  TextProps,
  Dimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { colors, fontSize } from "../../../themes/theme";
import CustomSearchBar from "../../../components/CustomSearchBar";
import CustomTable, { TableHeader, TableRow } from "../../../components/table/custom-table";
import { Dropdown } from "react-native-element-dropdown";
import { Icon } from "react-native-elements";

export interface DropdownDataProps {
  id: number;
  title: string;
  values: string;
}

export type IconType =
  | 'material'
  | 'material-community'
  | 'simple-line-icon'
  | 'zocial'
  | 'font-awesome'
  | 'octicon'
  | 'ionicon'
  | 'foundation'
  | 'evilicon'
  | 'entypo'
  | 'antdesign'
  | 'font-awesome-5'
  | 'feather';

interface ErecMemberListProps {
  tableHead: TableHeader[];
  tableData: TableRow[];
  tableLoading?: boolean;
  dropdownData?: DropdownDataProps[];
  searchPlaceholder?: string;
  filterText?: React.ReactNode;
  totalActiveCountText?: string;
  onSelectTextFilter?: () => void;
  dropdownDefaultValues?: string;
  onChangeDropdown: (data: DropdownDataProps) => void;
  hideTotalText?: boolean;
  hideSearchBar?: boolean;
  isDropDownFilter?: boolean;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  listEmptyTitle?: string;
  listEmptyDesc?: string;
  listEmptyIcone?: {
    size: number;
    name: string;
    type: IconType;
  };
  filterCondition?: string;
  showInactiveInfo?: boolean;
}

const ErecMemberListDetails: React.FC<ErecMemberListProps> = ({
  tableHead = [],
  tableData = [],
  dropdownData = [],
  tableLoading = false,
  filterText = 'New Members',
  onChangeDropdown = () => {},
  onSelectTextFilter = () => {},
  dropdownDefaultValues = '',
  totalActiveCountText = 'Total Active Members:',
  searchPlaceholder = 'Find Member Via Name or ID',
  hideTotalText = true,
  hideSearchBar = true,
  isDropDownFilter = true,
  showInactiveInfo = false,
  currentPage = 1,
  onPageChange = () => {},
  filterCondition = 'FilterInActiveList',
  listEmptyTitle = 'Group Users list is empty',
  listEmptyDesc = 'You will see the Group User list, Once you add it',
  listEmptyIcone = {
    size: 50,
    name: 'user-minus',
    type: 'feather',
  },
}) => {
  const navigation = useNavigation();
  const [selectedIndex, setSelectedIndex] = React.useState<number | null>(null);
  const [filterMemberList, setFilterMemberList] = React.useState<TableRow[]>([]);
  const [dropdownValues, setDropdownValues] = React.useState<DropdownDataProps | null>(null);

  useEffect(() => {
    // Reset filterMemberList when tableData changes
    setFilterMemberList(tableData);
    // console.log('filterMemberList updated:', tableData);
  }, [tableData, dropdownData, dropdownDefaultValues, tableHead]);

  useEffect(() => {
    if (dropdownData.length > 0 && dropdownDefaultValues) {
      const defaultValue = dropdownData.find((item) => item.values === dropdownDefaultValues);
      setDropdownValues(defaultValue ?? dropdownData[0]);
    }
  }, [dropdownData, dropdownDefaultValues]);


  const handleSearchList = (searchQuery: string) => {
    const searchValue = searchQuery.toLowerCase();

    if (!searchValue) {
      setFilterMemberList(tableData);
      onPageChange(1);
      // console.log('Search cleared, filterMemberList:', tableData);
      return;
    }
    const filtered = tableData.filter((row) => {
      const inRowValues = row.rowValues.some(
        (cell) => typeof cell === 'string' && cell.toLowerCase().includes(searchValue)
      );

      if (inRowValues) return true;
      const other = row.other_data || {};
      const keysToCheck = ['child_first_name', 'child_last_name', 'm_first_name', 'm_last_name', 'member_id'];
      return keysToCheck.some((key) => other[key]?.toLowerCase().includes(searchValue));
    });

    setFilterMemberList(filtered);
    onPageChange(1);
    // console.log('Search filtered data:', filtered);
  };

  return (
    <View style={styles.container}>
      {hideSearchBar && (
        <CustomSearchBar placeholder={searchPlaceholder} onChangeText={(val) => handleSearchList(val)} />
      )}
      <View>
        {isDropDownFilter && (
          <View>
            <View style={styles.dropDownMainContStyle}>
              <Text style={styles.filterUserTextStyle}>Filter user by:</Text>
              <View style={{ width: '60%' }}>
                <Dropdown
                  placeholder={'Select type'}
                  placeholderStyle={styles.dropdownPlaceholderStyle}
                  style={styles.dropDownContStyle}
                  containerStyle={styles.dropDownContainerStyle}
                  data={dropdownData}
                  value={dropdownValues}
                  onChange={(item) => {
                    setDropdownValues(item);
                    onChangeDropdown(item);
                    onPageChange(1);
                    // console.log('Dropdown changed:', item.values);
                  }}
                  labelField={'title'}
                  valueField={'values'}
                  activeColor={colors.black_light2a}
                  itemTextStyle={styles.dropTextStyle}
                  selectedTextStyle={styles.dropdownSelectedTextStyle}
                />
              </View>
            </View>
            {showInactiveInfo && (
              <Text
                style={{
                  marginTop: 8,
                  fontWeight: '600',
                  color: colors.black_light2a,
                  fontSize: 14,
                }}
              >
                If font is red, that user has not logged on to eREC and entered a new password.
              </Text>
            )}
          </View>
        )}
        {hideTotalText && (
          <View style={styles.totalMemberTextContainer}>
            <Text style={styles.totalActiveMemberTextStyle}>
              {totalActiveCountText} {filterMemberList.length}
            </Text>
            <Pressable onPress={() => onSelectTextFilter()}>
              <Text style={styles.newMemberTextStyle}>{filterText}</Text>
            </Pressable>
          </View>
        )}
        {filterMemberList.length === 0 ? (
          <View style={styles.listEmptyContainerStyle}>
            <Icon name={listEmptyIcone.name} type={listEmptyIcone.type} size={listEmptyIcone.size} color={colors.primary} />
            <Text style={styles.emptyTitleTextStyle}>{listEmptyTitle}</Text>
            {listEmptyDesc && <Text style={styles.emptyDescTextStyle}>{listEmptyDesc}</Text>}
          </View>
        ) : (
          <View style={{ marginTop: 5 }}>
            <CustomTable
              totalPageCount={Math.ceil(filterMemberList.length / 10)}
              tableHead={tableHead}
              loading={tableLoading}
              tableData={filterMemberList}
              hidePagination={false}
              onPageChange={onPageChange}
              currentPage={currentPage}
              onRowPress={(row, index) => {}}
              onCellPress={(cell, row, col) => {
                // console.log(`Cell pressed at row ${row}, col ${col} with value: ${cell}`);
              }}
            />
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 10,
  },
  filterUserTextStyle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black_light2a,
    marginTop: 15,
    marginBottom: 10,
  },
  btnGroupContainer: {
    gap: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  btnContainer: (isSelected: boolean) => ({
    flex: 1,
    backgroundColor: isSelected ? colors.primary : colors.white,
    paddingVertical: 7,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    borderColor: isSelected ? colors.primary : colors.black_light2a,
    marginRight: 10,
  } as StyleProp<ViewStyle>),
  btnTextStyle: (isSelected: boolean) => ({
    fontSize: isSelected ? 17 : 16,
    fontWeight: isSelected ? 'bold' : '500',
    color: isSelected ? colors.white : colors.black,
  } as StyleProp<TextProps>),
  innerBtnContainer: {
    gap: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalMemberTextContainer: {
    gap: 10,
    marginTop: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  newMemberTextStyle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
    textDecorationLine: 'underline',
    textDecorationColor: colors.primary,
    textDecorationStyle: 'solid',
  },
  totalActiveMemberTextStyle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
  },
  pagenationContainer: {
    width: Dimensions.get('window').width * 0.85,
    marginTop: 16,
  },
  rowTextStyle: {
    textDecorationLine: 'underline',
    color: colors.primary,
    textDecorationStyle: 'solid',
    fontSize: 13,
    fontWeight: 'bold',
    paddingVertical: 5,
    width: '100%',
  },
  addBtnContainer: {
    marginVertical: 10,
    gap: 10,
    flexDirection: 'row',
  },
  dropDownContStyle: {
    borderWidth: 1,
    borderColor: '#D9D9D9',
    padding: 10,
    borderRadius: 10,
    paddingHorizontal: 15,
    color: colors.black,
  },
  dropDownMainContStyle: {
    gap: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 15,
    alignItems: 'center',
  },
  dropdownPlaceholderStyle: {
    fontSize: fontSize.lg,
    color: 'gray',
  },
  dropDownContainerStyle: {
    backgroundColor: colors.white,
    color: 'red',
  },
  dropTextStyle: {
    fontSize: fontSize.lg,
    color: colors.black,
  },
  dropdownSelectedTextStyle: {
    fontSize: fontSize.lg,
    fontWeight: '500',
    color: colors.primary,
  },
  listEmptyContainerStyle: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyTitleTextStyle: {
    fontSize: fontSize.xlPlus,
    color: colors.black,
    marginTop: 10,
    fontWeight: 'bold',
  },
  emptyDescTextStyle: {
    fontSize: fontSize.md,
    color: colors.black,
    marginTop: 5,
    fontWeight: '400',
    textAlign: 'center',
  },
});

export default ErecMemberListDetails;