import {useState, type RefObject} from 'react';
import {TextInput, View, StyleSheet} from 'react-native';
import {colors, fontSize} from '../themes/theme';

interface OTPInputProps {
  codes: string[];
  refs: RefObject<TextInput>[];
  errorMessages: string[] | undefined;
  onChangeCode: (text: string, index: number) => void;
  config?: OTPInputConfig;
}

interface OTPInputConfig {
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  errorColor: string;
  focusColor: string;
}

export function OTPInput({
  codes,
  refs,
  errorMessages,
  onChangeCode,
  config, 
}: OTPInputProps) {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      width: '100%',
      justifyContent: 'space-between',
    },
    input: {
      fontSize: fontSize.xl,
      height: 55,
      width: 55,
      borderRadius: 8,
      textAlign: 'center',
      backgroundColor: colors.white,
      color: 'black',
      borderColor: colors.black_light3,
      borderWidth: 2,
    },
    errorInput: {
      borderColor: 'red',
      color: 'red',
    },
    focusedInput: {
      borderColor: colors.primary,
    },
  });

  const handleFocus = (index: number) => setFocusedIndex(index);
  const handleBlur = () => setFocusedIndex(null);

  return (
    <View style={styles.container}>
      {codes.map((code, index) => (
        <TextInput
          key={index}
          autoComplete="one-time-code"
          enterKeyHint="next"
          style={[
            styles.input,
            errorMessages?.[index] ? styles.errorInput : null,
            focusedIndex === index ? styles.focusedInput : null,
          ]}
          inputMode="numeric"
          onChangeText={text => onChangeCode(text, index)}
          value={code}
          onFocus={() => handleFocus(index)}
          onBlur={handleBlur}
          maxLength={1}
          ref={refs[index]}
          onKeyPress={({nativeEvent: {key}}) => {
            if (key === 'Backspace' && index > 0 && !codes[index]) {
              refs[index - 1]?.current?.focus();
            }
          }}
        />
      ))}
     
    </View>
  );
}
