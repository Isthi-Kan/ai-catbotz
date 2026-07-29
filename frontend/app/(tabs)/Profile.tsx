import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert } from 'react-native';
import {
  LockKeyhole,
  MessageCircle,
  BellCheck,
  Clock,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { getUserProfileApi } from '@/share/GlobalApi';
import { getSecureItem, removeSecureItem, setSecureItem } from '@/share/auth';
import { useNavigation } from '@react-navigation/native'
import { useTheme, ThemeColors } from '@/share/ThemeContext';

type UserProfile = {
  id?: number;
  firstName?: string;
  lastName?: string;
  email?: string;
};

export default function ProfileScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { colors, colorTheme } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);
  const [user, setUser] = useState<UserProfile | null>(null);

  const getCatAvatar = (theme: string) => {
    switch (theme) {
      case 'blue':
        return require('./../../assets/images/cat7.png');
      case 'pink':
        return require('./../../assets/images/cat4.png');
      case 'purple':
        return require('./../../assets/images/cat3.png');
      case 'green':
        return require('./../../assets/images/cat6.png');
      default:
        return require('./../../assets/images/cat7.png');
    }
  };

  const menuItems = useMemo(() => [
    { id: 'account', title: 'Account & Security', icon: <LockKeyhole size={20} color={colors.PRIMARY} /> },
    { id: 'notifications', title: 'Notifications', icon: <BellCheck size={20} color={colors.PRIMARY} /> },
    { id: 'theme', title: 'Appearance & Theme', icon: <MessageCircle size={20} color={colors.PRIMARY} /> },
    { id: 'history', title: 'Chat History', icon: <Clock size={20} color={colors.PRIMARY} /> },
    { id: 'logout', title: 'Logout', icon: <LogOut size={20} color={colors.ERROR} />, isDanger: true },
  ], [colors]);

  const fetchProfile = async () => {
    // 1. Try loading cached user data from SecureStore first
    const cachedUserStr = await getSecureItem('user');
    if (cachedUserStr) {
      try {
        setUser(JSON.parse(cachedUserStr));
      } catch (e) {
        // Ignore JSON parse error
      }
    }

    // 2. Fetch latest user profile from Neon database via API
    try {
      const res = await getUserProfileApi();
      if (res?.success && res?.user) {
        setUser(res.user);
        await setSecureItem('user', JSON.stringify(res.user));
      }
    } catch (err) {
      console.error('Failed to load user profile:', err);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to sign out of your account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await removeSecureItem('token');
            await removeSecureItem('user');
            router.replace('/');
          },
        },
      ]
    );
  };

  const handleMenuPress = (itemId: string) => {
    if (itemId === 'account') {
      router.push('/pages/EditProfile');
    } else if (itemId === 'theme') {
      router.push('/pages/Theme');
    } else if (itemId === 'history') {
      router.push('/(tabs)/History');
    } else if (itemId === 'logout') {
      handleLogout();
    }
  };

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'User Name';

  useEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            backgroundColor: colors.CARD_ALT,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: colors.BORDER,
          }}>
            <ShieldCheck size={16} color={colors.PRIMARY} />
          </View>
          <Text style={{ color: colors.TEXT, fontWeight: '800', fontSize: 19, letterSpacing: -0.3 }}>Profile</Text>
        </View>
      ),
      headerTitleAlign: 'center',
      headerShadowVisible: false,
      headerStyle: {
        backgroundColor: colors.BACKGROUND,
      },
    });
  }, [navigation, colors]);

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}>

        {/* Profile Header Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarWrapper}>
            <Image
              source={getCatAvatar(colorTheme)}
              style={styles.profileImage}
            />
            <View style={styles.badgeIcon}>
              <Sparkles size={12} color={colors.WHITE} />
            </View>
          </View>

          <Text style={styles.userName}>{fullName}</Text>
          <Text style={styles.email}>{user?.email || 'Loading email...'}</Text>

          <View style={styles.proTag}>
            <ShieldCheck size={14} color={colors.PRIMARY} />
            <Text style={styles.proTagText}>Pro Member</Text>
          </View>
        </View>

        {/* Menu Card */}
        <View style={styles.menuCard}>
          {menuItems.map((item, index) => {
            const isLast = index === menuItems.length - 1;
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.menuItem, isLast && styles.menuItemLast]}
                activeOpacity={0.7}
                onPress={() => handleMenuPress(item.id)}>
                <View style={[styles.iconWrapper, item.isDanger && styles.dangerIconWrapper]}>
                  {item.icon}
                </View>
                <Text style={[styles.menuText, item.isDanger && styles.dangerMenuText]}>
                  {item.title}
                </Text>
                <ChevronRight
                  size={18}
                  color={item.isDanger ? colors.ERROR : colors.PLACEHOLDER}
                />
              </TouchableOpacity>
            );
          })}
        </View>

      </ScrollView>
    </View>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    screenContainer: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
    },
    scrollView: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
    },
    container: {
      flexGrow: 1,
      backgroundColor: colors.BACKGROUND,
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 110,
    },
    profileCard: {
      width: '100%',
      backgroundColor: colors.SURFACE,
      borderRadius: 24,
      paddingVertical: 20,
      paddingHorizontal: 20,
      alignItems: 'center',
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 16,
      elevation: 3,
    },
    avatarWrapper: {
      position: 'relative',
      marginBottom: 12,
    },
    profileImage: {
      width: 96,
      height: 96,
      borderRadius: 48,
      borderWidth: 3,
      borderColor: colors.PRIMARY_LIGHT,
    },
    badgeIcon: {
      position: 'absolute',
      bottom: 2,
      right: 2,
      backgroundColor: colors.PRIMARY,
      width: 26,
      height: 26,
      borderRadius: 13,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: colors.WHITE,
    },
    userName: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.TEXT,
      letterSpacing: -0.3,
      marginBottom: 2,
    },
    email: {
      fontSize: 14,
      color: colors.TEXT_SECONDARY,
      marginBottom: 12,
    },
    proTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.CARD_ALT,
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.BORDER,
    },
    proTagText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.PRIMARY,
    },
    menuCard: {
      width: '100%',
      backgroundColor: colors.SURFACE,
      borderRadius: 24,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 16,
      elevation: 3,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.DIVIDER,
    },
    menuItemLast: {
      borderBottomWidth: 0,
    },
    iconWrapper: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: colors.CARD_ALT,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 14,
    },
    dangerIconWrapper: {
      backgroundColor: '#FEE2E2',
    },
    menuText: {
      flex: 1,
      fontSize: 15,
      fontWeight: '600',
      color: colors.TEXT,
    },
    dangerMenuText: {
      color: colors.ERROR,
    },
  });