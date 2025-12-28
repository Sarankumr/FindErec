import {
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useMemo, useState} from 'react';
import CustomText from '../../CustomText';
import CustomTextInput from '../../CustomTextInput';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {colors} from '../../../themes/theme';
import {Calendar} from 'react-native-calendars';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import RadioGroup, {RadioButtonProps} from 'react-native-radio-buttons-group';
import { useFormikContextCustom } from '../../../contexts/FormikContext';

const AddEmergencyContactsSectionOneContent = () => {
  const formik = useFormikContextCustom();
  const {
    handleChange,
    handleBlur,
    values,
    touched,
    errors,
    setFieldValue,
    setFieldTouched,
  } = formik;
  const [selectedChildrenStatus, setSelectedChildrenStatus] = useState<
    string | undefined
  >('1');

  const childrenStatusButtons: RadioButtonProps[] = useMemo(
    () => [
      {
        id: '1', // acts as primary key, should be unique and non-empty string
        label: 'Yes',
        value: 'yes',
        color: colors.primary,
      },
      {
        id: '2',
        label: 'No',
        value: 'no',
        color: colors.primary,
      },
    ],
    [],
  );

  return (
    <>
      <View>
        <CustomText
          text="Emergency Contact Name"
          color={colors.black}
          fontSize={16}
        />
        <CustomTextInput
          placeholder="E.g. Eric David"
          onChangeText={handleChange('contactname')}
          onBlur={handleBlur('contactname')}
          value={values.contactname}
        />
        {touched.contactname && errors.contactname && (
          <Text style={styles.errorText}>{errors.contactname}</Text>
        )}
        <CustomText text="Relationship" color={colors.black} fontSize={16} />
        <CustomTextInput
          placeholder="Select Relationship"
          onChangeText={handleChange('relationship')}
          onBlur={handleBlur('relationship')}
          value={values.relationship}
        />
        {touched.relationship && errors.relationship && (
          <Text style={styles.errorText}>{errors.relationship}</Text>
        )}
        <View style={styles.titleContainer}>
          <CustomText
            text="Emergency Contact No"
            color={colors.primary}
            fontSize={16}
            fontWeight={'bold'}
          />
        </View>
        <CustomText text="Home" color={colors.black} fontSize={16} />
        <CustomTextInput
          placeholder="E.g. (213) 123-2434"
          onChangeText={handleChange('homeNo')}
          onBlur={handleBlur('homeNo')}
          value={values.homeNo}
        />
        {touched.homeNo && errors.homeNo && (
          <Text style={styles.errorText}>{errors.homeNo}</Text>
        )}
        <CustomText text="Mobile/Cellular" color={colors.black} fontSize={16} />
        <CustomTextInput
          placeholder="E.g. (213) 123-2434"
          onChangeText={handleChange('mobileNo')}
          onBlur={handleBlur('mobileNo')}
          value={values.mobileNo}
        />
        {touched.mobileNo && errors.mobileNo && (
          <Text style={styles.errorText}>{errors.mobileNo}</Text>
        )}
        <CustomText text="Work" color={colors.black} fontSize={16} />
        <CustomTextInput
          placeholder="E.g. (213) 123-2434"
          onChangeText={handleChange('workNo')}
          onBlur={handleBlur('workNo')}
          value={values.workNo}
        />
        {touched.workNo && errors.workNo && (
          <Text style={styles.errorText}>{errors.workNo}</Text>
        )}
        <View style={styles.radioButtonContainer}>
          <CustomText
            text="Pick up the children from school?"
            color={colors.black}
            fontSize={16}
          />
          <RadioGroup
            layout="row"
            radioButtons={childrenStatusButtons}
            onPress={setSelectedChildrenStatus}
            selectedId={selectedChildrenStatus}
          />
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  signUpFormContainer: {
    marginTop: 20,
  },
  errorText: {
    fontSize: 12,
    color: 'red',
    marginBottom: 12,
    paddingLeft: 8,
  },
  datePickerButton: {
    flexDirection: 'row',
    height: 40,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderColor: colors.black_light3,
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  datePickerText: {
    color: 'gray',
  },
  radioButtonContainer: {
    marginTop: 8,
  },
  titleContainer: {
    marginBottom: 20,
  },
});

export default AddEmergencyContactsSectionOneContent;
