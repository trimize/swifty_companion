import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import axios from 'axios';
import { Alert, ActivityIndicator, View, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';

interface UserContextType {
    user: any | null;
    accessToken: string | null;
    setUser: (user: any) => void;
    cursus: any | null;
    setCursus: (cursus: any) => void;
    isTokenLoading: boolean;
    tokenError: string | null;
    retryGetAccessToken: () => Promise<void>
}

const UserContext = createContext<UserContextType | undefined>(undefined);

interface UserProviderProps {
    children: ReactNode;
}

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
    const [user, setUser] = useState<any | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [cursus, setCursus] = useState<any | null>(null);
    const [isTokenLoading, setIsTokenLoading] = useState<boolean>(false);
    const [tokenError, setTokenError] = useState<string | null>(null);
    const [isRefresh, setIsRefresh] = useState<boolean>(false);

    const UID = process.env.EXPO_PUBLIC_UID;
    const SECRET = process.env.EXPO_PUBLIC_SECRET_KEY;
    const API_BASE_URL = 'https://api.intra.42.fr';

    const getAccessToken = async () => {
        if (!UID || !SECRET) {
            const errorMessage = 'Missing API credentials. Please check your environment configuration.';
            setTokenError(errorMessage);
            Alert.alert(
                'Configuration Error',
                errorMessage,
                [{ text: 'OK', style: 'default' }]
            );
            return;
        }
        if (!isRefresh)
            setIsTokenLoading(true);
        setTokenError(null);

        try {
            const response = await axios.post(`${API_BASE_URL}/oauth/token`, {
                grant_type: 'client_credentials',
                client_id: UID,
                client_secret: SECRET,
            }, {
                timeout: 15000,
            });

            setAccessToken(response.data.access_token);
        } catch (error: any) {
            console.error('Error getting access token:', error);

            let errorMessage = 'Failed to authenticate with 42 API';

            if (error.code === 'ECONNABORTED') {
                errorMessage = 'Connection timeout. Please check your internet connection and try again.';
            } else if (error.response) {
                switch (error.response.status) {
                    case 400:
                        errorMessage = 'Invalid API credentials. Please check your configuration.';
                        break;
                    case 401:
                        errorMessage = 'Unauthorized. Please check your API credentials.';
                        break;
                    case 403:
                        errorMessage = 'Access forbidden. Your API credentials may be invalid or expired.';
                        break;
                    case 429:
                        errorMessage = 'Too many authentication requests. Please wait a moment and try again.';
                        break;
                    case 500:
                        errorMessage = '42 API server error. Please try again later.';
                        break;
                    default:
                        errorMessage = `Authentication failed (${error.response.status}). Please try again later.`;
                }
            } else if (error.request) {
                errorMessage = 'Network error. Please check your internet connection and try again.';
            }

            setTokenError(errorMessage);

            if (!isRefresh) {
                Alert.alert(
                    'Authentication Error',
                    `${errorMessage}\n\nThe app requires authentication to function properly.`,
                    [
                        { text: 'Retry', onPress: () => getAccessToken() },
                        { text: 'Cancel', style: 'cancel' }
                    ]
                );
            }
            else {
                console.log('🔄 Token refresh failed, retrying in 30 seconds...');
                setTimeout(async () => {
                    await getAccessToken();
                }, 30000);
            }
        } finally {
            if (!isRefresh)
                setIsTokenLoading(false);
        }
    };

    const retryGetAccessToken = async () => {
        await getAccessToken();
    };

    const getTokenInfo = async () => {
        if (!accessToken) return null;

        try {
            const response = await axios.get('https://api.intra.42.fr/oauth/token/info', {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
                timeout: 10000,
            });
            return response.data;
        } catch (error: any) {
            console.error('Failed to get token info:', error);
            return null;
        }
    };

    useEffect(() => {
        let refreshTimer: number | null = null;

        const setupTokenRefresh = async () => {
            if (!accessToken) return;

            try {
                const tokenInfo = await getTokenInfo();

                if (tokenInfo && tokenInfo.expires_in_seconds) {
                    const expiresInSeconds = tokenInfo.expires_in_seconds;
                    const refreshInSeconds = Math.max(expiresInSeconds - 60, 10);
                    const refreshInMs = refreshInSeconds * 1000;

                    console.log(`🔑 Token expires in ${(refreshInSeconds / 60).toFixed(1)} mins`);
                    console.log(`⏰ Will refresh token in ${(refreshInSeconds / 60).toFixed(1)} mins`);

                    refreshTimer = setTimeout(async () => {
                        console.log('🔄 Refreshing token automatically...');
                        try {
                            await getAccessToken();
                            console.log('✅ Token refreshed successfully');
                        } catch (error) {
                            console.error('❌ Failed to refresh token:', error);
                            setTimeout(async () => {
                                console.log('🔄 Retrying token refresh...');
                                await getAccessToken();
                            }, 30000);
                        }
                    }, refreshInMs);
                }
            } catch (error) {
                console.error('Failed to setup token refresh:', error);
            }
        };

        setupTokenRefresh();

        return () => {
            if (refreshTimer) {
                clearTimeout(refreshTimer);
            }
        };
    }, [accessToken]);

    useEffect(() => {
        getAccessToken();
        setIsRefresh(true);
    }, []);

    const value: UserContextType = {
        user,
        accessToken,
        setUser,
        cursus,
        setCursus,
        isTokenLoading,
        tokenError,
        retryGetAccessToken,
    };

    return (
        <UserContext.Provider value={value}>
            {isTokenLoading && !accessToken ? (
                <AuthLoadingScreen tokenError={tokenError} onRetry={getAccessToken} />
            ) : (
                children
            )}
        </UserContext.Provider>
    );
};

const AuthLoadingScreen = ({ tokenError, onRetry }: { tokenError: string | null, onRetry: () => void }) => {
    const colorScheme = useColorScheme();

    return (
        <ThemedView style={styles.loadingContainer}>
            <View style={styles.loadingContent}>
                {tokenError ? (
                    <>
                        <ThemedText style={styles.errorTitle}>Authentication Failed</ThemedText>
                        <ThemedText style={styles.errorMessage}>{tokenError}</ThemedText>
                        <TouchableOpacity
                            style={[
                                styles.retryButton,
                                { backgroundColor: Colors[colorScheme ?? 'light'].tint }
                            ]}
                            onPress={onRetry}
                        >
                            <ThemedText style={[styles.retryButtonText, { color: Colors[colorScheme ?? 'light'].background }]}>
                                Retry
                            </ThemedText>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <ActivityIndicator
                            size="large"
                            color={Colors[colorScheme ?? 'light'].tint}
                            style={styles.spinner}
                        />
                        <ThemedText style={styles.loadingText}>Authenticating with 42 API...</ThemedText>
                    </>
                )}
            </View>
        </ThemedView>
    );
};

export const useUser = (): UserContextType => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingContent: {
        alignItems: 'center',
        maxWidth: 300,
    },
    spinner: {
        marginBottom: 20,
    },
    loadingText: {
        fontSize: 16,
        textAlign: 'center',
        opacity: 0.7,
    },
    errorTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
        textAlign: 'center',
    },
    errorMessage: {
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
        opacity: 0.8,
    },
    retryButton: {
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    retryButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },
});