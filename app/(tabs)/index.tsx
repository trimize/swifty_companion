import { StyleSheet, TouchableOpacity, Platform, Image, ScrollView } from 'react-native';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { useState, useEffect } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { useUser } from '../../contexts/UserContext';
import { SkillsList } from '@/components/SkillsList';

export default function ProfileScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const { user, cursus, setCursus } = useUser();

  const menuItems = ['Achievements', 'Statistics', 'Settings'];

  const handleItemSelect = (item: any) => {
    setCursus(item);
    setIsExpanded(false);
  };

  const getSkillsFromCursus = () => {
    if (!cursus || !cursus.skills) return [];
    return cursus.skills.map((skill: any) => ({
      id: skill.id,
      name: skill.name,
      level: skill.level
    }));
  };

  useEffect(() => {
    if (user?.cursus_users && user.cursus_users.length > 0) {
      setCursus(user.cursus_users[0]);
    }
  }, [user]);

  if (!user || (Array.isArray(user) && user.length === 0)) {
    return <Redirect href="/search-student" />;
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header with Change Account button */}
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>
          Profile
        </ThemedText>
        <TouchableOpacity
          style={[
            styles.changeAccountButton,
            {
              backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#F2F2F7',
            }
          ]}
          onPress={() => router.push('/search-student')}
        >
          <ThemedText style={styles.changeAccountText}>
            Change Account
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ScrollView
        style={styles.contentContainer}
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <ThemedView style={styles.content}>
          <ThemedView
            style={[
              styles.profileCard,
              {
                backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
              }
            ]}
          >
            {/* Profile Picture and Info - Horizontal Layout */}
            <ThemedView style={[
              styles.profileHeader,
              {
                backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
              }
            ]}>
              <ThemedView style={styles.profileImageContainer}>
                <ThemedView
                  style={[
                    styles.profileImagePlaceholder,
                    {
                      backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#E5E5EA',
                    }
                  ]}
                >
                  {user?.image?.link ? (
                    <Image
                      source={{ uri: user.image.link }}
                      style={styles.profileImage}
                    />
                  ) : (
                    <IconSymbol
                      size={50}
                      name="person.fill"
                      color={colorScheme === 'dark' ? '#8E8E93' : '#8E8E93'}
                    />
                  )}
                </ThemedView>
              </ThemedView>

              <ThemedView style={[
                styles.profileInfo,
                {
                  backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
                }
              ]}>
                <ThemedText style={styles.profileName}>
                  {user?.first_name} {user?.last_name}
                </ThemedText>
                <ThemedText style={styles.profileEmail}>
                  {user?.email}
                </ThemedText>
                <ThemedText style={styles.profileLogin}>
                  @{user?.login}
                </ThemedText>
                <ThemedView style={[styles.statsContainer,
                {
                  backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
                }
                ]}>
                  <ThemedView style={[
                    styles.levelContainer,
                    {
                      backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
                    }
                  ]}>
                    <ThemedText style={styles.levelLabel}>Level</ThemedText>
                    <ThemedView
                      style={[
                        styles.levelBadge,
                        {
                          backgroundColor: Colors[colorScheme ?? 'light'].tint,
                        }
                      ]}
                    >
                      <ThemedText style={[
                        styles.levelText,
                        {
                          color: Colors[colorScheme ?? 'light'].background,
                        }
                      ]} >{cursus?.level}</ThemedText>
                    </ThemedView>
                  </ThemedView>
                  <ThemedView style={[
                    styles.walletContainer,
                    {
                      backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
                    }
                  ]}>
                    <ThemedText style={styles.walletLabel}>Wallet</ThemedText>
                    <ThemedView
                      style={[
                        styles.walletBadge,
                        {
                          backgroundColor: colorScheme === 'dark' ? '#2C2C2E' : '#F2F2F7',
                        }
                      ]}
                    >
                      <ThemedText style={styles.walletText}>{user?.wallet || 0}₳</ThemedText>
                    </ThemedView>
                  </ThemedView>
                  <ThemedView style={[styles.pointsContainer,
                  {
                    backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
                  }
                  ]}>
                    <ThemedText style={styles.pointsLabel}>Evaluation points</ThemedText>
                    <ThemedView
                      style={[
                        styles.pointsBadge,
                        {
                          backgroundColor: colorScheme === 'dark' ? '#34C759' : '#30D158',
                        }
                      ]}
                    >
                      <ThemedText style={styles.pointsText}>{user?.correction_point || 0}</ThemedText>
                    </ThemedView>
                  </ThemedView>
                </ThemedView>
              </ThemedView>
            </ThemedView>

            {/* Expandable Menu */}
            <ThemedView style={[styles.menuContainer,
            {
              backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
            }
            ]}>
              {/* Main Button */}
              <TouchableOpacity
                style={[
                  styles.mainMenuButton,
                  {
                    backgroundColor: colorScheme === 'dark' ? '#2C2C2E' : '#F2F2F7',
                    borderColor: colorScheme === 'dark' ? '#38383A' : '#C7C7CC',
                  }
                ]}
                onPress={() => setIsExpanded(!isExpanded)}
              >
                <ThemedText style={styles.mainMenuText}>
                  {cursus?.cursus.name || "Select cursus"}
                </ThemedText>
                <IconSymbol
                  size={16}
                  name={isExpanded ? "chevron.up" : "chevron.down"}
                  color={colorScheme === 'dark' ? '#8E8E93' : '#8E8E93'}
                />
              </TouchableOpacity>

              {/* Expanded Options - Absolutely Positioned */}
              {isExpanded && (
                <ThemedView
                  style={[
                    styles.expandedOptions,
                    {
                      backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
                      borderColor: colorScheme === 'dark' ? '#38383A' : '#C7C7CC',
                    }
                  ]}
                >
                  {user?.cursus_users?.map((item: any, index: number) => (
                    <TouchableOpacity
                      key={item.cursus.id}
                      style={[
                        styles.expandedMenuItem,
                        {
                          backgroundColor: cursus === item
                            ? Colors[colorScheme ?? 'light'].tint
                            : 'transparent',
                          borderBottomWidth: index === menuItems.length - 1 ? 0 : 1,
                          borderBottomColor: colorScheme === 'dark' ? '#38383A' : '#C7C7CC',
                        }
                      ]}
                      onPress={() => handleItemSelect(item)}
                    >
                      <ThemedText
                        style={[
                          styles.expandedMenuItemText,
                          {
                            color: cursus === item && colorScheme == 'dark' ? 'black' :
                              cursus === item && colorScheme != 'dark' ? 'white' :
                                colorScheme === 'dark' ? 'white' : 'black'
                          }
                        ]}
                      >
                        {item.cursus.name}
                      </ThemedText>
                      {cursus === item && (
                        <IconSymbol size={14} name="checkmark" color="#FFFFFF" />
                      )}
                    </TouchableOpacity>
                  ))}
                </ThemedView>
              )}
            </ThemedView>
          </ThemedView>
          <SkillsList skills={getSkillsFromCursus()} />
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: 'bold',
  },
  changeAccountButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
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
  changeAccountText: {
    fontSize: 14,
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
  },
  scrollContentContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 40,
    minHeight: '100%',
  },
  content: {
    marginTop: 20,
    // Removed zIndex to prevent scroll interference
  },
  profileCard: {
    borderRadius: 16,
    padding: 24,
    ...Platform.select({
      ios: {
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  profileImageContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginRight: 16,
    backgroundColor: '#E5E5EA',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 8,
  },
  profileLogin: {
    fontSize: 14,
    opacity: 0.6,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  levelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  levelLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  levelBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  levelText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  walletContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  walletLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  walletBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  walletText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  pointsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pointsLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  pointsBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  pointsText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  menuContainer: {
    position: 'relative',
    zIndex: 10,
  },
  mainMenuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderRadius: 12,
  },
  mainMenuText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
    fontWeight: '500',
  },
  expandedOptions: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 10,
    marginTop: 4,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  expandedMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  expandedMenuItemText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
});
