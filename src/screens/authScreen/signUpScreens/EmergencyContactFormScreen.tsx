import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

const EmergencyContactFormScreen = () => {
  const navigation = useNavigation();
  const route: any = useRoute();
  const { mode, contact } = route.params || { mode: 'add', contact: null };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{mode === 'add' ? 'Add Contact' : 'Edit Contact'}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.close}>Close</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>This screen should contain the add/edit form.
        Use the existing `AddEmergencyContactsDetailsScreen` form portions to populate fields and logic.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '700' },
  close: { color: '#0a84ff' },
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 8 },
  label: { color: '#333' },
});

export default EmergencyContactFormScreen;
