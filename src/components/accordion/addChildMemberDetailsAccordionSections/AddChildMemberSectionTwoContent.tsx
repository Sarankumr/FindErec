import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import CustomText from '../../CustomText';
import CustomTextInput from '../../CustomTextInput';
import {colors} from '../../../themes/theme';
import {useFormikContextCustom} from '../../../contexts/FormikContext';

const AddChildMemberSectionTwoContent = () => {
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
  return (
    <>
      <View>
        <CustomText text="Select State" color={colors.black} fontSize={16} />
        <CustomTextInput
          placeholder="Select State"
          onChangeText={handleChange('state')}
          onBlur={handleBlur('state')}
          value={values.state}
        />
        {touched.state && errors.state && (
          <Text style={styles.errorText}>{errors.state}</Text>
        )}
        <CustomText text="School Type" color={colors.black} fontSize={16} />
        <CustomTextInput
          placeholder="Select School Type"
          onChangeText={handleChange('schooltype')}
          onBlur={handleBlur('schooltype')}
          value={values.schooltype}
        />
        {touched.schooltype && errors.schooltype && (
          <Text style={styles.errorText}>{errors.schooltype}</Text>
        )}
        <CustomText text="Select City" color={colors.black} fontSize={16} />
        <CustomTextInput
          placeholder="Select City"
          onChangeText={handleChange('city')}
          onBlur={handleBlur('city')}
          value={values.city}
        />
        {touched.city && errors.city && (
          <Text style={styles.errorText}>{errors.city}</Text>
        )}
        <CustomText text="Select School" color={colors.black} fontSize={16} />
        <CustomTextInput
          placeholder="Select School"
          onChangeText={handleChange('school')}
          onBlur={handleBlur('school')}
          value={values.school}
        />
        {touched.school && errors.school && (
          <Text style={styles.errorText}>{errors.school}</Text>
        )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  titleContainer: {
    marginBottom: 20,
  },
  errorText: {
    fontSize: 12,
    color: 'red',
    marginBottom: 12,
    paddingLeft: 8,
  },
  addressStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
});

export default AddChildMemberSectionTwoContent;
