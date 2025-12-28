import {StyleSheet, Text, View} from 'react-native';
import React, {useState} from 'react';
import CustomText from '../../CustomText';
import CustomTextInput from '../../CustomTextInput';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {colors} from '../../../themes/theme';
import CheckBox from '@react-native-community/checkbox';
import {useFormikContextCustom} from '../../../contexts/FormikContext';

const AddCoMemberSectionFourContent = () => {
  const formik = useFormikContextCustom();
  const {handleChange, handleBlur, values, touched, errors} = formik;
  return (
    <>
      <View>
        <CustomText
          text="Relationship with Member"
          color={colors.black}
          fontSize={16}
        />
        <CustomTextInput
          placeholder="E.g. Friend"
          onChangeText={handleChange('relationship')}
          onBlur={handleBlur('relationship')}
          value={values.relationship}
        />
        {touched.relationship && errors.relationship && (
          <Text style={styles.errorText}>{errors.relationship}</Text>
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

export default AddCoMemberSectionFourContent;
