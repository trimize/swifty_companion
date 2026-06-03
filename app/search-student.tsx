import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import axios from 'axios';
import { BlurView } from 'expo-blur';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Animated, Platform, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useUser } from '../contexts/UserContext';

export default function SearchStudentScreen() {
    const colorScheme = useColorScheme();
    const [searchText, setSearchText] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isFocused, setIsFocused] = useState(false);
    const { accessToken, setUser } = useUser();
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    // Animation values
    const floatAnim1 = useRef(new Animated.Value(0)).current;
    const floatAnim2 = useRef(new Animated.Value(0)).current;
    const floatAnim3 = useRef(new Animated.Value(0)).current;

    useFocusEffect(
        useCallback(() => {
            setIsFocused(true);

            return () => {
                setIsFocused(false);
            };
        }, [])
    );

    const fetchUser = async () => {
        if (!searchText.trim()) {
            setError('Please enter a login');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const response = await axios.get(`https://api.intra.42.fr/v2/users/${searchText.trim()}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
                timeout: 10000, // 10 second timeout
            });
            setUser(response.data);
            router.replace('/');
        } catch (error: any) {

            let errorMessage = 'An unexpected error occurred';

            if (error.code === 'ECONNABORTED') {
                errorMessage = 'Request timed out. Please check your internet connection and try again.';
            } else if (error.response) {
                // Server responded with error status
                switch (error.response.status) {
                    case 404:
                        errorMessage = `User "${searchText}" not found. Please check the login and try again.`;
                        break;
                    case 401:
                        errorMessage = 'Authentication failed. Please try logging in again.';
                        break;
                    case 403:
                        errorMessage = 'Access denied. You do not have permission to view this user.';
                        break;
                    case 429:
                        errorMessage = 'Too many requests. Please wait a moment and try again.';
                        break;
                    case 500:
                        errorMessage = 'Server error. Please try again later.';
                        break;
                    default:
                        errorMessage = `Server error (${error.response.status}). Please try again later.`;
                }
            } else if (error.request) {
                // Network error
                errorMessage = 'Network error. Please check your internet connection and try again.';
            }

            setError(errorMessage);

            Alert.alert(
                'Error',
                errorMessage,
                [{ text: 'OK', style: 'default' }]
            );
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        let anim1: Animated.CompositeAnimation | null = null;
        let anim2: Animated.CompositeAnimation | null = null;
        let anim3: Animated.CompositeAnimation | null = null;

        if (isFocused) {
            const createFloatingAnimation = (animValue: Animated.Value, duration: number) => {
                return Animated.loop(
                    Animated.sequence([
                        Animated.timing(animValue, {
                            toValue: 1,
                            duration: duration,
                            useNativeDriver: true,
                        }),
                        Animated.timing(animValue, {
                            toValue: 0,
                            duration: duration,
                            useNativeDriver: true,
                        }),
                    ]),
                    { iterations: -1 }
                );
            };

            anim1 = createFloatingAnimation(floatAnim1, 6000);
            anim2 = createFloatingAnimation(floatAnim2, 8000);
            anim3 = createFloatingAnimation(floatAnim3, 7000);
            anim1.start();
            anim2.start();
            anim3.start();
        }

        return () => {
            // Stop all animations immediately
            if (anim1) anim1.stop();
            if (anim2) anim2.stop();
            if (anim3) anim3.stop();
            floatAnim1.stopAnimation();
            floatAnim2.stopAnimation();
            floatAnim3.stopAnimation();
        };
    }, [isFocused, floatAnim1, floatAnim2, floatAnim3]);

    return (
        <ThemedView style={styles.container}>
            {/* Animated Background Elements - Only render when screen is focused */}
            {isFocused && (
                <>
                    <Animated.View
                        style={[
                            styles.floatingElement,
                            styles.element1,
                            {
                                backgroundColor: Colors[colorScheme ?? 'light'].tint,
                                transform: [
                                    {
                                        translateY: floatAnim1.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [0, -60],
                                        }),
                                    },
                                    {
                                        translateX: floatAnim1.interpolate({
                                            inputRange: [0, 0.5, 1],
                                            outputRange: [0, 30, -20],
                                        }),
                                    },
                                    {
                                        scale: floatAnim1.interpolate({
                                            inputRange: [0, 0.5, 1],
                                            outputRange: [1, 1.1, 0.95],
                                        }),
                                    },
                                ],
                            },
                        ]}
                    />
                    <Animated.View
                        style={[
                            styles.floatingElement,
                            {
                                // Bubble is now fully inside the page
                                backgroundColor: colorScheme === 'dark' ? '#FF6B6B' : '#4ECDC4',
                                position: 'absolute',
                                opacity: 0.25,
                                zIndex: -10,
                                top: '55%',
                                left: 0,
                                width: 140,
                                height: 140,
                                borderRadius: 70,
                                // No negative left or translateX values
                                transform: [
                                    {
                                        translateY: floatAnim2.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [0, 60],
                                        }),
                                    },
                                    {
                                        translateX: floatAnim2.interpolate({
                                            inputRange: [0, 0.3, 0.7, 1],
                                            outputRange: [0, 10, 25, 15],
                                        }),
                                    },
                                    {
                                        rotate: floatAnim2.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: ['0deg', '360deg'],
                                        }),
                                    },
                                ],
                            },
                        ]}
                    />
                    <Animated.View
                        style={[
                            styles.floatingElement,
                            styles.element3,
                            {
                                backgroundColor: colorScheme === 'dark' ? '#45B7D1' : '#96CEB4',
                                transform: [
                                    {
                                        translateY: floatAnim3.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [0, -45],
                                        }),
                                    },
                                    {
                                        translateX: floatAnim3.interpolate({
                                            inputRange: [0, 0.4, 0.8, 1],
                                            outputRange: [0, 50, -30, -15],
                                        }),
                                    },
                                    {
                                        scale: floatAnim3.interpolate({
                                            inputRange: [0, 0.3, 0.7, 1],
                                            outputRange: [1, 0.8, 1.2, 1],
                                        }),
                                    },
                                ],
                            },
                        ]}
                    />

                    {/* Blur overlay */}
                    <BlurView
                        intensity={20}
                        style={styles.blurOverlay}
                        tint={colorScheme === 'dark' ? 'dark' : 'light'}
                    />
                </>
            )}

            <ThemedView style={styles.content}>
                <ThemedText type="title" style={styles.title}>
                    Search student
                </ThemedText>
                <TextInput
                    style={[
                        styles.searchInput,
                        {
                            backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#F2F2F7',
                            color: Colors[colorScheme ?? 'light'].text,
                            borderColor: error ? '#FF453A' : (colorScheme === 'dark' ? '#38383A' : '#C7C7CC'),
                        }
                    ]}
                    placeholder="Enter student username..."
                    placeholderTextColor={colorScheme === 'dark' ? '#8E8E93' : '#8E8E93'}
                    value={searchText}
                    onChangeText={(text) => {
                        setSearchText(text);
                        if (error) setError(null); // Clear error when user types
                    }}
                    returnKeyType="search"
                    onSubmitEditing={fetchUser}
                    clearButtonMode="while-editing"
                    autoCapitalize="none"
                    editable={!isLoading}
                />

                {error && (
                    <ThemedView style={styles.errorContainer}>
                        <IconSymbol size={16} name="exclamationmark.triangle.fill" color="#FF453A" />
                        <ThemedText style={styles.errorText}>{error}</ThemedText>
                    </ThemedView>
                )}

                <TouchableOpacity
                    style={[
                        styles.searchButton,
                        {
                            backgroundColor: Colors[colorScheme ?? 'light'].tint,
                            opacity: (searchText.trim() && !isLoading) ? 1 : 0.5,
                        }
                    ]}
                    onPress={fetchUser}
                    disabled={!searchText.trim() || isLoading}
                >
                    {isLoading ? (
                        <IconSymbol size={20} name="hourglass" color={colorScheme === 'dark' ? "#000000" : "#FFFFFF"} />
                    ) : (
                        <IconSymbol size={20} name="magnifyingglass" color={colorScheme === 'dark' ? "#000000" : "#FFFFFF"} />
                    )}
                    <ThemedText style={[
                        styles.searchButtonText,
                        {
                            color: Colors[colorScheme ?? 'light'].background,
                        }
                    ]}>
                        {isLoading ? 'Searching...' : 'Search'}
                    </ThemedText>
                </TouchableOpacity>
            </ThemedView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        zIndex: -1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 80 : 60,
        zIndex: 1,
        backgroundColor: 'transparent',
    },
    title: {
        fontSize: 34,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    floatingElement: {
        position: 'absolute',
        opacity: 0.25,
        zIndex: -10,
    },
    blurOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: -5,
    },
    element1: {
        width: 280,
        height: 280,
        borderRadius: 140,
        top: '5%',
        right: '-10%',
    },
    element2: {
        width: 220,
        height: 220,
        borderRadius: 110,
        top: '55%',
        left: '-15%',
    },
    element3: {
        width: 180,
        height: 180,
        borderRadius: 90,
        top: '30%',
        right: '10%',
    },
    searchInput: {
        height: 50,
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 16,
        fontSize: 17,
        fontWeight: '400',
        marginBottom: 20,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: {
                    width: 0,
                    height: 1,
                },
                shadowOpacity: 0.1,
                shadowRadius: 2,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    searchButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 50,
        borderRadius: 12,
        paddingHorizontal: 32,
        gap: 8,
        alignSelf: 'center',
        minWidth: 120,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: {
                    width: 0,
                    height: 2,
                },
                shadowOpacity: 0.15,
                shadowRadius: 4,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    searchButtonText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: '600',
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 16,
        paddingHorizontal: 4,
        gap: 8,
    },
    errorText: {
        color: '#FF453A',
        fontSize: 14,
        fontWeight: '500',
        flex: 1,
    },
});
