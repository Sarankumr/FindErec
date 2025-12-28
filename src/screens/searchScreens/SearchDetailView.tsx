import { RouteProp, useRoute } from '@react-navigation/native';
import React, { useState, useEffect, useCallback } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
  Text,
  TextStyle,
  TouchableOpacity,
  Linking,
  ImageStyle,
  Pressable
} from 'react-native';
import { SearchStackParamList } from '../../navigation/SearchStack';
import GradientBackground from '../../components/GradientBackground';
import CustomTextInput from '../../components/CustomTextInput';
import CustomText from '../../components/CustomText';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import MaterialComIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors, fontSize } from '../../themes/theme';
import MainCustomButton from '../../components/mainButtonComponents/MainCustomButton';

import CustomTable, {
  TableHeader,
  TableRow,
  TableText,
} from '../../components/table/custom-table';
import { StackNavigationProp } from '@react-navigation/stack';
import LoaderComponent from '../../components/LoaderComponent';
import { formatEnteredPhoneNumber } from '../../utils/utils';
import { API_URLS } from '../../utils/apiUrls';
import PageBackgroundProvider from '../../components/page-provider/page-background-provider';

type SearchDetailRouteProp = RouteProp<SearchStackParamList, 'SearchDetailView'>;
type NavigationProp = StackNavigationProp<SearchStackParamList, 'SearchDetailView'>;
const SearchDetailView = ({ }) => {

  const route = useRoute<SearchDetailRouteProp>();
  const navigation = useNavigation<NavigationProp>();

  const {
    memberData,
    memberType,
    memberid,
    childId,
    displayMode,
    fullApiData,
    securityNum
  } = route.params;

  // console.log('SearchDetailView params:', route.params);

  const [memberDetails, setMemberDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFocused, setIsFocused] = useState(false);
  const [searchText, setSearchText] = useState('');

  useFocusEffect(
    useCallback(() => {
      if (memberType === 'child' && childId) {
        fetchChildMemberDetails();
      } else {
        fetchMemberDetails();
      }
    }, [memberType, childId, securityNum, memberid])
  );

  const fetchMemberDetails = async () => {
    try {
      setLoading(true);
      const apiBaseUrl = API_URLS.BASE_URL;
      const baseUrl = `${apiBaseUrl}erec-find-member`;
      const params = new URLSearchParams({
        member_id: memberid,
        type: memberType
      });
      //  console.log('params member Num:', params);
      if (securityNum) {
        params.append('security_num', securityNum);
      }

      const url = `${baseUrl}?${params.toString()}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === 'success') {
        setMemberDetails(data.data);
        // console.log('Member Details:', data.data);
      } else {
        setError(data.message || 'Failed to fetch member details');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchChildMemberDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const apiBaseUrl = API_URLS.BASE_URL;

      const baseUrl = `${apiBaseUrl}erec-find-member`;
      const params = new URLSearchParams({
        member_id: memberid,
        type: memberType,
        child_id: childId

      });
      //  console.log('111params', params);
      if (securityNum) {
        params.append('security_num', securityNum);
      }

      const url = `${baseUrl}?${params.toString()}`;
      const response = await fetch(url);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === 'success') {
        setMemberDetails(data.data);
        // console.log('Child Member Details:', data.data);
      } else {
        throw new Error(data.message || "Unknown API error");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const specificChildData = memberDetails?.childMemberData?.find(child => child?.childId === childId);
  const formatPhone = (phone) => {
    if (!phone) return 'N/A';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    }
    return phone;
  };

  const formatDisplayName = (item, displayMode, isChild = false) => {
    if (!item) return 'N/A';

    if (isChild) {
      const name = `${memberData.childfirstName || ''} ${memberData.childlastName || ''}`.trim();
      return displayMode === '1' && name ? name : 'eREC Child Member';
    }

    const memberId = item.memberNumber || item.coMemberId || memberid || '';
    const firstName = item.firstName || item.cofirstName || '';
    const lastName = item.lastName || item.colastName || '';

    switch (displayMode) {
      case '1':
        return `${firstName} ${lastName}`.trim();
      case '2':
        return `${firstName} (${memberId})`.trim();
      case '3':
        const gender = (item.gender || item.cogender || membersection?.gender || 'Unknown').toLowerCase();
        const formattedGender = gender.charAt(0).toUpperCase() + gender.slice(1);
        return `${formattedGender} eREC Member (${memberId})`;
      default:
        return `${firstName} ${lastName}`.trim();
    }
  };

  const handleContactClick = (contact: any, currentMemberType: string) => {
    try {
      setLoading(true);

      let targetMemberType = 'member';
      let targetMemberId = memberid;
      let targetChildId = null;
      let memberData = contact;

      // Determine the target member type and ID based on current context
      if (currentMemberType === 'member') {
        // Clicking on member from member view -> go to co-member
        targetMemberType = 'comember';
        targetMemberId = contact.member_id || memberid;
      } else if (currentMemberType === 'comember') {
        // Clicking on co-member from co-member view -> go to member
        targetMemberType = 'member';
        targetMemberId = contact.member_id || memberid;
      } else if (currentMemberType === 'child') {
        // If we're in child view and clicking on parent/co-member
        if (contact.relationship === 'Co-Member') {
          // Clicking on co-member from child view -> go to co-member view
          targetMemberType = 'comember';
          targetMemberId = memberid; // Use the main member ID
          memberData = memberDetails?.coMemberData || contact;
        } else {
          // Clicking on parent from child view -> go to member view
          targetMemberType = 'member';
          targetMemberId = memberid; // Use the main member ID
          memberData = memberDetails?.memberData || contact;
        }
      }

      // console.log('Switching from:', currentMemberType, 'to:', targetMemberType, 'with ID:', targetMemberId, 'Contact:', contact);

      // Replace current screen with new member data
      navigation.navigate('SearchDetailView', {
        memberData: memberData,
        memberType: targetMemberType,
        memberid: targetMemberId,
        childId: targetChildId,
        displayMode: displayMode,
        fullApiData: fullApiData,
        securityNum: securityNum
      });

    } catch (error) {
      console.error('Error handling contact click:', error);
      setError('Failed to load member details');
      setLoading(false);
    }
  };

  const tableHeaders = [
    {
      id: 1,
      key: 'name',
      title: 'Name',
      headerContainerStyle: { flex: 1, backgroundColor: colors.black_light3 },
      rowContainerStyle: { flex: 1 },
      renderCell: (rowData, rowIndex) => {
        const nameContent = rowData?.rowValues?.[0]?.transformerContent;

        if (nameContent && typeof nameContent === 'function') {
          return nameContent();
        }

        const rawValue = rowData?.rowValues?.[0];
        const cellValue = typeof rawValue === 'object' && rawValue !== null ? rawValue.value : rawValue;

        if (cellValue === undefined || cellValue === null || cellValue === '') {
          return <Text style={styles.emptyCellTextStyle}>-</Text>;
        }

        return (
          <Text style={styles.cellText}>
            {String(cellValue)}
          </Text>
        );
      },
    },
    {
      id: 2,
      key: 'relationship',
      title: 'Relationship',
      headerContainerStyle: { flex: 1, backgroundColor: colors.black_light3 },
      rowContainerStyle: { flex: 1 },
      renderCell: (rowData, rowIndex) => {
        const relationshipContent = rowData?.rowValues?.[1]?.transformerContent;

        if (relationshipContent && typeof relationshipContent === 'function') {
          return relationshipContent();
        }

        const rawValue = rowData?.rowValues?.[1];
        const cellValue = typeof rawValue === 'object' && rawValue !== null ? rawValue.value : rawValue;

        if (cellValue === undefined || cellValue === null || cellValue === '') {
          return <Text style={styles.emptyCellTextStyle}>-</Text>;
        }

        return (
          <Text style={styles.cellText}>
            {String(cellValue)}
          </Text>
        );
      },
    },
    {
      id: 3,
      key: 'home',
      title: 'Emergency Contact',
      headerContainerStyle: { flex: 1, backgroundColor: colors.black_light3 },
      rowContainerStyle: { flex: 1 },
      renderCell: (rowData, rowIndex) => {
        const emergencyContent = rowData?.rowValues?.[2]?.transformerContent;

        if (emergencyContent && typeof emergencyContent === 'function') {
          return emergencyContent();
        }

        return <Text style={styles.emptyCellTextStyle}>-</Text>;
      },
    },
  ];


  const transformContactsToTableData = (contacts: any[], currentMemberType: string, isEmergencyContact = false) => {
    // console.log('RAW CONTACTS DATA:', contacts); 
    return contacts.map((contact, index) => ({
      id: index,
      other_data: contact,
      rowValues: [
        {
          id: 1,
          transformerContent: () => {
            // For emergency contacts, always show the name without clickable link
            if (isEmergencyContact) {
              const displayName = `${contact.first_name || ''} ${contact.last_name || ''}`.trim() || 'N/A';
              return <Text style={styles.cellText}>{displayName}</Text>;
            }

            // For regular contacts, keep the existing clickable logic
            const displayName = formatDisplayName({
              firstName: contact.first_name,
              lastName: contact.last_name,
              memberNumber: contact.member_id || memberid,
              gender: contact.gender || membersection?.gender,
            }, displayMode);

            const isClickable = index === 0;

            if (isClickable) {
              return (
                <TouchableOpacity onPress={() => handleContactClick(contact, currentMemberType)}>
                  <Text style={{
                    textDecorationLine: 'underline',
                    color: colors.primary,
                    fontSize: 12
                  }}>
                    {displayName}
                  </Text>
                </TouchableOpacity>
              );
            }
            return <Text style={styles.cellText}>{displayName}</Text>;
          },
        },
        {
          id: 2,
          transformerContent: () => (
            <Text>{contact.relationship || 'N/A'}</Text>
          ),
        },
        {
          id: 3,
          transformerContent: () => {
            // Unified phone data structure with proper dial code mapping
            const phoneGroups = [
              {
                label: 'Home',
                numbers: [
                  {
                    number: formatEnteredPhoneNumber(contact.primary_phone_home || ''),
                    dial: contact.phone_dial_code ?? contact?.phone_home_dial_code ?? contact?.primary_phone_home_dial_code,
                  },
                  {
                    number: formatEnteredPhoneNumber(contact.secondary_phone_home || ''),
                    dial: contact.secondary_phone_home_dial_code ?? contact?.secondary_home_dial_code,
                  }
                ]
              },
              {
                label: 'Mobile',
                numbers: [
                  {
                    number: formatEnteredPhoneNumber(contact.primary_phone_mobile || ''),
                    dial: contact.phone_mobile_dial_code ?? contact?.primary_phone_mobile_dial_code,
                  },
                  {
                    number: formatEnteredPhoneNumber(contact.secondary_phone_mobile || ''),
                    dial: contact.secondary_phone_mobile_dial_code ?? contact?.secondary_mobile_dial_code,
                  }
                ]
              },
              {
                label: 'Work',
                numbers: [
                  {
                    number: formatEnteredPhoneNumber(contact.primary_phone_work || ''),
                    dial: contact.phone_work_dial_code ?? contact?.primary_phone_work_dial_code,
                  },
                  {
                    number: formatEnteredPhoneNumber(contact.secondary_phone_work || ''),
                    dial: contact.secondary_phone_work_dial_code ?? contact?.secondary_work_dial_code,
                  }
                ]
              }
            ];

            const validPhoneGroups = phoneGroups.filter(group =>
              group.numbers.some(item => item.number && item.number !== 'N/A')
            );

            return (
              <View style={{ gap: 12, marginTop: 5, width: '100%' }}>
                {validPhoneGroups.map((group, groupIndex) => {
                  const nextHasValue = validPhoneGroups[groupIndex + 1];
                  const validNumbers = group.numbers.filter(item => item.number && item.number !== 'N/A');

                  if (validNumbers.length === 0) return null;

                  return (
                    <View key={group.label} style={styles.emergencyContactCellContainer(!!nextHasValue)}>
                      <Text style={{ ...styles.emptyCellTextStyle, textAlign: 'left', marginBottom: 4 }}>
                        {group.label}
                      </Text>
                      <View style={{ gap: 2 }}>
                        {validNumbers.map((item, phoneIndex) => (
                          <TouchableOpacity
                            key={phoneIndex}
                            disabled={!item.number || item.number === 'N/A'}
                            onPress={() => item.number && Linking.openURL(`tel:${item.dial ? `+${item.dial}` : ''}${item.number.replace(/-/g, '')}`)}
                          >
                            <Text style={styles.memberStatusRowTextStyle}>
                              {item.dial ? `+${item.dial} ` : ''}{item.number}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  );
                })}
              </View>
            );
          },
        },
      ],
    }));
  };

  const formatChildRelationship = (rel: string | undefined | null) => {
    if (!rel) return 'N/A';
    const relLower = rel.toLowerCase();
    if (['son', 'daughter'].includes(relLower)) return 'Parent';
    if (['grandson', 'granddaughter'].includes(relLower)) return 'Grandparent';
    return rel;
  };
  const membersection = memberDetails?.memberData;
  const alertmsg = memberDetails?.memberSpecialAlert?.alert_message;
  const comemberData = memberDetails?.memberContacts || [];
  const comemberContacts = memberDetails?.coMemberContacts || [];

  const triggerSearch = () => {
    console.log("press")
    if (searchText && searchText.length > 0) {
      navigation.replace('Search', { searchQuery: searchText });
    }
  };
  return (
    <PageBackgroundProvider isLoading={loading}>
      <View style={styles.flexContainer}>
        <View style={styles.searchRow}>
          <View style={{ alignSelf: 'center', width: "10%", top: 5 }}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Icon name="arrow-back" size={27} color={colors.primary} />
            </TouchableOpacity>
          </View>
          <CustomTextInput
            rightIcon="search"
            style={[styles.searchInput, isFocused && styles.searchInputFocused]}
            placeholder="Enter eREC ID to find members:"
            placeholderTextColor={colors.black_light2a}
            onChangeText={(text) => {
              const numbersOnly = text.replace(/[^0-9]/g, '');
              setSearchText(numbersOnly.slice(0, 10));
            }}
            keyboardType="numeric"
            value={searchText}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            returnKeyType="search"
            buttonSubmit={triggerSearch}
          />

        </View>


        <Text style={styles.resultText}>Search Results for Member ID: {memberid}</Text>
        <Text style={styles.memberHeaderText}>
          {(() => {
            const member = memberType === 'child' ? memberDetails?.childMemberData :
              memberType === 'comember' ? memberDetails?.coMemberData :
                membersection;
            return `${formatDisplayName(member, displayMode, memberType === 'child')}'s Emergency Contacts`;
          })()}
        </Text>

        <CustomText
          text="You have located the members listed below. Please select the member whose emergency contact information you wish to view."
          fontSize={15}
          color={colors.black}
          style={{
            width: '100%',
            flexWrap: 'wrap',
            flexShrink: 0,
          }}
        />
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" bounces={false}>

          {memberType === 'member' && (
            <>
              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialComIcons name="account-group-outline" size={22} color={colors.primary} />
                  <View style={{ marginLeft: 8 }}>
                    <CustomText
                      text="Members List"
                      fontSize={18}
                      fontWeight="bold"
                      color={colors.black}
                    />
                  </View>
                </View>
                <View style={styles.memberInfoContainer}>
                  <View style={styles.memberInfoRow}>
                    <Text style={styles.label}>Member Name</Text>
                    <Text style={styles.memberValue}>
                      {formatDisplayName(membersection, displayMode)}
                    </Text>
                  </View>
                  <View style={styles.memberInfoRow}>
                    <Text style={styles.label}>Location</Text>
                    <Text style={styles.locationText}>
                      {membersection?.primaryCity && membersection?.primaryState
                        ? `${membersection.primaryCity}, ${membersection.primaryState}`
                        : 'N/A'
                      }
                      {membersection?.secondaryCity && membersection?.secondaryState &&
                        ` & ${membersection.secondaryCity}, ${membersection.secondaryState}`
                      }
                      {(!membersection?.primaryCity || !membersection?.primaryState) &&
                        membersection?.secondaryCity && membersection?.secondaryState &&
                        `${membersection.secondaryCity}, ${membersection.secondaryState}`
                      }
                    </Text>
                  </View>
                  <View style={styles.lastMemberInfoRow}>
                    <Text style={styles.label}>Special Alert Message</Text>
                    <Text style={styles.alertValue}>{alertmsg ? alertmsg : 'N/A'}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Icon name="person-circle-sharp" size={24} color={colors.primary} />
                  <View style={{ marginLeft: 8 }}>
                    <CustomText
                      text="In an event of emergency please notify the following individuals:"
                      fontSize={18}
                      fontWeight="bold"
                      color={colors.black}
                    />
                  </View>
                </View>

                <CustomTable
                  tableHead={tableHeaders}
                  tableData={transformContactsToTableData(comemberData, 'member')}
                />
              </View>
            </>
          )}

          {memberType === 'comember' && (
            <>
              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialComIcons name="account-group-outline" size={22} color={colors.primary} />
                  <View style={{ marginLeft: 8 }}>
                    <CustomText
                      text="Co-Members List"
                      fontSize={18}
                      fontWeight="bold"
                      color={colors.black}
                    />
                  </View>
                </View>
                <View style={styles.memberInfoContainer}>
                  <View style={styles.memberInfoRow}>
                    <Text style={styles.label}>Co-Member</Text>
                    <Text style={styles.memberValue}>
                      {formatDisplayName(memberDetails?.coMemberData, displayMode)}
                    </Text>
                  </View>
                  <View style={styles.memberInfoRow}>
                    <Text style={styles.label}>Location</Text>
                    <Text style={styles.locationText}>
                      {memberDetails?.coMemberData ? (
                        memberDetails.coMemberData.coprimaryCity && memberDetails.coMemberData.coprimaryState ? (
                          <>
                            {`${memberDetails.coMemberData.coprimaryCity}, ${memberDetails.coMemberData.coprimaryState}`}
                            {memberDetails.coMemberData.cosecondaryCity &&
                              memberDetails.coMemberData.cosecondaryState &&
                              ` & ${memberDetails.coMemberData.cosecondaryCity}, ${memberDetails.coMemberData.cosecondaryState}`}
                          </>
                        ) : memberDetails.coMemberData.cosecondaryCity && memberDetails.coMemberData.cosecondaryState ? (
                          `${memberDetails.coMemberData.cosecondaryCity}, ${memberDetails.coMemberData.cosecondaryState}`
                        ) : (
                          'N/A'
                        )
                      ) : (
                        'N/A'
                      )}
                    </Text>

                  </View>
                  <View style={styles.lastMemberInfoRow}>
                    <Text style={styles.label}>Special Alert Message</Text>
                    <Text style={styles.alertValue}>
                      {memberDetails?.coMemberSpecialAlert?.alert_message || 'N/A'}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Icon name="person-circle-sharp" size={24} color={colors.primary} />
                  <View style={{ marginLeft: 8 }}>
                    <CustomText
                      text="In an event of emergency please notify the following individuals:"
                      fontSize={18}
                      fontWeight="bold"
                      color={colors.black}
                    />
                  </View>
                </View>

                <CustomTable
                  tableHead={tableHeaders}
                  tableData={transformContactsToTableData(comemberContacts, 'comember')}

                />
              </View>
            </>
          )}

          {memberType === 'child' && (
            <>
              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialComIcons name="account-group-outline" size={22} color={colors.primary} />
                  <View style={{ marginLeft: 8 }}>
                    <CustomText
                      text="Child Members List"
                      fontSize={18}
                      fontWeight="bold"
                      color={colors.black}
                    />
                  </View>
                </View>
                <View style={styles.memberInfoContainer}>
                  <View style={styles.memberInfoRow}>
                    <Text style={styles.label}>Child Name</Text>
                    <Text style={styles.memberValue}>
                      {specificChildData ? `${specificChildData.childfirstName || ''} ${specificChildData.childlastName || ''}`.trim() : 'N/A'}
                    </Text>
                  </View>
                  <View style={styles.memberInfoRow}>
                    <Text style={styles.label}>Age</Text>
                    <Text style={styles.memberValue}>
                      {specificChildData?.childAge || 'N/A'}
                    </Text>
                  </View>
                  <View style={styles.lastMemberInfoRow}>
                    <Text style={styles.label}>Special Alert Message</Text>
                    <Text style={styles.alertValue}>
                      {specificChildData?.specialAlert || 'N/A'}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Icon name="person-circle-sharp" size={24} color={colors.primary} />
                  <View style={{ marginLeft: 8 }}>
                    <CustomText
                      text="In an event of emergency please notify the following individuals:"
                      fontSize={18}
                      fontWeight="bold"
                      color={colors.black}
                    />
                  </View>
                </View>

                <CustomTable
                  tableHead={tableHeaders}
                  tableData={[
                    // Parent contacts with ALL phone numbers and dial codes from memberData
                    ...transformContactsToTableData([{
                      first_name: memberDetails?.memberData?.firstName,
                      last_name: memberDetails?.memberData?.lastName,
                      relationship: formatChildRelationship(specificChildData?.relationship),
                      // Primary phones
                      primary_phone_home: memberDetails?.memberData?.primary_phone_home,
                      primary_phone_mobile: memberDetails?.memberData?.primary_phone_mobile,
                      primary_phone_work: memberDetails?.memberData?.primary_phone_work,
                      // Secondary phones
                      secondary_phone_home: memberDetails?.memberData?.secondary_phone_home,
                      secondary_phone_mobile: memberDetails?.memberData?.secondary_phone_mobile,
                      secondary_phone_work: memberDetails?.memberData?.secondary_phone_work,
                      // Primary dial codes
                      phone_home_dial_code: memberDetails?.memberData?.phone_home_dial_code,
                      phone_mobile_dial_code: memberDetails?.memberData?.phone_mobile_dial_code,
                      phone_work_dial_code: memberDetails?.memberData?.phone_work_dial_code,
                      // Secondary dial codes
                      secondary_phone_home_dial_code: memberDetails?.memberData?.secondary_home_dial_code,
                      secondary_phone_mobile_dial_code: memberDetails?.memberData?.secondary_mobile_dial_code,
                      secondary_phone_work_dial_code: memberDetails?.memberData?.secondary_work_dial_code,
                      gender: memberDetails?.memberData?.gender
                    }], 'child'),

                    // Co-member contacts with ALL phone numbers and dial codes (if exists)
                    ...(memberDetails?.coMemberData ? transformContactsToTableData([{
                      first_name: memberDetails?.coMemberData?.cofirstName,
                      last_name: memberDetails?.coMemberData?.colastName,
                      relationship: 'Co-Member',
                      // Primary phones
                      primary_phone_home: memberDetails?.coMemberData?.coprimaryPhoneHome,
                      primary_phone_mobile: memberDetails?.coMemberData?.coprimaryPhoneMobile,
                      primary_phone_work: memberDetails?.coMemberData?.coprimaryPhoneWork,
                      // Secondary phones
                      secondary_phone_home: memberDetails?.coMemberData?.cosecondaryPhoneHome,
                      secondary_phone_mobile: memberDetails?.coMemberData?.cosecondaryPhoneMobile,
                      secondary_phone_work: memberDetails?.coMemberData?.cosecondaryPhoneWork,
                      // Primary dial codes
                      phone_home_dial_code: memberDetails?.coMemberData?.phone_home_dial_code,
                      phone_mobile_dial_code: memberDetails?.coMemberData?.phone_mobile_dial_code,
                      phone_work_dial_code: memberDetails?.coMemberData?.phone_work_dial_code,
                      // Secondary dial codes
                      secondary_phone_home_dial_code: memberDetails?.coMemberData?.secondary_home_dial_code,
                      secondary_phone_mobile_dial_code: memberDetails?.coMemberData?.secondary_mobile_dial_code,
                      secondary_phone_work_dial_code: memberDetails?.coMemberData?.secondary_work_dial_code,
                      gender: memberDetails?.coMemberData?.cogender
                    }], 'child') : []),

                    // EMERGENCY CONTACTS from childEmergencyContact array
                    ...transformContactsToTableData((memberDetails?.childEmergencyContact || []).map(emergencyContact => ({
                      first_name: emergencyContact.first_name,
                      last_name: emergencyContact.last_name,
                      relationship: emergencyContact.relationship,
                      // Map emergency contact phones to the expected structure
                      primary_phone_home: emergencyContact.phone_home,
                      primary_phone_mobile: emergencyContact.phone_cell,
                      primary_phone_work: emergencyContact.phone_work,
                      // Emergency contact dial codes
                      phone_home_dial_code: emergencyContact.phone_dial_code,
                      phone_mobile_dial_code: emergencyContact.phone_mobile_dial_code,
                      phone_work_dial_code: emergencyContact.phone_work_dial_code,
                      // Emergency contacts typically don't have secondary phones
                      secondary_phone_home: null,
                      secondary_phone_mobile: null,
                      secondary_phone_work: null,
                      // Mark as emergency contact
                      is_emergency_contact: emergencyContact.is_emergency_contact,
                      authorized_to_pick_up: emergencyContact.authorized_to_pick_up
                    })), 'child', true) // Pass true to indicate these are emergency contacts
                  ]}
                />
              </View>
            </>
          )}
        </ScrollView>

        <MainCustomButton
          title="Back To Member List"
          backgroundColor={colors.white}
          onPress={() => navigation.goBack()}
          style={styles.CustomButton1Style}
          textStyle={{ color: colors.black, fontSize: 17 }}
          icon="arrow-back"
          iconColor={colors.black}
        />
      </View>
    </PageBackgroundProvider>
  );
};

const styles = StyleSheet.create({
  flexContainer: { flex: 1, paddingHorizontal: 16, marginBottom: 0, width: '100%', },
  container: { paddingBottom: 30 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 20,
  },
  backButton: { marginRight: 10 },
  searchInput: {
    flex: 1,
    borderRadius: 9,
    height: 50,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
  },
  searchInputFocused: {
    borderWidth: 1,
    borderColor: colors.black,
  },
  resultText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 12,
    color: colors.black,
  },
  memberHeaderText: {
    fontSize: 18,
    color: colors.black,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 22
  },
  CustomButton1Style: {
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    alignSelf: 'center',
    borderColor: colors.black_light2,
    width: '95%',
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 15,
    marginVertical: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    elevation: 2,
    overflow: 'hidden',
  },
  memberInfoContainer: {
    marginVertical: 22,
  },
  memberInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  memberValue: {
    fontSize: 15,
    color: colors.black,
    flex: 1,
    textAlign: 'right',
    paddingLeft: 10,
    textTransform: 'capitalize'
  },
  locationText: {
    fontSize: 15,
    color: colors.black,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    paddingLeft: 10,
  },
  alertValue: {
    fontSize: 15,
    color: colors.black,
    flex: 1,
    marginTop: 5
  },
  lastMemberInfoRow: {
    marginBottom: -18,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.black,
    flex: 1,
    textAlign: 'left',
    flexWrap: 'wrap',
  },
  tableContainer: {
    borderWidth: 1,
    borderColor: colors.black_light2a,
    borderRadius: 15,
    // marginVertical: 10,
    overflow: 'hidden',
  },
  tableHeader: {
    backgroundColor: colors.black_light3,
    height: 55,
  },
  headerText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.black,
    textAlign: 'center'
  },
  // cellText: {
  //   fontSize: 10,
  //   color: colors.black,
  //   textAlign: 'center'
  // },
  phoneText: {
    color: colors.primary,
    textDecorationLine: 'underline',
    textAlign: 'center',
    fontSize: 11,
  },

  phoneRow: {
    // flexDirection: 'row',
    alignItems: 'flex-start',
    // justifyContent: 'space-between',
    paddingVertical: 3,
    paddingHorizontal: 0,
  },

  naText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
    marginHorizontal: 10,
    textTransform: 'capitalize',
  },
  divider: {
    height: 1,
    backgroundColor: colors.black_light2a,
    marginVertical: 4,
    marginHorizontal: -12,
  },

  //  memberRowContainerStyle: {
  //   paddingVertical: 10,
  //    fontSize: 12,
  //   justifyContent: 'center',
  // },


  memberStatusRowTextStyle: {
    fontSize: fontSize['2xs'],
    fontWeight: '600',
    color: colors.primary,
    marginHorizontal: -10,
    textTransform: 'capitalize',
    textDecorationLine: 'underline',
  },

  emptyCellTextStyle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.black,
    textAlign: 'center',
    marginHorizontal: 10,
    textTransform: 'capitalize',
  },

  emergencyContactCellContainer: (isBottomBorder: boolean) => {
    return {
      gap: 2,
      paddingBottom: isBottomBorder ? 8 : 5,
      width: '100%',
      marginHorizontal: 0, // Ensure no horizontal margin
      borderBottomWidth: isBottomBorder ? 1 : 0,
      borderBottomColor: colors.black_light2a, //
    } as StyleProp<ViewStyle | TextStyle | ImageStyle>;
  },


  cellText: {
    fontSize: 12,
    color: colors.black,
    textAlign: 'left',           // changed
    paddingHorizontal: 8,       // add padding
    flexShrink: 1,
  },


  phoneContainer: {
    gap: 10,
    marginTop: 5,
    width: '100%',

  },

  // UPDATE phone label for consistency:
  phoneLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.black,

    // marginHorizontal: 10,
    textTransform: 'capitalize',
    textAlign: 'left'
  },

  // UPDATE phone number style:
  phoneNumber: {
    fontSize: fontSize['2xs'],
    fontWeight: '600',
    color: colors.primary,
    // marginHorizontal: 10,
    textTransform: 'capitalize',
    textDecorationLine: 'underline',
  },

});

export default SearchDetailView;