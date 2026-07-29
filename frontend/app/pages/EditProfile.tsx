import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Image,
  Pressable,
} from 'react-native';
import { useNavigation, useRouter } from 'expo-router';
import { User, Mail, Lock, Sparkles, CheckCircle2, Trash2 } from 'lucide-react-native';
import { getSecureItem, setSecureItem, removeSecureItem } from '@/share/auth';
import { getUserProfileApi, updateUserProfileApi, deleteAccountApi } from '@/share/GlobalApi';
import { useTheme, ThemeColors } from '@/share/ThemeContext';

export default function EditProfile() {
  const navigation = useNavigation();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      headerTitle: 'Account & Security',
      headerBackTitle: '',
      headerStyle: {
        backgroundColor: colors.SURFACE,
      },
      headerTitleStyle: {
        fontWeight: '700',
        color: colors.TEXT,
      },
      headerShadowVisible: false,
    });
  }, [navigation, colors]);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    setLoading(true);
    const cachedUserStr = await getSecureItem('user');
    if (cachedUserStr) {
      try {
        const u = JSON.parse(cachedUserStr);
        if (u.firstName) setFirstName(u.firstName);
        if (u.lastName) setLastName(u.lastName);
        if (u.email) setEmail(u.email);
      } catch (e) {}
    }

    try {
      const res = await getUserProfileApi();
      if (res?.success && res?.user) {
        setFirstName(res.user.firstName || '');
        setLastName(res.user.lastName || '');
        setEmail(res.user.email || '');
        await setSecureItem('user', JSON.stringify(res.user));
      }
    } catch (err) {
      console.error('Error loading user profile in EditProfile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!firstName.trim()) {
      Alert.alert('Validation Error', 'First name is required.');
      return;
    }
    if (!lastName.trim()) {
      Alert.alert('Validation Error', 'Last name is required.');
      return;
    }

    setSaving(true);
    try {
      const res = await updateUserProfileApi({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });

      if (res?.success && res?.user) {
        await setSecureItem('user', JSON.stringify(res.user));
        Alert.alert('Success', 'Profile updated successfully!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        Alert.alert('Error', res?.message || 'Failed to update profile.');
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      Alert.alert('Error', 'An error occurred while saving profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to permanently delete your account? This action cannot be undone and will delete all your AI agents, tasks, and chat history.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              const res = await deleteAccountApi();
              if (res?.success) {
                await removeSecureItem('token');
                await removeSecureItem('user');
                Alert.alert('Account Deleted', 'Your account has been permanently removed.', [
                  { text: 'OK', onPress: () => router.replace('/') },
                ]);
              } else {
                Alert.alert('Error', res?.message || 'Failed to delete account.');
              }
            } catch (err) {
              console.error('Error deleting account:', err);
              Alert.alert('Error', 'An error occurred while deleting account.');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.PRIMARY} />
        <Text style={styles.loadingText}>Loading profile data...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {/* Profile Avatar & Header Card */}
        <View style={styles.avatarCard}>
          <View style={styles.avatarWrapper}>
            <Image
              source={require('./../../assets/images/CodeAgent.png')}
              style={styles.avatarImage}
            />
            <View style={styles.badgeIcon}>
              <Sparkles size={14} color={colors.WHITE} />
            </View>
          </View>
          <Text style={styles.avatarTitle}>
            {firstName || lastName ? `${firstName} ${lastName}`.trim() : 'User Profile'}
          </Text>
          <Text style={styles.avatarSubtitle}>{email || 'user@example.com'}</Text>
        </View>

        {/* Edit Form Card */}
        <View style={styles.formCard}>
          {/* First Name Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>First Name</Text>
            <View style={styles.inputWrapper}>
              <User size={18} color={colors.PRIMARY} style={styles.inputIcon} />
              <TextInput
                placeholder="Enter first name"
                placeholderTextColor={colors.PLACEHOLDER}
                style={styles.input}
                value={firstName}
                onChangeText={setFirstName}
                editable={!saving && !deleting}
              />
            </View>
          </View>

          {/* Last Name Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Last Name</Text>
            <View style={styles.inputWrapper}>
              <User size={18} color={colors.PRIMARY} style={styles.inputIcon} />
              <TextInput
                placeholder="Enter last name"
                placeholderTextColor={colors.PLACEHOLDER}
                style={styles.input}
                value={lastName}
                onChangeText={setLastName}
                editable={!saving && !deleting}
              />
            </View>
          </View>

          {/* Email Address (Read-only) */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Email Address</Text>
              <View style={styles.lockedBadge}>
                <Lock size={10} color={colors.TEXT_SECONDARY} />
                <Text style={styles.lockedText}>Read-only</Text>
              </View>
            </View>
            <View style={[styles.inputWrapper, styles.readOnlyInputWrapper]}>
              <Mail size={18} color={colors.PLACEHOLDER} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.readOnlyInput]}
                value={email}
                editable={false}
              />
            </View>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.saveButton, (saving || deleting) && { opacity: 0.7 }]}
          activeOpacity={0.85}
          onPress={handleSaveProfile}
          disabled={saving || deleting}>
          {saving ? (
            <ActivityIndicator color={colors.WHITE} />
          ) : (
            <View style={styles.saveButtonContent}>
              <CheckCircle2 size={18} color={colors.WHITE} />
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Danger Zone / Delete Account Card */}
        <View style={styles.dangerCard}>
          <View style={styles.dangerHeader}>
            <View style={styles.dangerIconBadge}>
              <Trash2 size={18} color={colors.ERROR} />
            </View>
            <View style={styles.dangerTextWrapper}>
              <Text style={styles.dangerTitle}>Danger Zone</Text>
              <Text style={styles.dangerSubtitle}>
                Permanently erase your account, agents, and task history.
              </Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && styles.deleteButtonPressed,
              (deleting || saving) && { opacity: 0.6 },
            ]}
            onPress={handleDeleteAccount}
            disabled={deleting || saving}>
            {deleting ? (
              <ActivityIndicator color={colors.ERROR} size="small" />
            ) : (
              <View style={styles.deleteButtonContent}>
                <Trash2 size={16} color={colors.ERROR} />
                <Text style={styles.deleteButtonText}>Delete Account</Text>
              </View>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.BACKGROUND,
    },
    loadingText: {
      marginTop: 12,
      fontSize: 14,
      color: colors.TEXT_SECONDARY,
    },
    scrollContent: {
      padding: 20,
      paddingBottom: 40,
    },
    avatarCard: {
      backgroundColor: colors.SURFACE,
      borderRadius: 24,
      padding: 24,
      alignItems: 'center',
      marginBottom: 20,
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
    avatarImage: {
      width: 90,
      height: 90,
      borderRadius: 45,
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
    avatarTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.TEXT,
      letterSpacing: -0.3,
    },
    avatarSubtitle: {
      fontSize: 13,
      color: colors.TEXT_SECONDARY,
      marginTop: 4,
    },
    formCard: {
      backgroundColor: colors.SURFACE,
      borderRadius: 24,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 16,
      elevation: 3,
      marginBottom: 20,
    },
    inputGroup: {
      marginBottom: 18,
    },
    labelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    label: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.TEXT,
      marginBottom: 8,
    },
    lockedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.CARD_ALT,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 8,
    },
    lockedText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.TEXT_SECONDARY,
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.BACKGROUND,
      borderWidth: 1.5,
      borderColor: colors.BORDER,
      borderRadius: 14,
      paddingHorizontal: 14,
    },
    readOnlyInputWrapper: {
      backgroundColor: colors.CARD_ALT,
      borderColor: colors.BORDER,
    },
    inputIcon: {
      marginRight: 10,
    },
    input: {
      flex: 1,
      height: 48,
      fontSize: 15,
      color: colors.TEXT,
    },
    readOnlyInput: {
      color: colors.TEXT_SECONDARY,
    },
    saveButton: {
      backgroundColor: colors.PRIMARY,
      paddingVertical: 16,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 14,
      elevation: 6,
      marginBottom: 20,
    },
    saveButtonContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    saveButtonText: {
      color: colors.WHITE,
      fontWeight: '800',
      fontSize: 16,
      letterSpacing: 0.2,
    },
    dangerCard: {
      backgroundColor: '#FEF2F2',
      borderRadius: 24,
      padding: 12,
      borderWidth: 1.5,
      borderColor: 'rgba(239, 68, 68, 0.25)',
      marginBottom: 10,
    },
    dangerHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 14,
      gap: 12,
    },
    dangerIconBadge: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: 'rgba(239, 68, 68, 0.12)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    dangerTextWrapper: {
      flex: 1,
    },
    dangerTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: '#991B1B',
      letterSpacing: -0.2,
    },
    dangerSubtitle: {
      fontSize: 12,
      color: '#B91C1C',
      marginTop: 2,
      lineHeight: 16,
    },
    deleteButton: {
      backgroundColor: colors.SURFACE,
      borderWidth: 1.5,
      borderColor: '#FCA5A5',
      borderRadius: 14,
      paddingVertical: 13,
      paddingHorizontal: 16,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#EF4444',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 2,
    },
    deleteButtonPressed: {
      backgroundColor: '#FEE2E2',
      borderColor: '#EF4444',
    },
    deleteButtonContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    deleteButtonText: {
      color: colors.ERROR,
      fontSize: 14,
      fontWeight: '800',
      letterSpacing: 0.2,
    },
  });