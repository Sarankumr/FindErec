import React, { memo, useCallback, useEffect, useMemo, useState, useRef } from "react";
import {
  RefreshControl,
  SectionList,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  SafeAreaView,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import GradientBackground from "../GradientBackground";
import CustomSearchBar from "../CustomSearchBar";
import { Icon } from "react-native-elements";
import { colors, fontSize } from "../../themes/theme";
import CountryPickerCard, { CountryItem } from "./county-picker-card";
import { ActivityIndicator } from "react-native-paper";
import LottieView from "lottie-react-native";
import { IMAGES } from "../../assets";
import { getAllCountries } from "react-native-country-select";
import { debounce } from "./coutry-utils";
import PageBackgroundProvider from "../page-provider/page-background-provider";

interface CountryPickerModalProps {
  isModalVisible: boolean;
  handleClose: () => void;
  defaultValues: CountryItem | null;
  onSelectItems: (data: CountryItem) => void;
}

const COUNTY_PER_PAGE = 20;

const CountryPickerModal: React.FC<CountryPickerModalProps> = memo(({
  defaultValues = null,
  isModalVisible = false,
  handleClose = () => {},
  onSelectItems = () => {},
}) => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isRefresh, setIsRefresh] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [countryList, setCountryList] = useState<CountryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [findDefaultValues, setFindDefaultValues] = useState<CountryItem | null>(null);

  const sectionListRef = useRef<SectionList>(null);
  const hasAutoScrolled = useRef(false);

  useEffect(() => {
    if (isModalVisible) {
      setIsVisible(true);
      setSearch("");
      setPage(1);
      fetchCountryList();
    } else {
      setIsVisible(false);
    }
  }, [isModalVisible]);

  useEffect(() => {
    if (defaultValues && countryList.length > 0) {
      const findDefaultData = countryList.find(country => 
        country.cca2 === defaultValues.cca2
      );
      if (findDefaultData) {
        setFindDefaultValues(findDefaultData);
      } else {
        const fallbackMatch = countryList.find(country =>
          country.name?.common === defaultValues.name?.common ||
          country.name?.official === defaultValues.name?.official ||
          (country.idd?.root && defaultValues.idd?.root && 
           country.idd.root === defaultValues.idd.root)
        );
        setFindDefaultValues(fallbackMatch || null);
      }
    } else {
      setFindDefaultValues(null);
    }
  }, [countryList, defaultValues]);

  useEffect(() => {
    if (isModalVisible && sectionListRef.current && !hasAutoScrolled.current) {
      sectionListRef.current.scrollToLocation({ sectionIndex: 0, itemIndex: 0, animated: false });
      hasAutoScrolled.current = true;
    }
    if (!isModalVisible) {
      hasAutoScrolled.current = false;
    }
  }, [isModalVisible]);

  const fetchCountryList = async () => {
    setLoading(true);
    try {
      const response = await getAllCountries();
      // console.log('Fetched countries count:', response?.length);
      
      if (Array.isArray(response)) {
        const validCountries = response.filter(country => 
          country && 
          country.cca2 && 
          country.name && 
          (country.name.common || country.name.official)
        );
        setCountryList(validCountries);
      } else {
        throw new Error("Invalid countries response");
      }
      setPage(1);
    } catch (error) {
      console.error("Failed to fetch countries", error);
      setCountryList([]);
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useCallback(debounce((text: string) => {
    setSearch(text);
    setPage(1);
  }, 300), []);

  const handleSearchChange = (text: string) => {
    debouncedSearch(text);
  };

  const filteredList = useMemo(() => {
    if (!search.trim()) return countryList;
    const lower = search.toLowerCase();
    return countryList.filter(item => {
      const countryName = item?.name?.common ?? item?.name ?? "";
      const cca2 = item?.cca2 ?? "";
      const callingCode = (item?.idd?.root ?? "") + (item?.idd?.suffixes?.[0] ?? "");
      return (
        countryName.toLowerCase().includes(lower) ||
        cca2.toLowerCase().includes(lower) ||
        callingCode.includes(lower)
      );
    });
  }, [countryList, search]);

  // Sort alphabetically by full name
  const sortedFilteredList = useMemo(() => {
    return filteredList.slice().sort((a, b) => {
      const nameA = a?.name?.common || a?.name || "";
      const nameB = b?.name?.common || b?.name || "";
      return nameA.localeCompare(nameB);
    });
  }, [filteredList]);
  
  
  // Get the current page slice of filtered list for rendering
  const paginatedFilteredList = useMemo(() => {
    return sortedFilteredList.slice(0, page * COUNTY_PER_PAGE);
  }, [sortedFilteredList, page]);


  const groupedData = useMemo(() => {
    const groups: { title: string; data: CountryItem[] }[] = [];
    paginatedFilteredList.forEach(item => {
      const fullName = item?.name?.common || item?.name || "";
      const firstLetter = fullName[0]?.toUpperCase() || "#";
      let group = groups.find(g => g.title === firstLetter);
      if (!group) {
        group = { title: firstLetter, data: [] };
        groups.push(group);
      }
      group.data.push(item);
    });
    return groups.sort((a, b) => a.title.localeCompare(b.title));
  }, [paginatedFilteredList]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 20;
    if (
      layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom &&
      !loading &&
      page * COUNTY_PER_PAGE < filteredList.length
    ) {
      setPage(prev => prev + 1);
    }
  };

  const renderCountryItem = useCallback(({ item }: { item: CountryItem }) => {
    if (!item) return null;
    const isDisabled = !item.idd?.root;
    const isSelected = findDefaultValues?.cca2 === item.cca2;
    
    return (
      <TouchableOpacity
        key={item.cca2}
        disabled={isDisabled}
        style={[styles.countryItem, isDisabled && { opacity: 0.5 }]}
        onPress={() => { onSelectItems(item); handleClose(); }}
      >
        <CountryPickerCard data={item} />
      </TouchableOpacity>
    );
  }, [onSelectItems, handleClose, findDefaultValues]);

  const renderLastPickedSection = () => {
    if (!findDefaultValues) return null;
    return (
      <>
        <Text style={styles.labelTextStyle}>Last picked</Text>
        <TouchableOpacity
          style={styles.lastPickedContainer}
          onPress={() => {
            onSelectItems(findDefaultValues);
            handleClose();
          }}
        >
          <CountryPickerCard data={findDefaultValues} isSelected={true} />
        </TouchableOpacity>
      </>
    );
  };

  const renderFooterComponent = () => {
    if (page * COUNTY_PER_PAGE < filteredList.length) {
      return (
        <View style={styles.footer}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      );
    }
    return null;
  };

  const handleRefresh = async () => {
    setIsRefresh(true);
    await fetchCountryList();
    setIsRefresh(false);
  };

  return (
    <Modal animationType="slide" visible={isVisible} onRequestClose={handleClose} style={{ flex: 1 }} statusBarTranslucent>
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="rgba(217, 73, 104, 0.12)" />
        <PageBackgroundProvider style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={{ flex: 1 }}>
              <View style={styles.searchBarMainContainer}>
                <TouchableOpacity style={{ marginLeft: 8 }} onPress={handleClose}>
                  <Icon name="arrow-back" type="material" size={28} color={colors.primary} />
                </TouchableOpacity>
                <CustomSearchBar
                  placeholder="Search country..."
                  onSearchPress={() => { }}
                  onChangeText={handleSearchChange}
                  containerStyle={styles.searchBarContainer}
                  value={search}
                />
              </View>

              {renderLastPickedSection()}

              {loading ? (
                <View style={styles.loader}>
                  <LottieView source={IMAGES.LoadingSpinner} autoPlay loop style={{ width: 50, height: 50 }} />
                </View>
              ) : (
                <SectionList
                  ref={sectionListRef}
                  sections={groupedData}
                  keyExtractor={item => item.cca2}
                  renderItem={renderCountryItem}
                  renderSectionHeader={({ section }) => <Text style={styles.sectionHeader}>{section.title}</Text>}
                  refreshControl={
                    <RefreshControl
                      refreshing={isRefresh}
                      onRefresh={handleRefresh}
                      tintColor={colors.primary}
                      colors={[colors.primary]}
                    />
                  }
                  ListFooterComponent={renderFooterComponent}
                  contentContainerStyle={{ paddingBottom: 40 }}
                  showsVerticalScrollIndicator={false}
                  onScroll={handleScroll}
                  scrollEventThrottle={16}
                />
              )}
            </View>
          </SafeAreaView>
        </PageBackgroundProvider>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBarMainContainer: {
    marginTop: 8,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  searchBarContainer: {
    paddingHorizontal: 8,
    backgroundColor: "transparent",
    flex: 1,
  },
  sectionHeader: {
    fontSize: fontSize.lg,
    color: colors.black,
    fontWeight: "600",
    marginVertical: 4,
    marginLeft: 12,
  },
  labelTextStyle: {
    fontSize: 18,
    color: colors.black,
    fontWeight: "600",
    marginTop: 10,
    marginHorizontal: 20,
  },
  lastPickedContainer: {
    marginTop: 10,
    marginBottom: 15,
  },
  loader: {
    flex: 0.8,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    padding: 16,
    alignItems: "center",
  },
  countryItem: {},
});

export default CountryPickerModal;