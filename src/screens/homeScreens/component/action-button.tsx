import React, { useState } from 'react';
import {
    Text,
    StyleSheet,
    ViewStyle,
    TextStyle,
    Pressable,
    PressableProps,
    View,
} from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import { colors, fontSize } from '../../../themes/theme';
import { useToast } from '../../../contexts/ToastContext';

interface CustomButtonProps extends PressableProps {
    title?: string;
    onPress: (opts?: { onLoading: (loading: boolean) => void, }) => Promise<void> | void;
    backgroundColor?: string;
    textColor?: string;
    style?: ViewStyle;
    disabled?: boolean;
    loading?: boolean;
    defaultLoading?: boolean;
    delay?: number
    children?: React.ReactNode | ((loading: boolean) => React.ReactNode);
}

const ActionButton: React.FC<CustomButtonProps> = ({
    title,
    onPress = () => { },
    backgroundColor = '#6200EE',
    textColor = '#FFFFFF',
    style,
    disabled = false,
    loading = false,
    children,
    delay = 200,
    defaultLoading = false,
    ...props
}) => {
    const { showToast } = useToast();
    const [internalLoading, setInternalLoading] = useState(false);

    const handlePress = async () => {
        if (defaultLoading) {
            try {
                setInternalLoading(true);
                await new Promise<void>(resolve =>
                    setTimeout(async () => {
                        await onPress?.({ onLoading: setInternalLoading });
                        resolve();
                    }, delay)
                );
            } catch (error) {
                showToast({
                    message: 'Something went wrong, Please try again later!',
                    type: 'error'
                });
                setInternalLoading(false);
            }
        } else {
            await onPress({ onLoading: () => { } });
        }
    };

    const isButtonLoading = loading || internalLoading;

    const renderChildren = () => {
        if (typeof children === 'function') {
            return children(isButtonLoading);
        }
        return children;
    };

    return (
        <Pressable
            onPress={handlePress}
            style={({ pressed }) => [{ opacity: pressed ? 1 : (disabled ? 0.5 : 1) },
                style,
            ]}
            disabled={disabled || isButtonLoading}
            {...props}
        >
            {renderChildren()}
        </Pressable>
    );
};

const styles = StyleSheet.create({
    button: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 3,
    },
    buttonText: {
        fontSize: fontSize.lg,
        fontWeight: 'bold',
    },
});

export default ActionButton;