import {StyleSheet, Text, View} from 'react-native';
import React, {useState} from 'react';
import CustomText from '../../CustomText';
import CustomTextInput from '../../CustomTextInput';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {colors} from '../../../themes/theme';
import CheckBox from '@react-native-community/checkbox';
import {useFormikContextCustom} from '../../../contexts/FormikContext';

const AddMemberSectionThreeContent = () => {
  const formik = useFormikContextCustom();
  const {handleChange, handleBlur, values, touched, errors} = formik;
  const [sameNumberStatus, setSameNumberStatus] = useState(false);

  return (
    <>
      <View>
        <View style={styles.titleContainer}>
          <CustomText
            text="Primary Numbers"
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
        <View style={styles.addressStatusContainer}>
          <CheckBox
            disabled={false}
            value={sameNumberStatus}
            onValueChange={newValue => setSameNumberStatus(newValue)}
            tintColors={{true: colors.primary, false: 'gray'}}
          />
          <CustomText text="Same as Primary Numbers" />
        </View>
        {!sameNumberStatus && (
          <>
            <View style={styles.titleContainer}>
              <CustomText
                text="Secondary Numbers"
                color={colors.primary}
                fontSize={16}
                fontWeight={'bold'}
              />
            </View>

            <CustomText text="Home" color={colors.black} fontSize={16} />
            <CustomTextInput
              isDisabled={sameNumberStatus}
              placeholder="E.g. (213) 123-2434"
              onChangeText={handleChange('secHomeNo')}
              onBlur={handleBlur('secHomeNo')}
              value={values.secHomeNo}
            />
            {touched.secHomeNo && errors.secHomeNo && (
              <Text style={styles.errorText}>{errors.secHomeNo}</Text>
            )}
            <CustomText
              text="Mobile/Cellular"
              color={colors.black}
              fontSize={16}
            />
            <CustomTextInput
              isDisabled={sameNumberStatus}
              placeholder="E.g. (213) 123-2434"
              onChangeText={handleChange('secMobileNo')}
              onBlur={handleBlur('secMobileNo')}
              value={values.secMobileNo}
            />
            {touched.secMobileNo && errors.secMobileNo && (
              <Text style={styles.errorText}>{errors.secMobileNo}</Text>
            )}
            <CustomText text="Work" color={colors.black} fontSize={16} />
            <CustomTextInput
              isDisabled={sameNumberStatus}
              placeholder="E.g. (213) 123-2434"
              onChangeText={handleChange('secWorkNo')}
              onBlur={handleBlur('secWorkNo')}
              value={values.secWorkNo}
            />
            {touched.secWorkNo && errors.secWorkNo && (
              <Text style={styles.errorText}>{errors.secWorkNo}</Text>
            )}
          </>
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

export default AddMemberSectionThreeContent;
