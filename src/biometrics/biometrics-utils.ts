// import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics';

// // Initialize biometrics with optional device credentials fallback
// const rnBiometrics = new ReactNativeBiometrics({
//   allowDeviceCredentials: true
// });

// interface BiometricResult<T> {
//   success: boolean;
//   data?: T;
//   error?: string;
// }

// /**
//  * Checks if biometric sensor is available and returns the type
//  */
// export async function isBiometricAvailable(): Promise<BiometricResult<{ available: boolean; biometryType?: string }>> {
//   try {
//     const { available, biometryType, error } = await rnBiometrics.isSensorAvailable();

//     if (error) {
//       return { success: false, error };
//     }

// if (available && biometryType) {
//   console.log(`@@@@@@@ ${biometryType} is supported =====>>>>>>`, BiometryTypes);
// } else {
//   console.log('@@@@@@@ Biometrics not supported =====>>>>>>');
// }

//     return { 
//       success: true, 
//       data: { available, biometryType }
//     };
//   } catch (error) {
//     console.log('@@@@@@@ Biometric check failed ======>>>>>>>', error);
//     return { 
//       success: false, 
//       error: String(error),
//       data: { available: false }
//     };
//   }
// }

// /**
//  * Creates a public/private key pair for biometric authentication
//  */
// export async function createBiometricKeys(): Promise<BiometricResult<{ publicKey: string }>> {
//   try {
//     const { publicKey } = await rnBiometrics.createKeys();

//     if (!publicKey) {
//       return { 
//         success: false, 
//         error: 'Failed to create keys' 
//       };
//     }

//     console.log('@@@@@@@ Keys created successfully, public key:', publicKey);
//     return { 
//       success: true, 
//       data: { publicKey }
//     };
//   } catch (error) {
//     console.log('@@@@@@@ Key creation failed ======>>>>>>>', error);
//     return { 
//       success: false, 
//       error: String(error)
//     };
//   }
// }

// /**
//  * Checks if biometric keys exist
//  */
// export async function checkBiometricKeysExist(): Promise<BiometricResult<{ keysExist: boolean }>> {
//   try {
//     const { keysExist } = await rnBiometrics.biometricKeysExist();

//     console.log('@@@@@@@ Keys exist:', keysExist);
//     return { 
//       success: true, 
//       data: { keysExist }
//     };
//   } catch (error) {
//     console.log('@@@@@@@ Key existence check failed ======>>>>>>>', error);
//     return { 
//       success: false, 
//       error: String(error)
//     };
//   }
// }

// /**
//  * Deletes biometric keys
//  */
// export async function deleteBiometricKeys(): Promise<BiometricResult<{ keysDeleted: boolean }>> {
//   try {
//     const { keysDeleted } = await rnBiometrics.deleteKeys();

//     console.log('@@@@@@@ Keys deleted:', keysDeleted);
//     return { 
//       success: true, 
//       data: { keysDeleted }
//     };
//   } catch (error) {
//     console.log('@@@@@@@ Key deletion failed ======>>>>>>>', error);
//     return { 
//       success: false, 
//       error: String(error)
//     };
//   }
// }

// /**
//  * Creates a cryptographic signature using biometrics
//  */
// export async function createBiometricSignature(
//   payload: string,
//   promptMessage: string = 'Sign with biometrics'
// ): Promise<BiometricResult<{ signature: string }>> {
//   try {
//     const { success, signature, error } = await rnBiometrics.createSignature({
//       promptMessage,
//       payload,
//       cancelButtonText: 'Cancel'
//     });

//     if (!success || !signature) {
//       return { 
//         success: false, 
//         error: error || 'Signature creation failed'
//       };
//     }

//     console.log('@@@@@@@ Signature created successfully:', signature);
//     return { 
//       success: true, 
//       data: { signature }
//     };
//   } catch (error) {
//     console.log('@@@@@@@ Signature creation failed ======>>>>>>>', error);
//     return { 
//       success: false, 
//       error: String(error)
//     };
//   }
// }

// /**
//  * Performs simple biometric authentication
//  */
// export async function simpleBiometricAuth(
//   promptMessage: string = 'Confirm biometric authentication'
// ): Promise<BiometricResult<null>> {
//   try {
//     const { success, error } = await rnBiometrics.simplePrompt({
//       promptMessage,
//       fallbackPromptMessage: 'Use passcode',
//       cancelButtonText: 'Cancel'
//     });

//     if (!success) {
//       console.log('@@@@@@@ Biometric auth failed:', error);
//       return { 
//         success: false, 
//         error: error || 'Authentication failed'
//       };
//     }

//     console.log('@@@@@@@ Biometric auth successful');
//     return { success: true };
//   } catch (error) {
//     console.log('@@@@@@@ Biometric auth failed ======>>>>>>>', error);
//     return { 
//       success: false, 
//       error: String(error)
//     };
//   }
// }

// /**
//  * Example usage of all biometric functions in sequence
//  */
// export async function runBiometricFlow() {
//   // Check if biometrics is available
//   const sensorResult = await isBiometricAvailable();
//   if (!sensorResult.success || !sensorResult.data?.available) {
//     console.log('Biometrics not available, aborting flow');
//     return;
//   }

//   // Check if keys exist
//   const keysExistResult = await checkBiometricKeysExist();

//   // Create keys if they don't exist
//   if (!keysExistResult.data?.keysExist) {
//     const createKeysResult = await createBiometricKeys();
//     if (!createKeysResult.success) {
//       console.log('Failed to create keys, aborting flow');
//       return;
//     }
//   }

//   // Perform simple authentication
//   const authResult = await simpleBiometricAuth();
//   if (!authResult.success) {
//     console.log('Authentication failed, aborting flow');
//     return;
//   }

//   // Create a signature
//   const payload = 'Sample payload to sign';
//   const signatureResult = await createBiometricSignature(payload);
//   if (!signatureResult.success) {
//     console.log('Signature creation failed');
//     return;
//   }

//   // Optionally delete keys (commented out by default)
//   // const deleteResult = await deleteBiometricKeys();
//   // if (deleteResult.success) {
//   //   console.log('Keys successfully deleted');
//   // }

//   console.log('Biometric flow completed successfully');
// }



import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics';


// check if biometrics is available on the device
const rnBiometrics = new ReactNativeBiometrics();
export declare type BiometryType = 'TouchID' | 'FaceID' | 'Biometrics';


export async function isBiometricAvailable() {
    try {
        const { available, biometryType, error } = await rnBiometrics.isSensorAvailable();
        if (available) {
            if (available && biometryType) {
                // console.log(`@@@@@@@ ${biometryType} is supported =====>>>>>>`, BiometryTypes);
            } else {
                // console.log('@@@@@@@ Biometrics not supported =====>>>>>>');
            }
        } else {
            // console.log('Biometrics not supported');
        }
        return { available, biometryType }; // BiometryTypes.TouchID | FaceID | Biometrics 
    } catch (error) {
        // console.log('@@@@@@ Biometric check failed ======>>>>>>>', error);
        return { available: false, biometryType: null };
    }
}

export async function simpleBiometricAuth() {
    try {
        const result = await rnBiometrics.simplePrompt({
            promptMessage: 'Confirm biometric authentication',
            fallbackPromptMessage: 'Use passcode',
            cancelButtonText: 'Cancel',
        });
        return result.success;
    } catch (error) {
        // console.log('Biometric auth failed:', error);
        return false; // Return true to allow fallback to passcode
    }
}
