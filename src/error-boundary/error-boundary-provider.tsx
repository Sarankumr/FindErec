// ErrorBoundaryProvider.tsx
import React, { Component, ReactNode } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NavigationContainerRefWithCurrent } from '@react-navigation/native';
import PageBackgroundProvider from '../components/page-provider/page-background-provider';

interface Props {
    children: ReactNode;
    navigationRef: React.RefObject<NavigationContainerRefWithCurrent<any>>;
}

interface State {
    hasError: boolean;
    error?: Error;
}

export class ErrorBoundaryProvider extends Component<Props, State> {
    state: State = { hasError: false };

    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, info: any) {
        // console.log('App crashed:', error, info);
    }

    handleRetry = () => {
        const { navigationRef } = this.props;
        const currentRoute = navigationRef.current?.getCurrentRoute();

        if (currentRoute?.name) {
            // Reset the error state
            this.setState({ hasError: false, error: undefined });

            // Navigate again to the same screen
            navigationRef.current?.navigate(currentRoute.name, currentRoute.params);
        } else {
            this.setState({ hasError: false, error: undefined });
        }
    };

    render() {
        if (this.state.hasError) {
            return (
                <PageBackgroundProvider>
                    <View style={styles.container}>
                        <Text style={styles.title}>😢 Something went wrong</Text>
                        <Text style={styles.subtitle}>
                            {this.state.error?.message || 'Unexpected app crash'}
                        </Text>

                        <TouchableOpacity style={styles.retryButton} onPress={this.handleRetry}>
                            <Text style={styles.retryText}>Retry</Text>
                        </TouchableOpacity>
                    </View>
                </PageBackgroundProvider>
            );
        }
        return this.props.children;
    }
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    title: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
    subtitle: { color: '#777', textAlign: 'center', marginBottom: 20 },
    retryButton: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    retryText: { color: '#fff', fontSize: 16 },
});
