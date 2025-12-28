import {StyleSheet, Text, View} from 'react-native';
import React, {useState} from 'react';
import CustomText from '../../CustomText';
import CustomTextInput from '../../CustomTextInput';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {colors} from '../../../themes/theme';
import CheckBox from '@react-native-community/checkbox';
import {useFormikContextCustom} from '../../../contexts/FormikContext';

const AddMemberSectionTwoContent = () => {
  const formik = useFormikContextCustom();
  const {
    handleChange,
    handleBlur,
    values,
    touched,
    errors,
    setFieldTouched,
    setFieldValue,
  } = formik;
  const [sameAddressStatus, setSameAddressStatus] = useState(false);

  return (
    <>
      <View>
        <View style={styles.titleContainer}>
          <CustomText
            text="Primary Address"
            color={colors.primary}
            fontSize={16}
            fontWeight={'bold'}
          />
        </View>
        <View>
          <CustomText
            text="Address line 1"
            color={colors.black}
            fontSize={16}
          />
          <CustomTextInput
            placeholder="E.g. 132, My street"
            onChangeText={handleChange('Addressline1')}
            onBlur={handleBlur('Addressline1')}
            value={values.Addressline1}
          />
          {touched.Addressline1 && errors.Addressline1 && (
            <Text style={styles.errorText}>{errors.Addressline1}</Text>
          )}
          <CustomText
            text="Address line 2"
            color={colors.black}
            fontSize={16}
          />
          <CustomTextInput
            placeholder="E.g. Kingston"
            onChangeText={handleChange('Addressline2')}
            onBlur={handleBlur('Addressline2')}
            value={values.Addressline2}
          />
          {touched.Addressline2 && errors.Addressline2 && (
            <Text style={styles.errorText}>{errors.Addressline2}</Text>
          )}
          <CustomText text="Zip Code" color={colors.black} fontSize={16} />
          <CustomTextInput
            placeholder="E.g. 10017"
            onChangeText={handleChange('zipCode')}
            onBlur={handleBlur('zipCode')}
            value={values.zipCode}
          />
          {touched.zipCode && errors.zipCode && (
            <Text style={styles.errorText}>{errors.zipCode}</Text>
          )}
          <CustomText text="City" color={colors.black} fontSize={16} />
          <CustomTextInput
            placeholder="E.g. New York"
            onChangeText={handleChange('city')}
            onBlur={handleBlur('city')}
            value={values.city}
          />
          {touched.city && errors.city && (
            <Text style={styles.errorText}>{errors.city}</Text>
          )}
          <CustomText text="State" color={colors.black} fontSize={16} />
          <CustomTextInput
            placeholder="E.g. New York"
            onChangeText={handleChange('state')}
            onBlur={handleBlur('state')}
            value={values.state}
          />
          {touched.state && errors.state && (
            <Text style={styles.errorText}>{errors.state}</Text>
          )}
          <View style={styles.titleContainer}>
            <CustomText
              text="Secondary Address"
              color={colors.primary}
              fontSize={16}
              fontWeight={'bold'}
            />
          </View>
          <View style={styles.addressStatusContainer}>
            <CheckBox
              disabled={false}
              value={sameAddressStatus}
              onValueChange={newValue => {
                setSameAddressStatus(newValue);
              }}
              tintColors={{true: colors.primary, false: 'gray'}}
            />
            <CustomText text="Same as Primary Address" />
          </View>
          {!sameAddressStatus && (
            <>
              <CustomText
                text="Address line 1"
                color={colors.black}
                fontSize={16}
              />
              <CustomTextInput
                isDisabled={sameAddressStatus}
                placeholder="E.g. 132, My street"
                onChangeText={handleChange('secAddressline1')}
                onBlur={handleBlur('secAddressline1')}
                value={values.secAddressline1}
              />
              {touched.secAddressline1 && errors.secAddressline1 && (
                <Text style={styles.errorText}>{errors.secAddressline1}</Text>
              )}
              <CustomText
                text="Address line 2"
                color={colors.black}
                fontSize={16}
              />
              <CustomTextInput
                isDisabled={sameAddressStatus}
                placeholder="E.g. Kingston"
                onChangeText={handleChange('secAddressline2')}
                onBlur={handleBlur('secAddressline2')}
                value={values.secAddressline2}
              />
              {touched.secAddressline2 && errors.secAddressline2 && (
                <Text style={styles.errorText}>{errors.secAddressline2}</Text>
              )}
              <CustomText text="Zip Code" color={colors.black} fontSize={16} />
              <CustomTextInput
                isDisabled={sameAddressStatus}
                placeholder="E.g. 10017"
                onChangeText={handleChange('secZipCode')}
                onBlur={handleBlur('secZipCode')}
                value={values.secZipCode}
              />
              {touched.secZipCode && errors.secZipCode && (
                <Text style={styles.errorText}>{errors.secZipCode}</Text>
              )}
              <CustomText text="City" color={colors.black} fontSize={16} />
              <CustomTextInput
                isDisabled={sameAddressStatus}
                placeholder="E.g. New York"
                onChangeText={handleChange('secCity')}
                onBlur={handleBlur('secCity')}
                value={values.secCity}
              />
              {touched.secCity && errors.secCity && (
                <Text style={styles.errorText}>{errors.secCity}</Text>
              )}
              <CustomText text="State" color={colors.black} fontSize={16} />
              <CustomTextInput
                isDisabled={sameAddressStatus}
                placeholder="E.g. New York"
                onChangeText={handleChange('secState')}
                onBlur={handleBlur('secState')}
                value={values.secState}
              />
              {touched.secState && errors.secState && (
                <Text style={styles.errorText}>{errors.secState}</Text>
              )}
            </>
          )}
        </View>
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

export default AddMemberSectionTwoContent;
