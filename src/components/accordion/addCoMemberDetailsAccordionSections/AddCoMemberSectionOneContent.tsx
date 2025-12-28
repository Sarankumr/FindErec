import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useMemo, useState} from 'react';
import CustomText from '../../CustomText';
import CustomTextInput from '../../CustomTextInput';
import {colors} from '../../../themes/theme';
import {Calendar} from 'react-native-calendars';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import RadioGroup, {RadioButtonProps} from 'react-native-radio-buttons-group';
import {useFormikContextCustom} from '../../../contexts/FormikContext';

const AddMemberSectionOneContent = () => {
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
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedGender, setSelectedGender] = useState<string | undefined>('1');
  const [selectedChildrenStatus, setSelectedChildrenStatus] = useState<
    string | undefined
  >('1');

  const genderButtons: RadioButtonProps[] = useMemo(
    () => [
      {
        id: '1', // acts as primary key, should be unique and non-empty string
        label: 'Male',
        value: 'male',
        color: colors.primary,
      },
      {
        id: '2',
        label: 'Female',
        value: 'female',
        color: colors.primary,
      },
      {
        id: '3',
        label: 'Others',
        value: 'others',
        color: colors.primary,
      },
    ],
    [],
  );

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
          text="Co-Member Full Name"
          color={colors.black}
          fontSize={16}
        />
        <CustomTextInput
          placeholder="Enter Member Full Name"
          onChangeText={handleChange('fullname')}
          onBlur={handleBlur('fullname')}
          value={values.fullname}
        />
        {touched.fullname && errors.fullname && (
          <Text style={styles.errorText}>{errors.fullname}</Text>
        )}
        <CustomText text="Date of Birth" color={colors.black} fontSize={16} />
        <TouchableOpacity
          onPress={() => {
            setShowCalendar(!showCalendar);
            setFieldTouched('dateOfBirth', true, true);
          }}
          style={styles.datePickerButton}>
          <Text style={styles.datePickerText}>
            {values.dateOfBirth ? values.dateOfBirth : 'Select Date of Birth'}
          </Text>
          <Icon
            name={'calendar-blank-outline'}
            size={24}
            color={colors.black_light2}
          />
        </TouchableOpacity>
        {!showCalendar && touched.dateOfBirth && errors.dateOfBirth && (
          <Text style={styles.errorText}>{errors.dateOfBirth}</Text>
        )}
        {showCalendar && (
          <Calendar
            onDayPress={day => {
              setFieldValue('dateOfBirth', day.dateString);
              setShowCalendar(false);
            }}
          />
        )}
        <View style={styles.radioButtonContainer}>
          <CustomText text="Gender" color={colors.black} fontSize={16} />
          <RadioGroup
            layout="row"
            radioButtons={genderButtons}
            onPress={setSelectedGender}
            selectedId={selectedGender}
          />
        </View>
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
});

export default AddMemberSectionOneContent;
