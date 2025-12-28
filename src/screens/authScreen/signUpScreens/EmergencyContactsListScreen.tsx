import React, {useMemo} from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useGetMemberEmergencyContactQuery } from '../../../api/endpoints/memberEmergencyContactApi';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store/store';

const EmergencyContactsListScreen = () => {
  const navigation = useNavigation();
  const authToken = useSelector((state: RootState) => state.auth.token);

  const { data, isLoading } = useGetMemberEmergencyContactQuery(authToken ? { authToken } : undefined, {
    skip: !authToken,
  });

  const memberContacts = useMemo(() => data?.data?.memberContacts || [], [data]);
  const coMemberContacts = useMemo(() => data?.data?.coMemberContacts || [], [data]);

  const renderRow = ({ item }: any) => (
    <TouchableOpacity
      style={styles.row}
      onPress={() => navigation.navigate('EmergencyContactForm', { mode: 'edit', contact: item })}
    >
      <Text style={styles.name}>{item.first_name} {item.last_name}</Text>
      <Text style={styles.sub}>{item.relationship}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Emergency Contacts</Text>
        <TouchableOpacity onPress={() => navigation.navigate('EmergencyContactForm', { mode: 'add' })}>
          <Text style={styles.add}>Add</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <Text style={styles.info}>Loading...</Text>
      ) : (
        <FlatList
          data={[...memberContacts, ...coMemberContacts]}
          keyExtractor={(item: any) => String(item.contact_id || item.id || Math.random())}
          renderItem={renderRow}
          ListEmptyComponent={<Text style={styles.info}>No contacts available</Text>}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '600' },
  add: { color: '#0a84ff', fontWeight: '600' },
  row: { padding: 12, backgroundColor: '#fff', borderRadius: 8, marginBottom: 8 },
  name: { fontSize: 16, fontWeight: '600' },
  sub: { color: '#666', marginTop: 4 },
  info: { textAlign: 'center', marginTop: 30, color: '#666' },
});

export default EmergencyContactsListScreen;
