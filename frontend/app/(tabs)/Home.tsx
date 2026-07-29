import { View, Text, TouchableOpacity, Image, ScrollView, BackHandler, Modal, StyleSheet } from 'react-native'
import React, { useEffect, useCallback, useState, useMemo } from 'react'
import { useNavigation } from '@react-navigation/native'
import { useFocusEffect, useRouter } from 'expo-router'
import { SettingsIcon, User, LogOut } from 'lucide-react-native';
import AgentListComponent from '@/components/Home/AgentListComponent';
import AgentBanner from '@/components/Home/AgentBanner';
import { removeSecureItem } from '@/share/auth';
import { useTheme, ThemeColors } from '@/share/ThemeContext';

export default function Home() {
  const navigation = useNavigation();
  const router = useRouter();
  const { colors, colorTheme } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        // Prevent navigating back to auth screens (Login/Register)
        return true;
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [])
  );

  const getLogoSource = (theme: string) => {
    switch (theme) {
      case 'blue':
        return require('./../../assets/images/logo1.png');
      case 'pink':
        return require('./../../assets/images/logo2.png');
      case 'purple':
        return require('./../../assets/images/logo3.png');
      case 'green':
        return require('./../../assets/images/logo4.png');
      default:
        return require('./../../assets/images/logo1.png');
    }
  };

  useEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <Image source={getLogoSource(colorTheme)} style={{
          width: 150,
          height: 150,
          marginTop: 5,
          resizeMode: 'contain'
        }} />
      ),
      headerTitleAlign: 'center',
      headerShadowVisible: false,
      headerStyle: {
        backgroundColor: colors.BACKGROUND,
      },
      headerLeft: () => (
        <TouchableOpacity style={{
          marginLeft: 15,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 5,
          backgroundColor: colors.CARD_ALT,
          paddingVertical: 5,
          paddingHorizontal: 10,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: colors.BORDER
        }}>
          <Image source={require('./../../assets/images/diamond.png')} style={{ width: 14, height: 14, resizeMode: 'contain' }} />
          <Text style={{ fontSize: 13, color: colors.PRIMARY, fontWeight: '800' }}>Pro</Text>
        </TouchableOpacity>
      ),
      headerRight: () => (
        <TouchableOpacity
          style={{
            marginRight: 15,
            width: 34,
            height: 34,
            borderRadius: 17,
            backgroundColor: isMenuOpen ? colors.CARD_ALT : 'rgba(100, 116, 139, 0.08)',
            justifyContent: 'center',
            alignItems: 'center'
          }}
          onPress={() => setIsMenuOpen(prev => !prev)}
        >
          <SettingsIcon size={18} color={isMenuOpen ? colors.PRIMARY : colors.TEXT} />
        </TouchableOpacity>
      )
    });
  }, [navigation, isMenuOpen, colors, colorTheme]);

  const handleProfilePress = () => {
    setIsMenuOpen(false);
    router.push('/(tabs)/Profile');
  };

  const handleLogoutClick = () => {
    setIsMenuOpen(false);
    setShowLogoutConfirm(true);
  };

  const performLogout = async () => {
    setShowLogoutConfirm(false);
    await removeSecureItem('token');
    await removeSecureItem('user');
    router.replace('/');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.BACKGROUND }}>
      <ScrollView
        style={{ backgroundColor: colors.BACKGROUND }}
        contentContainerStyle={{ padding: 15, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      >
        <AgentListComponent isFeatured={true} />
        <AgentBanner />
        <AgentListComponent isFeatured={false} />
      </ScrollView>

      {/* Settings Dropdown Menu Modal */}
      <Modal
        visible={isMenuOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsMenuOpen(false)}
      >
        <TouchableOpacity
          style={styles.dropdownOverlay}
          activeOpacity={1}
          onPress={() => setIsMenuOpen(false)}
        >
          <View style={styles.dropdownContainer}>
            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={handleProfilePress}
            >
              <User size={18} color={colors.TEXT} />
              <Text style={styles.menuText}>Profile</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={handleLogoutClick}
            >
              <LogOut size={18} color={colors.ERROR} />
              <Text style={[styles.menuText, { color: colors.ERROR }]}>Logout</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutConfirm}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLogoutConfirm(false)}
      >
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmCard}>
            <View style={styles.logoutIconBadge}>
              <LogOut size={24} color={colors.ERROR} />
            </View>
            <Text style={styles.confirmTitle}>Confirm Logout</Text>
            <Text style={styles.confirmSubtext}>Are you sure you want to log out of your account?</Text>

            <View style={styles.confirmButtonRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                activeOpacity={0.7}
                onPress={() => setShowLogoutConfirm(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.logoutBtn}
                activeOpacity={0.7}
                onPress={performLogout}
              >
                <Text style={styles.logoutBtnText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    dropdownOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.15)',
    },
    dropdownContainer: {
      position: 'absolute',
      top: 60,
      right: 15,
      width: 150,
      backgroundColor: colors.SURFACE,
      borderRadius: 14,
      paddingVertical: 6,
      borderWidth: 1,
      borderColor: `${colors.PRIMARY}26`,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 10,
      elevation: 8,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 10,
      paddingHorizontal: 14,
    },
    menuText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.TEXT,
    },
    menuDivider: {
      height: 1,
      backgroundColor: colors.DIVIDER,
      marginVertical: 2,
    },
    confirmOverlay: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    confirmCard: {
      width: '88%',
      maxWidth: 340,
      backgroundColor: colors.SURFACE,
      borderRadius: 20,
      padding: 20,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 10,
    },
    logoutIconBadge: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
    },
    confirmTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.TEXT,
      marginBottom: 6,
    },
    confirmSubtext: {
      fontSize: 13,
      color: colors.TEXT_SECONDARY,
      textAlign: 'center',
      marginBottom: 20,
    },
    confirmButtonRow: {
      flexDirection: 'row',
      gap: 12,
      width: '100%',
    },
    cancelBtn: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: colors.CARD_ALT,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.BORDER,
    },
    cancelBtnText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.TEXT,
    },
    logoutBtn: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: colors.ERROR,
      alignItems: 'center',
    },
    logoutBtnText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.WHITE,
    },
  });
