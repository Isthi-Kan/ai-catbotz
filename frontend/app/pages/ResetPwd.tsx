import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Lock, Eye, EyeOff, ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import Colors from '../../share/Colors';
import { resetPasswordApi } from '../../share/GlobalApi';

export default function ResetPwd() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; resetToken?: string }>();
  const email = params.email || '';
  const resetToken = params.resetToken || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const onResetPassword = async () => {
    if (!newPassword.trim() || !confirmPassword.trim()) {
      setErrorMessage('Please fill in both password fields.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (!email) {
      setErrorMessage('Missing email parameter. Please restart password reset.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      console.log('Resetting password for email:', email);
      const res = await resetPasswordApi({
        email,
        resetToken,
        newPassword,
      });

      if (!res || !res.success) {
        throw new Error(res?.message || 'Failed to reset password. Please try again.');
      }

      console.log('Password reset successful! Redirecting to Login...');
      Alert.alert(
        'Password Reset Successful!',
        'Your password has been updated successfully. Please log in with your new password.',
        [
          {
            text: 'Sign In',
            onPress: () => router.replace('/pages/Login'),
          },
        ]
      );
    } catch (error: any) {
      console.error('Reset Password Error:', error);
      setErrorMessage(error.message || 'An error occurred during password reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={22} color={Colors.TEXT} />
        </TouchableOpacity>

        {/* Header Icon */}
        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <Lock size={42} color={Colors.PRIMARY} />
          </View>
        </View>

        <Text style={styles.title}>Create New Password</Text>
        <Text style={styles.subtitle}>
          Your new password must be at least 6 characters long and different from previous passwords.
        </Text>

        {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

        {/* New Password Input */}
        <View style={styles.form}>
          <Text style={styles.label}>New Password</Text>
          <View style={styles.inputWrapper}>
            <Lock size={18} color={Colors.PRIMARY} style={styles.inputIcon} />
            <TextInput
              value={newPassword}
              onChangeText={(text) => {
                setNewPassword(text);
                setErrorMessage('');
              }}
              placeholder="Enter new password"
              secureTextEntry={!showNewPassword}
              placeholderTextColor={Colors.PLACEHOLDER}
              style={styles.input}
              editable={!loading}
            />
            <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
              {showNewPassword ? (
                <EyeOff size={20} color={Colors.TEXT_SECONDARY} />
              ) : (
                <Eye size={20} color={Colors.TEXT_SECONDARY} />
              )}
            </TouchableOpacity>
          </View>

          {/* Confirm New Password Input */}
          <Text style={styles.label}>Confirm New Password</Text>
          <View style={styles.inputWrapper}>
            <Lock size={18} color={Colors.PRIMARY} style={styles.inputIcon} />
            <TextInput
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                setErrorMessage('');
              }}
              placeholder="Confirm new password"
              secureTextEntry={!showConfirmPassword}
              placeholderTextColor={Colors.PLACEHOLDER}
              style={styles.input}
              editable={!loading}
            />
            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
              {showConfirmPassword ? (
                <EyeOff size={20} color={Colors.TEXT_SECONDARY} />
              ) : (
                <Eye size={20} color={Colors.TEXT_SECONDARY} />
              )}
            </TouchableOpacity>
          </View>

          {/* Reset Password Button */}
          <TouchableOpacity
            style={[styles.resetBtn, loading && { opacity: 0.7 }]}
            onPress={onResetPassword}
            activeOpacity={0.85}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color={Colors.WHITE} />
            ) : (
              <Text style={styles.resetBtnText}>Reset Password</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.BACKGROUND,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  backButton: {
    alignSelf: 'flex-start',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.SURFACE,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.BORDER,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(27, 168, 255, 0.10)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(27, 168, 255, 0.25)',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.TEXT,
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 28,
    paddingHorizontal: 10,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  form: {
    width: '100%',
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.TEXT,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.SURFACE,
    borderWidth: 1.5,
    borderColor: Colors.BORDER,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 54,
    marginBottom: 20,
    shadowColor: Colors.SHADOW,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.TEXT,
  },
  resetBtn: {
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.PRIMARY,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
    marginTop: 10,
  },
  resetBtnText: {
    color: Colors.WHITE,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});