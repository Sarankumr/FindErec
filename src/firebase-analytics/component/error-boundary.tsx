// src/components/ErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Platform,
    Animated,
} from 'react-native';
import CrashlyticsService from '../crash-analytics';
import AnalyticsService from '../analytics';


interface Props {
    children: ReactNode;
    fallback?: (error: Error, resetError: () => void) => ReactNode;
    onError?: (error: Error, errorInfo: ErrorInfo) => void;
    onReset?: () => void;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

/**
 * Custom Error Boundary Component
 * No external dependencies required
 * Catches JavaScript errors anywhere in the child component tree
 */
class ErrorBoundary extends Component<Props, State> {
    private fadeAnim: Animated.Value;

    constructor(props: Props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null,
        };
        this.fadeAnim = new Animated.Value(0);
    }

    /**
     * Update state when error occurs
     */
    static getDerivedStateFromError(error: Error): Partial<State> {
        return {
            hasError: true,
            error,
        };
    }

    /**
     * Log error details when caught
     */
    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('🔴 ErrorBoundary caught an error:', error);
        console.error('🔴 Component Stack:', errorInfo.componentStack);

        // ✅ Log to Crashlytics
        try {
            CrashlyticsService.log('React Error Boundary caught an error');
            CrashlyticsService.log(`Error: ${error.toString()}`);
            CrashlyticsService.log(`Error Name: ${error.name}`);
            CrashlyticsService.log(`Component Stack: ${errorInfo.componentStack}`);

            CrashlyticsService.recordErrorWithSeverity(error, 'high', {
                error_type: 'react_component_error',
                component_stack: errorInfo.componentStack || 'Unknown',
                error_boundary: 'true',
                timestamp: new Date().toISOString(),
            });
        } catch (crashlyticsError) {
            console.error('Failed to log to Crashlytics:', crashlyticsError);
        }

        // ✅ Log to Analytics
        try {
            AnalyticsService.logError('error_boundary_caught', {
                error_message: error.message,
                error_name: error.name,
                error_stack: error.stack || 'No stack trace',
                component_stack: errorInfo.componentStack || 'Unknown',
                platform: Platform.OS,
            });
        } catch (analyticsError) {
            console.error('Failed to log to Analytics:', analyticsError);
        }

        // Update state with error info
        this.setState({ errorInfo });

        // Call custom error handler if provided
        if (this.props.onError) {
            try {
                this.props.onError(error, errorInfo);
            } catch (handlerError) {
                console.error('Custom error handler failed:', handlerError);
            }
        }

        // Animate fade in
        this.animateFadeIn();
    }

    /**
     * Animate error screen fade in
     */
    animateFadeIn = () => {
        Animated.timing(this.fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();
    };

    /**
     * Reset error state and try to recover
     */
    resetError = () => {
        console.log('🔄 Resetting error boundary...');

        // Log recovery attempt
        try {
            CrashlyticsService.log('User attempted to recover from error');
            AnalyticsService.logEvent('error_boundary_reset', {
                error_message: this.state.error?.message || 'Unknown',
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            console.error('Failed to log reset:', error);
        }

        // Call custom reset handler if provided
        if (this.props.onReset) {
            try {
                this.props.onReset();
            } catch (error) {
                console.error('Custom reset handler failed:', error);
            }
        }

        // Reset animation
        this.fadeAnim.setValue(0);

        // Reset state
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null,
        });
    };

    /**
     * Render default error UI
     */
    renderDefaultFallback = () => {
        const { error, errorInfo } = this.state;

        return (
            <Animated.View style={[styles.container, { opacity: this.fadeAnim }]}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.mainContainer}>
                        {/* Error Icon/Emoji */}
                        <View style={styles.iconContainer}>
                            <Text style={styles.emoji}>😕</Text>
                        </View>

                        {/* Error Title */}
                        <Text style={styles.title}>Oops! Something went wrong</Text>

                        {/* Error Subtitle */}
                        <Text style={styles.subtitle}>
                            We've been notified and are working on a fix.{'\n'}
                            Your data is safe.
                        </Text>

                        {/* Error Details (Development Mode Only) */}
                        {__DEV__ && error && (
                            <View style={styles.errorDetails}>
                                <View style={styles.errorHeader}>
                                    <Text style={styles.errorDetailsTitle}>
                                        🔍 Error Details (Dev Mode)
                                    </Text>
                                </View>

                                {/* Error Type */}
                                <View style={styles.errorSection}>
                                    <Text style={styles.errorLabel}>Error Type:</Text>
                                    <Text style={styles.errorText}>{error.name}</Text>
                                </View>

                                {/* Error Message */}
                                <View style={styles.errorSection}>
                                    <Text style={styles.errorLabel}>Message:</Text>
                                    <Text style={styles.errorMessage}>{error.message}</Text>
                                </View>

                                {/* Error Stack */}
                                {error.stack && (
                                    <View style={styles.errorSection}>
                                        <Text style={styles.errorLabel}>Stack Trace:</Text>
                                        <ScrollView
                                            style={styles.stackContainer}
                                            horizontal
                                            showsHorizontalScrollIndicator={true}
                                        >
                                            <Text style={styles.errorStack}>{error.stack}</Text>
                                        </ScrollView>
                                    </View>
                                )}

                                {/* Component Stack */}
                                {errorInfo?.componentStack && (
                                    <View style={styles.errorSection}>
                                        <Text style={styles.errorLabel}>Component Stack:</Text>
                                        <ScrollView
                                            style={styles.stackContainer}
                                            showsVerticalScrollIndicator={true}
                                        >
                                            <Text style={styles.errorStack}>
                                                {errorInfo.componentStack}
                                            </Text>
                                        </ScrollView>
                                    </View>
                                )}
                            </View>
                        )}

                        {/* Action Buttons */}
                        <View style={styles.buttonContainer}>
                            {/* Try Again Button */}
                            <TouchableOpacity
                                style={[styles.button, styles.primaryButton]}
                                onPress={this.resetError}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.buttonText}>🔄 Try Again</Text>
                            </TouchableOpacity>

                            {/* Report Issue Button */}
                            <TouchableOpacity
                                style={[styles.button, styles.secondaryButton]}
                                onPress={() => {
                                    try {
                                        CrashlyticsService.log('User manually reported issue');
                                        AnalyticsService.logEvent('error_manually_reported', {
                                            error_message: error?.message || 'Unknown',
                                        });
                                    } catch (e) {
                                        console.error('Failed to log manual report:', e);
                                    }
                                    // You can add custom reporting logic here
                                    // For example: open email, show support modal, etc.
                                }}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.buttonText, styles.secondaryButtonText]}>
                                    📧 Report Issue
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Help Text */}
                        <Text style={styles.helpText}>
                            If the problem persists, please restart the app{'\n'}
                            or contact support.
                        </Text>
                    </View>
                </ScrollView>
            </Animated.View>
        );
    };

    render() {
        if (this.state.hasError && this.state.error) {
            // Use custom fallback if provided
            if (this.props.fallback) {
                return this.props.fallback(this.state.error, this.resetError);
            }

            // Use default fallback
            return this.renderDefaultFallback();
        }

        // No error, render children normally
        return this.props.children;
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    scrollContent: {
        flexGrow: 1,
    },
    iconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    emoji: {
        fontSize: 60,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 30,
        paddingHorizontal: 20,
        lineHeight: 24,
    },
    errorDetails: {
        width: '100%',
        backgroundColor: '#FFF',
        borderRadius: 12,
        marginBottom: 24,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    errorHeader: {
        backgroundColor: '#F44336',
        padding: 12,
    },
    errorDetailsTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#FFF',
    },
    errorSection: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    errorLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#666',
        marginBottom: 6,
    },
    errorText: {
        fontSize: 13,
        color: '#333',
        fontWeight: '600',
    },
    errorMessage: {
        fontSize: 14,
        color: '#F44336',
        fontWeight: '500',
    },
    stackContainer: {
        maxHeight: 120,
        backgroundColor: '#F9F9F9',
        padding: 8,
        borderRadius: 6,
        marginTop: 6,
    },
    errorStack: {
        fontSize: 11,
        color: '#666',
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
        lineHeight: 16,
    },
    buttonContainer: {
        width: '100%',
        // paddingHorizontal: 20,
        marginBottom: 16,
    },
    button: {
        width: '100%',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3,
    },
    primaryButton: {
        backgroundColor: '#1976D2',
    },
    secondaryButton: {
        backgroundColor: '#FFF',
        borderWidth: 2,
        borderColor: '#1976D2',
    },
    buttonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButtonText: {
        color: '#1976D2',
    },
    helpText: {
        fontSize: 13,
        color: '#999',
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 20,
    },
    mainContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 10,
        paddingTop: 60,
        paddingBottom: 40,
    }
});

export default ErrorBoundary;
