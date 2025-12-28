import React, { memo, useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  StyleProp,
  ViewStyle,
  ScrollView,
  Dimensions,
} from 'react-native';
import Ionicon from 'react-native-vector-icons/Ionicons';
import { colors, fontSize } from '../themes/theme';
import LottieView from 'lottie-react-native';
import { ANIMATION_CONSTANT } from '../assets';
import { Overlay } from 'react-native-elements';
import { fontWithMin } from './table/custom-table';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Debounce helper
const debounce = <T extends (...args: any[]) => void>(func: T, wait: number) => {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

interface arrayValues {
  label: string;
  value: string;
  id: number;
  otherData?: any;
}

interface DropdownProps {
  data: Array<arrayValues> | undefined | null;
  isSearchVisible?: boolean;
  selectedItem: (data: arrayValues) => void;
  placeholder?: string;
  value?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  label?: string;
  labelColor?: string;
  errorMsg?: string | undefined | null;
  showAsterisk?: boolean;
  loading?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const ITEMS_PER_PAGE = 30;

const { height } = Dimensions.get('screen')

const CustomDropDown: React.FC<DropdownProps> = memo(
  ({
    data = [],
    value = '',
    selectedItem = () => { },
    placeholder = 'Select here...',
    searchPlaceholder = 'Search here...',
    disabled = false,
    isSearchVisible = true,
    label = '',
    labelColor = colors.black,
    errorMsg = '',
    showAsterisk = false,
    loading = false,
    containerStyle = {},
  }) => {


    const [searchValues, setSearchValues] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [isBtnFocused, setIsBtnFocused] = useState(false);
    const [onSelectedValue, setOnSelectedValue] = useState('');
    const [searchData, setSearchData] = useState<arrayValues[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [displayData, setDisplayData] = useState<arrayValues[]>([]);
    const [page, setPage] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);
    const flatListRef = useRef<FlatList>(null);
    const insets = useSafeAreaInsets();

    // Memoize sorted data
    const sortedData = useCallback(() => {
      return [...data].sort((a, b) =>
        a.label.toLowerCase().localeCompare(b.label.toLowerCase())
      );
    }, [data]);

    useEffect(() => {
      setSearchData(sortedData());
      setSearchValues('');
      setIsSearchFocused(false);
    }, [data, sortedData]);

    useEffect(() => {
      setOnSelectedValue(value || '');
    }, [value]);

    // Load initial page
    useEffect(() => {
      if (searchData.length > 0) {
        setPage(1);
        setDisplayData(searchData.slice(0, ITEMS_PER_PAGE));
      } else {
        setDisplayData([]);
      }
    }, [searchData]);

    const searchFilterFunction = useCallback(
      debounce((text: string) => {
        if (text) {
          const filteredData = data.filter((item: arrayValues) =>
            item?.label?.toLowerCase().includes(text.toLowerCase())
          );
          setSearchData(filteredData);
        } else {
          setSearchData(sortedData());
        }
        setSearchValues(text);
      }, 300),
      [data, sortedData]
    );

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

    const scrollToLetter = useCallback((letter: string) => {
      const index = searchData.findIndex((item) =>
        item?.label?.toUpperCase().startsWith(letter)
      );
      if (index !== -1) {
        flatListRef.current?.scrollToIndex({ index, animated: false });
      }
    }, [searchData]);

    const handleSearchChange = useCallback((text: string) => {
      setSearchValues(text);
      searchFilterFunction(text);
    }, [searchFilterFunction]
    );

    const loadMoreData = useCallback(() => {
      if (loadingMore) return;
      const start = page * ITEMS_PER_PAGE;
      const end = start + ITEMS_PER_PAGE;
      const nextData = searchData.slice(start, end);
      if (nextData.length > 0) {
        setLoadingMore(true);
        setTimeout(() => {
          setDisplayData(prev => [...prev, ...nextData]);
          setPage(prev => prev + 1);
          setLoadingMore(false);
        }, 250); // simulate smooth async load
      }
    }, [page, searchData, loadingMore]);

    const handleClose = useCallback(() => {
      setModalVisible(false);
      setSearchValues('');
      setSearchData(sortedData());
      setDisplayData(sortedData().slice(0, ITEMS_PER_PAGE));
      setPage(1);
    }, [sortedData]);

    const renderItems = useCallback(
      ({ item, index }: { item: arrayValues; index: number }) => (
        <TouchableOpacity
          key={index}
          onPress={() => {
            selectedItem(item);
            setOnSelectedValue(item.label);
            setModalVisible(false);
          }}
          style={styles.containerTextStyle}
        >
          <Text
            style={[
              styles.text,
              item.label.trim().toLowerCase() ===
              onSelectedValue.trim().toLowerCase() && styles.selectedText,
            ]}
          >
            {item.label}
          </Text>
        </TouchableOpacity>
      ),
      [onSelectedValue, selectedItem]
    );

    const listEmptyComponent = useCallback(
      () => (
        <View style={styles.noDataContSty}>
          <Ionicon name="search" size={60} color={colors.black_light2a} />
          <Text style={styles.noDataFountTextStyle}>No data found!</Text>
        </View>
      ),
      []
    );

    const renderFooter = () => {
      if (!loadingMore) return null;
      return (
        <View style={styles.footerLoader}>
          <LottieView
            source={ANIMATION_CONSTANT.loadingSpinner}
            style={{ width: 40, height: 40 }}
            autoPlay
            loop
          />
          <Text style={styles.loadingTextStyle}>Loading more...</Text>
        </View>
      );
    };

    const getItemLayout = useCallback(
      (_: any, index: number) => ({
        length: 50,
        offset: 50 * index,
        index,
      }),
      []
    );

    return (
      <>
        <View
          style={[
            { flex: 1, width: '100%', alignSelf: 'stretch' },
            styles.containerStyle,
            containerStyle,
          ]}>

          {label && (
            <Text style={[styles.labelTextStyle, { color: labelColor }]}>
              {label}
              {showAsterisk && <Text style={styles.asterisk}> *</Text>}
            </Text>
          )}
          <TouchableOpacity
            style={[
              styles.btnContStyle,
              isBtnFocused && styles.btnContFocused,
              errorMsg && styles.btnContError,
              disabled && styles.btnContDisabled,
            ]}
            activeOpacity={0.8}
            onPressIn={() => setIsBtnFocused(true)}
            onPressOut={() => setIsBtnFocused(false)}
            onPress={() => {
              if (!disabled) {
                setModalVisible(true);
                setSearchData(sortedData());
                setSearchValues('');
                setDisplayData(sortedData().slice(0, ITEMS_PER_PAGE));
                setPage(1);
              }
            }}
            disabled={disabled}
          >
            <View
              style={[
                styles.btnInnerContStyle,
                Platform.OS === 'android' && { width: '100%' },
              ]}>

              <Text
                style={[
                  styles.initialTextStyle,
                  onSelectedValue && styles.initialTextSelected,
                ]}
                numberOfLines={1}
              >
                {onSelectedValue || placeholder}
              </Text>
              <View style={styles.btnIconeContainerStyle}>
                {loading ? (
                  <LottieView
                    source={ANIMATION_CONSTANT.loadingSpinner}
                    style={styles.loaderIcon}
                    autoPlay
                    loop
                    resizeMode="contain"
                  />
                ) : (
                  <Ionicon
                    name="chevron-down-outline"
                    size={18}
                    color={colors.black_light2a}
                  />
                )}
              </View>
            </View>
          </TouchableOpacity>
          {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
        </View>

        <Overlay
          isVisible={modalVisible}
          onBackdropPress={handleClose}
          animationType="slide"
          overlayStyle={styles.overlay}
        >
          <View style={styles.closeIconeContainer}>
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <Ionicon
                name="close-circle-outline"
                size={40}
                color={colors.white}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.container}>
            <View style={styles.dashStyle} />
            {isSearchVisible && (
              <View style={styles.topView}>
                <View style={[styles.searchBox, (isSearchFocused || searchValues?.length > 0) && styles.searchBoxFocused]}>
                  <TextInput
                    style={styles.inputSty}
                    value={searchValues}
                    placeholder={searchPlaceholder}
                    placeholderTextColor="gray"
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setIsSearchFocused(false)}
                    onChangeText={handleSearchChange}
                  />
                </View>
              </View>
            )}

            <View style={[styles.flatlistStyle, { marginBottom: insets.bottom }]}>
              {loading ? (
                <View style={styles.loaderContainer}>
                  <LottieView
                    source={ANIMATION_CONSTANT.loadingSpinner}
                    style={styles.loader}
                    autoPlay
                    loop
                    resizeMode="contain"
                  />
                  <Text style={styles.loadingTextStyle}>Loading, Please wait...</Text>
                </View>
              ) : (
                <View style={styles.flatlistInnerStyle}>
                  <FlatList
                    ref={flatListRef}
                    data={displayData}
                    keyExtractor={(_, index) => index.toString()}
                    ListEmptyComponent={listEmptyComponent}
                    showsVerticalScrollIndicator={false}
                    renderItem={renderItems}
                    onEndReached={loadMoreData}
                    onEndReachedThreshold={0.4}
                    ListFooterComponent={renderFooter}
                    initialNumToRender={15}
                    maxToRenderPerBatch={15}
                    windowSize={10}
                    getItemLayout={getItemLayout}
                    removeClippedSubviews
                    keyboardShouldPersistTaps="handled"
                  />
                  {/* <View>
                    {<ScrollView>
                      <View style={{ gap: 20, marginHorizontal: 10 }}>
                        {alphabet.map((item, index) => {
                          return (
                            <Text onPress={() => { scrollToLetter(item); }} style={styles.alfaTxtStyle}>{item}</Text>
                          )
                        })}
                      </View>
                    </ScrollView>
                    }
                  </View> */}
                </View>
              )}
            </View>
          </View>
        </Overlay>
      </>
    );
  }
);

const styles = StyleSheet.create({
  overlay: {
    margin: 0,
    padding: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: '100%',
    height: '100%',
  },
  containerStyle: {},
  container: {
    flex: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  topView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
  },
  searchBox: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.black_light2a,
    borderRadius: 8,
    justifyContent: 'center',
  },
  searchBoxFocused: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  inputSty: {
    fontSize: fontSize.md,
    height: 45,
    marginHorizontal: 8,
    color: colors.black,
  },
  closeButton: { padding: 5 },
  flatlistStyle: { flex: 1 },
  containerTextStyle: {
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.black_light2a,
  },
  text: {
    fontSize: fontSize.lg,
    color: colors.black,
    textTransform: 'uppercase',
    fontWeight: '500'
  },
  selectedText: {
    color: colors.primary,
    fontWeight: '600'
  },
  noDataContSty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: height * 0.5,
  },
  noDataFountTextStyle: {
    fontSize: fontSize.xlPlus,
    color: 'gray',
    fontStyle: 'italic',
  },
  btnContStyle: {
    // minHeight: Platform.OS === 'ios' ? 50 : 52,
    height: 55,
    borderWidth: 1,
    borderColor: colors.black_light3,
    borderRadius: 10,
    justifyContent: 'center',
    paddingHorizontal: 10,
    flex: 1,
    width: '100%',
    alignSelf: 'stretch',
    alignItems: 'center',
  },

  btnContFocused: {
    borderColor: colors.primary,
    borderWidth: 2
  },
  btnContError: {
    borderColor: colors.error,
    borderWidth: 2
  },
  btnContDisabled: {
    backgroundColor: colors.black_light3
  },
  btnInnerContStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10
  },
  initialTextStyle: { flex: 1, fontSize: fontSize.lg, color: 'gray' },
  initialTextSelected: { color: colors.black },
  btnIconeContainerStyle: { justifyContent: 'center', alignItems: 'center', width: 20 },
  labelTextStyle: { color: colors.black, fontSize: 15, marginBottom: 4 },
  asterisk: { color: colors.error },
  errorText: { color: colors.error, fontSize: 13, marginTop: 4, marginHorizontal: 5 },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loader: { width: 50, height: 50, marginBottom: 5 },
  loaderIcon: {
    width: 18,
    height: 18
  },
  loadingTextStyle: {
    fontSize: fontWithMin(16, 12),
    color: '#999',
    textAlign: 'center',
    marginTop: 7,
    fontWeight: 'bold',
    fontStyle: 'italic',
  },
  footerLoader: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10
  },
  dashStyle: {
    height: 4,
    width: 40,
    borderRadius: 100,
    backgroundColor: colors.black_light2a,
    alignSelf: 'center',
    marginVertical: 8,
  },
  closeIconeContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    marginTop: Platform.OS === 'ios' ? 120 : 70,
  },
  flatlistInnerStyle: {
    flex: 1,
    flexDirection: 'row'
  },
  alfaTxtStyle: {
    fontSize: 17,
    color: colors.black,
    fontWeight: '600',
  },
});

export default CustomDropDown;
