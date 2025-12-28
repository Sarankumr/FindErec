import React, {createContext, useContext, ReactNode} from 'react';
import {FormikProps} from 'formik';

// Define the types for the Formik context
interface FormikContextType extends FormikProps<any> {}

// Create the Formik context
const FormikContext = createContext<FormikContextType | undefined>(undefined);

// Create a provider component
const FormikProvider: React.FC<{
  value: FormikContextType;
  children: ReactNode;
}> = ({value, children}) => {
  return (
    <FormikContext.Provider value={value}>{children}</FormikContext.Provider>
  );
};

// Custom hook to use the Formik context
const useFormikContextCustom = () => {
  const context = useContext(FormikContext);
  if (!context) {
    throw new Error(
      'useFormikContextCustom must be used within a FormikProvider',
    );
  }
  return context;
};

export {FormikProvider, useFormikContextCustom};
