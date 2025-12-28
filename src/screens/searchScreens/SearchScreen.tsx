import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Keyboard,
  ScrollView,
  StyleSheet,
  View, Text,
  Image,
  TextInput,
  TouchableOpacity, Modal,
  Platform
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicon from 'react-native-vector-icons/Ionicons';
import MaterialComIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import GradientBackground from '../../components/GradientBackground';
import CustomText from '../../components/CustomText';
import { colors } from '../../themes/theme';
import CustomTextInput from '../../components/CustomTextInput';
import LottieView from 'lottie-react-native';
import { MainStackParamList } from '../../navigation/MainStack';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';
import { SearchStackParamList } from '../../navigation/SearchStack';
import { Linking } from 'react-native';
import { Modal as CustomAlert } from '../homeScreens/component/CustomAlert';
import { useRoute } from '@react-navigation/native';
import { useCallback } from 'react';
import { KeyboardAvoidingView } from 'react-native';
import { statusBarHeight } from '../../utils/utils';
import { API_URLS } from '../../utils/apiUrls';
import PageBackgroundProvider from '../../components/page-provider/page-background-provider';
// import CustomTable, { TableHeader, TableRow, TableText } from '../../components/table/custom-table';

const { height: screenHeight } = Dimensions.get('window');
type NavigationProp = StackNavigationProp<SearchStackParamList, 'SearchDetailView'>;

const SearchScreen = () => {

  const route = useRoute();
  const navigation = useNavigation<NavigationProp>();
  const { searchQuery, memberID, type, isRedirection, findMeberId, userData } = route.params || {};
  const [lastSearchedId, setLastSearchedId] = useState('');
  // console.log('@@@@@@@ SearchScreen params =====>>>>>>>', type, isRedirection, route.params);

  // Replace your useEffect with this
  useEffect(() => {
    const searchValue = searchQuery || memberID;
    if (searchValue && searchValue !== lastSearchedId) {
      // console.log('New search parameter detected:', searchValue);
      const cleanedSearchValue = searchValue.replace(/[^0-9]/g, '').slice(0, 10);
      setSearchText(cleanedSearchValue);
      setLastSearchedId(cleanedSearchValue);
      setFoundMember(null);
      setNotFound(false);
      setSecurityRequired(false);
      setRawApiData(null);
      setVerifiedSecurityCode('');
      searchSubmit(cleanedSearchValue);
    }
  }, [searchQuery, memberID, lastSearchedId]);



  const inputRef = useRef<TextInput>(null);


  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [foundMember, setFoundMember] = useState<any>(null);
  const [rawApiData, setRawApiData] = useState(null);
  const [securityRequired, setSecurityRequired] = useState(false);

  const [securityCode, setSecurityCode] = useState('');

  const [securityCodeInput, setSecurityCodeInput] = useState('');
  const [verifiedSecurityCode, setVerifiedSecurityCode] = useState('');

  const [tempMemberData, setTempMemberData] = useState(null);
  const Publicview = foundMember?.publicView
  const Displaymode = foundMember?.displayMode



  useEffect(() => {
    const timeout = setTimeout(() => {
      inputRef.current?.focus();
    }, 300);

    return () => clearTimeout(timeout);
  }, []);

  const searchSubmit = useCallback(
    async (searchValue?: string) => {
      const query = searchValue || searchText;
      if (!query) return;

      // console.log('@@@@@@ searchSubmit =====>>>>>', query);
      Keyboard.dismiss();
      setLoading(true);
      setFoundMember(null);
      setNotFound(false);
      setSecurityRequired(false);

      try {
        const apiBaseUrl= API_URLS.BASE_URL;
        const response = await fetch(
          
          `${apiBaseUrl}erec-find-member?member_id=${query}`
        );
        const result = await response.json();

        // console.log('@@@@@@ searchSubmit result =====>>>>>', result);

        if (result.status === 'success' && result.data.memberData) {
          const member = result.data.memberData;
          const apiData = result.data;

          const primaryLocation = member.primaryCity && member.primaryState 
          ? `${member.primaryCity}, ${member.primaryState}`
          : 'N/A';

        const secondaryLocation = member.secondaryCity && member.secondaryState
          ? ` & ${member.secondaryCity}, ${member.secondaryState}`
          : '';

          // ✅ Set state for UI
          setFoundMember({
            id: member.memberNumber,
            name: `${member.firstName} ${member.lastName}`,
           location: primaryLocation + secondaryLocation,
            coMembers: Array.isArray(apiData.coMemberData)
              ? apiData.coMemberData
              : apiData.coMemberData
                ? [apiData.coMemberData]
                : [],
            childMembers: apiData.childMemberData || [],
            email: member.email,
            phone: member.phone,
            publicView: member.publicView,
            displayMode: member.displayMode,
            ...member,
          });
          setRawApiData(apiData);

          // ✅ Navigation
          if (isRedirection) {
            if (type === 'child') {
              const filteredChild = result.data.childMemberData?.filter(
                (child) => child.childId === Number(userData.child_id)
              );
              // console.log('@@@@@@ filteredChild =====>>>>>', filteredChild);

              if (filteredChild?.length) {
                navigation.navigate('SearchDetailView', {
                  memberData: filteredChild[0],
                  memberType: 'child',
                  childId: filteredChild[0].childId,   // ✅ fixed
                  memberid: member.memberNumber,       // ✅ safe
                  fullApiData: result.data,            // ✅ no stale state
                  displayMode: member.displayMode,
                  securityNum: null,
                });
              }
            } else {
              navigation.navigate('SearchDetailView', {
                memberData: member,
                memberType: type,                      // ✅ use local type
                childId: null,                         // ✅ no childId for non-child
                memberid: member.memberNumber,
                fullApiData: result.data,
                displayMode: member.displayMode,
                securityNum: null,
              });
            }
          }

        } else {
          setNotFound(true);
        }
      } catch (error) {
        console.error('Error fetching member:', error);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    },
    [searchText, type, isRedirection, navigation, userData]
  );

  const [isAlertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  const [searchVisible, setsearchVisible] = useState(false);
  const [searchMessage, setsearchMessage] = useState('');


  const verifySecurityCode = async () => {
    setLoading(true);
    try {
       const apiBaseUrl= API_URLS.BASE_URL;
      const response = await fetch(
        `${apiBaseUrl}erec-find-member?member_id=${searchText}&security_num=${securityCodeInput}`
      );
      const result = await response.json();
      setLoading(false);

      if (result.status === 'success' && result.data?.memberData) {
        const member = result.data.memberData;
        setFoundMember({
          id: member.memberNumber,
          name: `${member.firstName} ${member.lastName}`,
          location: `${member.primaryCity}, ${member.primaryState}`,
          coMembers: Array.isArray(result.data.coMemberData)
            ? result.data.coMemberData
            : result.data.coMemberData
              ? [result.data.coMemberData]
              : [],
          childMembers: result.data.childMemberData || [],
          email: member.email,
          phone: member.phone,
          ...member,
        });
        setRawApiData(result.data);
        setSecurityRequired(false);
        setVerifiedSecurityCode(securityCodeInput);
        setSecurityCodeInput('');
      } else {

        setAlertMessage(result.message || 'Invalid security code');
        setAlertVisible(true);
        // Alert.alert('Error', result.message || 'Invalid security code');
      }
    } catch (error) {
      console.error('Verification error:', error);
      setLoading(false);
      setsearchMessage('Verification failed');
      setsearchVisible(true);
      // Alert.alert('Error', result.message || 'Invalid security code');
      // Alert.alert('Error', 'Verification failed');
    }
  };

  const navigateToMemberDetails = (
    member: any,
    memberType: 'member' | 'comember' | 'child',
    primaryMemberNumber: string,
    childId: string | null = null
  ) => {
    // console.log('Navigating to details with: navigateToMemberDetails', { member, memberType, primaryMemberNumber, childId });
    navigation.navigate('SearchDetailView', {
      memberData: member,
      memberType: memberType,
      childId: childId,
      memberid: foundMember.id,
      fullApiData: rawApiData,
      displayMode: foundMember.displayMode,
      securityNum: verifiedSecurityCode
    });
  };
  const formatDisplayName = (item, displayMode, isChild = false) => {
    if (isChild) {
      return displayMode === '1'
        ? `${item.childfirstName || ''} ${item.childlastName || ''}`.trim()
        : `eREC Child Member (Age: ${item.childAge})`;
    }
    const memberid = foundMember?.memberNumber
    switch (displayMode) {
      case '1': // Full name
        return `${item.firstName || item.cofirstName || ''} ${item.lastName || item.colastName || ''}`.trim();

      case '2': // First name only
        return item.firstName || item.cofirstName || '';

      case '3': // Gender + Member + ID
        const gender = item.gender || item.cogender || 'Unknown';
        return `${gender} eREC Member (${memberid})`;

      default:
        return `${item.firstName || item.cofirstName || ''} ${item.lastName || item.colastName || ''}`.trim();
    }
  };

  const renderMemberCard = (member, title, isPrimary = false, isCoMember = false) => {
    const displayName = formatDisplayName(member, Displaymode, false);
     const primaryLocation = member.primaryCity && member.primaryState 
    ? `${member.primaryCity}, ${member.primaryState}`
    : 'N/A';
  const secondaryLocation = member.secondaryCity && member.secondaryState
    ? ` & ${member.secondaryCity}, ${member.secondaryState}`
    : '';
  const location = primaryLocation + secondaryLocation;

    return (
      <View style={styles.memberCard}>
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <MaterialComIcons name="account-group-outline" size={26} color={colors.primary} />
            <CustomText
              text={title}
              fontSize={17}
              fontWeight="bold"
              color={colors.black}
              style={styles.headerText}
            />
          </View>
        
        </View>


        <View style={styles.tableContainer}>
          <View style={styles.tableRow}>
            <View style={styles.tableCellLeft}>
              <CustomText
                text={isPrimary ? "Member" : isCoMember ? "Co-Member Name" : "Name"}
                fontSize={14}
                color={colors.black_light}
                fontWeight="500"
              />
            </View>
            <View style={styles.tableCellRight}>
              {isPrimary ? (
                <TouchableOpacity onPress={() => navigateToMemberDetails(member, 'member')}>
                  <CustomText
                    text={displayName}
                    fontSize={14}
                    color={colors.primary}
                    fontWeight="500"
                    style={styles.underlineText}
                  />
                </TouchableOpacity>
              ) : (
                <CustomText
                  text={displayName}
                  fontSize={14}
                  color={colors.primary}
                  fontWeight="500"
                />
              )}
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.tableRow}>
            <View style={styles.tableCellLeft}>
              <CustomText text="Location" fontSize={14} color={colors.black_light} fontWeight="500" />
            </View>
            <View style={styles.tableCellRight}>
              <CustomText
                text={location}
                fontSize={14}
                color={colors.black}
                fontWeight="500"
              />
            </View>
          </View>
        </View>
      </View>
    );
  };


  const renderCoMember = (member, index) => {
    const displayName = formatDisplayName(member, Displaymode, false);
    // const city = member?.coprimaryCity?.trim();
    // const state = member?.coprimaryState?.trim();
     const primaryLocation = member.coprimaryCity && member.coprimaryState 
    ? `${member.coprimaryCity}, ${member.coprimaryState}`
    : 'N/A';
   const secondaryLocation = member.cosecondaryCity && member.cosecondaryState
    ? ` & ${member.cosecondaryCity}, ${member.cosecondaryState}`
    : '';
  const location = primaryLocation + secondaryLocation;


    return (
      <View style={styles.memberCard}>
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <MaterialComIcons name="account-group-outline" size={26} color={colors.primary} />
            <CustomText
              text="Co-Members List"
              fontSize={16}
              fontWeight="bold"
              color={colors.black}
              style={styles.headerText}
            />
          </View>
       
        </View>

        <View style={styles.tableContainer}>
          <View style={styles.tableRow}>
            <View style={styles.tableCellLeft}>
              <CustomText
                text="Co-Member"
                fontSize={14}
                color={colors.black_light}
                fontWeight="500"
              />
            </View>
            <View style={styles.tableCellRight}>
              <TouchableOpacity onPress={() => navigateToMemberDetails(member, 'comember')}>
                <CustomText
                  text={displayName}
                  fontSize={14}
                  color={colors.primary}
                  fontWeight="500"
                  style={styles.underlineText}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.tableRow}>
            <View style={styles.tableCellLeft}>
              <CustomText text="Location" fontSize={16} color={colors.black_light} fontWeight="500" />
            </View>
            <View style={styles.tableCellRight}>
              <CustomText
                text={location}
                fontSize={14}
                color={colors.black}
                fontWeight="500"
              />
            </View>
          </View>
        </View>
      </View>
    );
  };


  const renderChildMembersTable = (childMembers) => {
    if (!childMembers || childMembers.length === 0) return null;

    return (
      <View style={styles.memberCard}>
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <MaterialComIcons name="account-group-outline" size={26} color={colors.primary} />
            <CustomText
              text="Child Members List"
              fontSize={16}
              fontWeight="bold"
              color={colors.black}
              style={styles.headerText}
            />
          </View>
          
        </View>

        <View style={styles.childTable}>
          {childMembers.map((child, index) => {
            const displayName = formatDisplayName(child, Displaymode, true);

            return (
              <View key={`child-${child.childId || index}`}>
                <View style={styles.childRow}>
                  <View style={styles.childLeft}>
                    <CustomText
                      text={`Child Member ${index + 1}`}
                      fontSize={14}
                      color={colors.black}
                      fontWeight="500"
                    />
                  </View>
                  <TouchableOpacity
                    onPress={() => navigateToMemberDetails(child, 'child', foundMember.memberNumber, child.childId)}
                    style={styles.tableCellRight}
                  >
                    <CustomText
                      text={displayName}
                      fontSize={14}
                      color={colors.primary}
                      fontWeight="500"
                      // marginRight={55}
                      style={styles.underlineText}
                    />
                  </TouchableOpacity>
                </View>
                {index !== childMembers.length - 1 && <View style={styles.divider} />}
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  const renderRestrictedAccess = () => (
    <View style={{ flex: 1 }}>
      <CustomText
        text={`eREC Member ID: ${foundMember?.id}`}
        fontSize={18}
        fontWeight="bold"
        color={colors.black}
        style={{ ...styles.memberIdText, marginTop: 15 }}
      />
      <CustomText
        text="You have located the members listed below. Please select the member whose emergency contact information you wish to view."
        fontSize={15}
        color={colors.black}
        style={styles.instructionText}
      />

      <View style={styles.restrictedContainer}>
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <MaterialComIcons name="account-group-outline" size={26} color={colors.primary} />
            <CustomText
              text="Restricted Access view"
              fontSize={18}
              fontWeight="bold"
              color={colors.black}
              style={styles.headerText}
            />
          </View>
         
        </View>
        <CustomText
          text="This eREC Member only allows access to their information by use of our 24 hour call center."
          fontSize={15}
          color={colors.black}
          style={styles.restrictedText}
        />
        <View style={{ flexDirection: 'row', paddingVertical: 5, marginVertical: 10 }}>
          <CustomText
            text="Please call toll free:"
            fontSize={16}
            color={colors.black}
            style={styles.restrictedText}
          />
          <TouchableOpacity
            onPress={() => Linking.openURL(`tel:18885143732`)}
          >
            <CustomText
              text="1-888-514-eREC (3732)"
              fontSize={16}
              fontWeight="bold"
              color={colors.primary}
              style={styles.restrictedPhone}
            />
          </TouchableOpacity>

        </View>
        <View style={{ flexDirection: 'row', paddingVertical: 5, }}>
          <CustomText
            text="Local phone number:"
            fontSize={16}
            color={colors.black}
            style={styles.restrictedText}
          />
          <TouchableOpacity
            onPress={() => Linking.openURL(`tel:14048069540`)}
          >
            <CustomText
              text="1-404-806-9540"
              fontSize={16}
              fontWeight="bold"
              color={colors.primary}
              style={styles.restrictedPhone}
            />
          </TouchableOpacity>
        </View>
        <CustomText
          text="Select option #1 and provide the representative with the member ID to find emergency contact information."
          fontSize={15}
          color={colors.black}
          style={[styles.restrictedText, styles.lastText]}
        />
        <Image
          source={require('../../assets/images/customer.jpg')}
          style={{ width: '100%', height: 200, alignSelf: 'center', paddingBottom: 44, borderRadius: 18, resizeMode: 'stretch' }}

        />
      </View>
    </View>
  );
  return (
    <PageBackgroundProvider>
      <View style={styles.flexContainer}>
        <View style={styles.searchRow}>
          <View style={{ alignSelf: 'center', width: "10%", top: 5 }}>
            <TouchableOpacity style={styles.backButton}
              onPress={() => navigation.goBack()}>
              <Icon name="arrow-back" size={27} color={colors.primary} />
            </TouchableOpacity>
          </View>

          <CustomTextInput
            inputRef={inputRef}
            rightIcon="search"
            style={[styles.searchInput, isFocused && styles.searchInputFocused]}
            placeholder="Enter eREC ID to find members:"
            onChangeText={(text) => {
              const numbersOnly = text.replace(/[^0-9]/g, '');
              setSearchText(numbersOnly.slice(0, 10));
            }}
            value={searchText}
            buttonSubmit={() => searchSubmit(searchText)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            keyboardType="number-pad"
            maxLength={10}
            placeholderTextColor={colors.disabledGrey}
          />

        </View>

        {loading && (
          <View style={styles.messageContainer}>
            <LottieView
              source={require('../../assets/animations/loading/loading.json')}
              style={styles.loadingAnimation}
              autoPlay
              loop
            />
            <CustomText text="Please wait" fontSize={14} fontWeight="bold" color={colors.black} />
            <CustomText
              text={`We are finding details of Member ID: ${searchText}`}
              fontSize={12}
              color={colors.black}
            />
          </View>
        )}



        {Publicview === '0' ? (
          renderRestrictedAccess()
        ) : (
          <View style={{ flex: 1 }}>
            {foundMember && (
              <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1, marginTop: 20 }}
              >
                <ScrollView style={styles.memberContainer} showsVerticalScrollIndicator={false}>
                  <CustomText
                    text={`eREC Member ID: ${foundMember?.id}`}
                    fontSize={18}
                    fontWeight="bold"
                    color={colors.black}
                    style={styles.memberIdText}
                  />
                  <CustomText
                    text="You have located the members listed below. Please select the member whose emergency contact information you wish to view."
                    fontSize={15}
                    color={colors.black}
                    style={styles.instructionText}
                  />

                  {renderMemberCard(foundMember, 'Members List', true)}
                  {foundMember?.coMembers?.length > 0 &&
                    foundMember?.coMembers.map((coMember: any, index: number) =>
                      renderCoMember(coMember, index)
                    )}
                  {renderChildMembersTable(foundMember?.childMembers)}
                </ScrollView>
              </KeyboardAvoidingView>
            )}

            {loading && (
              <View style={styles.messageContainer}>
                <LottieView
                  source={require('../../assets/animations/loading/loading.json')}
                  style={styles.loadingAnimation}
                  autoPlay
                  loop
                />
                <CustomText text="Please wait" fontSize={15} fontWeight="bold" color={colors.black} />
                <CustomText
                  text={`We are finding the details of Member ID: ${searchText}`}
                  fontSize={12}
                  color={colors.black}
                />
              </View>
            )}
          </View>
        )}
        <Modal
          visible={notFound}
          animationType="slide"

          statusBarTranslucent={true}
          onRequestClose={() => setNotFound(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <MaterialComIcons name="account-minus-outline" size={28} color={colors.primary} />
              <CustomText
                text={`No results found for member ID: ${searchText}.`}
                fontSize={12.5}
                fontWeight="bold"
                color={colors.black}
                style={{ textAlign: 'center', marginBottom: 5, marginVertical: 12 }}
              />
              <CustomText
                text="Please recheck the ID entered, and search again."
                fontSize={12}
                color={colors.black}
                style={{ textAlign: 'center', marginBottom: 20 }}
              />
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => {
                  setNotFound(false);
                  setSearchText('');
                  setFoundMember(null);
                }}
              >
                <CustomText
                  style={styles.modalButtonText}
                  text="Search Again"
                  fontSize={16}
                  fontWeight="bold"
                  color={colors.white}
                />
              </TouchableOpacity>
            </View>
          </View>
        </Modal>


        <Modal
          visible={securityRequired}
          animationType="slide"
          transparent={true}
          statusBarTranslucent={true}
          onRequestClose={() => setSecurityRequired(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <MaterialComIcons name="account-remove-outline" size={30} color={colors.primary} />
              <Text style={styles.modalTitle}>Enter the 3-digit Security Code</Text>

              <CustomTextInput
                placeholder="Security Code"
                keyboardType="numeric"
                maxLength={3}
                value={securityCodeInput}
                editable={true}
                onChangeText={(text) => {
                  console.log('Input changed:', text);
                  setSecurityCodeInput(text);
                }}
                style={styles.securityInput}
                onFocus={() => console.log('Input focused')}
                onBlur={() => console.log('Input blurred')}
                rightIcon='search'
              />



              <TouchableOpacity
                style={[styles.modalButton, styles.verifyButton]}
                onPress={verifySecurityCode}
                disabled={securityCodeInput.length < 3}
              >
                <Text style={styles.modalButtonText}>Search</Text>
              </TouchableOpacity>
              {/* </View> */}
            </View>
          </View>
        </Modal>

        <CustomAlert
          visible={isAlertVisible}
          title="Error"
          body={alertMessage}
          onClose={() => setAlertVisible(false)}

        />
        <CustomAlert
          visible={searchVisible}
          title="Error"
          body={searchMessage}
          onClose={() => setauthentication(false)}

        />

      </View>
    </PageBackgroundProvider>
  );
};

const styles = StyleSheet.create({
  flexContainer: {
    flex: 1,
    paddingHorizontal: 10,
    // marginTop: Platform.OS === 'ios' ? statusBarHeight + 40 : statusBarHeight,
  },
  container: { paddingBottom: 30 },
  searchRow: {
    flexDirection: 'row',
    // alignItems: 'center',
    // marginBottom: 25,
  },
  backButton: { marginRight: 10, },
  searchInput: {
    flex: 1,
    borderRadius: 9,
    height: 50,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
  },
  searchInputFocused: {
    borderWidth: 1,
    borderColor: colors.primary,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    alignSelf: 'center',
    borderColor: colors.black_light2,
    width: '100%',
  },

  modalTitle: {
    fontSize: 16,
    marginTop: 12,
    fontWeight: 'bold',
    marginBottom: 10,
    color: colors.black,
  },
  securityInput: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: colors.black_light2a,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 20,
    textAlign: 'center',
    fontSize: 18,
    backgroundColor: 'white',
    color: 'black',
  },

  // modalButton: {
  //   flex: 1,
  //   padding: 10,
  //   borderRadius: 5,
  //   alignItems: 'center',
  //   marginHorizontal: 5,
  //   backgroundColor: colors.gray_light,
  // },
  verifyButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    alignSelf: 'center',
    borderColor: colors.black_light2,
    width: '100%',
  },
  modalButtonText: {
    color: colors.white,
    fontWeight: 'bold',
    textAlign: 'center'

  },
  messageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: screenHeight * 0.7,
    paddingHorizontal: 20,
  },
  notFoundAnimation: {
    width: 120,
    height: 120,
    marginBottom: 10,
  },
  loadingAnimation: {
    width: 50,
    height: 50,
    marginBottom: 20,
  },
  memberContainer: { marginTop: 20, paddingHorizontal:6 },
  memberIdText: { marginBottom: 0, textAlign: 'center' },
  instructionText: { marginBottom: 20, lineHeight: 22, marginVertical: 15,  },
  memberCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 20,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 0.3,
    borderBottomColor: colors.black_light2a,
    paddingBottom: 12,
    marginBottom: 18,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerText: { marginLeft: 10 },
  tableContainer: {
    borderWidth: 1,
    borderRadius: 12,
    borderColor: colors.black_light2a,
    paddingHorizontal: 15,
    marginBottom: 3,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 5,
  },
  tableCellLeft: {
    flex: 1,
    paddingRight: 10,
  },
  tableCellRight: {
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.black_light2a,
    marginLeft: -15,
    marginRight: -15,
    marginVertical: 5,
  },
  underlineText: {
    textDecorationLine: 'underline',
  },
  childTable: {
    borderWidth: 1,
    borderColor: colors.black_light2a,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  childRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  childLeft: {
    flex: 1,

  },
  restrictedContainer: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 20,
    // marginTop: -80,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  restrictedTitle: {
    textAlign: 'center',
    marginBottom: 15,
  },
  restrictedText: {
    marginBottom: 10,
    // lineHeight: 22,
  },
  restrictedPhone: {
    marginBottom: 15,
    marginHorizontal: 18,
    textDecorationLine: 'underline'
    // marginVertical:12
    // textAlign: 'center',
  },
  lastText: {
    marginTop: 10,
    marginBottom: 22,
  },
});

export default SearchScreen;