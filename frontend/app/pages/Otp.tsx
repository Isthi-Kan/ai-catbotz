import React, { useState, useEffect, useRef } from 'react';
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
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ShieldCheck, ArrowLeft, RotateCw, KeyRound } from 'lucide-react-native';
import Colors from '../../share/Colors';
import { setSecureItem } from '../../share/auth';
import {
  verifyOtpApi,
  resendOtpApi,
  verifyResetOtpApi,
  forgotPasswordApi,
} from '../../share/GlobalApi';

const OTP_LENGTH = 6;

export default function Otp() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; firstName?: string; mode?: string }>();
  const email = params.email || '';
  const mode = params.mode || 'signup'; // 'signup' | 'reset'

  const [otpValues, setOtpValues] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [timer, setTimer] = useState(60);

  const inputRefs = useRef<Array<TextInput | null>>([]);

  // Countdown timer for resend
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleOtpChange = (text: string, index: number) => {
    setErrorMessage('');
    setSuccessMessage('');

    // Handle paste of full 6-digit code
    if (text.length > 1) {
      const pastedCode = text.replace(/[^0-9]/g, '').slice(0, OTP_LENGTH);
      if (pastedCode.length === OTP_LENGTH) {
        const newOtp = pastedCode.split('');
        setOtpValues(newOtp);
        inputRefs.current[OTP_LENGTH - 1]?.focus();
        return;
      }
    }

    const cleanDigit = text.replace(/[^0-9]/g, '').slice(-1);
    const newOtp = [...otpValues];
    newOtp[index] = cleanDigit;
    setOtpValues(newOtp);

    // Auto-advance focus to next input box
    if (cleanDigit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otpValues[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const onConfirm = async () => {
    const fullOtp = otpValues.join('');
    if (fullOtp.length < OTP_LENGTH) {
      setErrorMessage('Please enter the full 6-digit verification code.');
      return;
    }

    if (!email) {
      setErrorMessage('Missing email parameter. Please restart the request.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      if (mode === 'reset') {
        console.log('Verifying Reset OTP:', fullOtp, 'for email:', email);
        const res = await verifyResetOtpApi({
          email,
          otp: fullOtp,
        });

        if (!res || !res.success) {
          throw new Error(res?.message || 'Invalid or expired OTP. Please try again.');
        }

        console.log('Reset OTP verified! Redirecting to ResetPwd page...');
        router.push({
          pathname: '/pages/ResetPwd',
          params: {
            email,
            resetToken: res.resetToken || '',
          },
        });
      } else {
        console.log('Verifying Signup OTP:', fullOtp, 'for email:', email);
        const res = await verifyOtpApi({
          email,
          otp: fullOtp,
        });

        if (!res || !res.success) {
          throw new Error(res?.message || 'Invalid verification code. Please try again.');
        }

        console.log('Signup OTP verified! Account created:', res.user);

        if (res.token) {
          await setSecureItem('token', res.token);
        }
        if (res.user) {
          await setSecureItem('user', JSON.stringify(res.user));
        }

        if (router.canDismiss()) {
          router.dismissAll();
        }
        router.replace('/(tabs)/Home');
      }
    } catch (error: any) {
      console.error('OTP Verification Error:', error);
      setErrorMessage(error.message || 'An error occurred during verification.');
    } finally {
      setLoading(false);
    }
  };

  const onResendCode = async () => {
    if (timer > 0 || resending) return;

    setResending(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      let res;
      if (mode === 'reset') {
        res = await forgotPasswordApi(email);
      } else {
        res = await resendOtpApi(email);
      }

      if (res && res.success) {
        setSuccessMessage('A new verification code has been sent to your email.');
        setTimer(60);
        setOtpValues(Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
      } else {
        setErrorMessage(res?.message || 'Failed to resend verification code.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error resending code.');
    } finally {
      setResending(false);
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

        {/* Icon Header */}
        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            {mode === 'reset' ? (
              <KeyRound size={44} color={Colors.PRIMARY} />
            ) : (
              <ShieldCheck size={44} color={Colors.PRIMARY} />
            )}
          </View>
        </View>

        <Text style={styles.title}>
          {mode === 'reset' ? 'Password Reset Code' : 'Check your email'}
        </Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit code to{' '}
          <Text style={styles.emailText}>{email || 'your email address'}</Text>.
          Enter the code below to {mode === 'reset' ? 'reset your password' : 'verify your account'}.
        </Text>

        {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}
        {successMessage ? <Text style={styles.successText}>{successMessage}</Text> : null}

        {/* 6-Digit OTP Input Boxes */}
        <View style={styles.otpRow}>
          {otpValues.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputRefs.current[index] = ref)}
              style={[
                styles.otpBox,
                digit ? styles.otpBoxFilled : null,
                inputRefs.current[index]?.isFocused() ? styles.otpBoxFocused : null,
              ]}
              value={digit}
              onChangeText={(text) => handleOtpChange(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              keyboardType="number-pad"
              maxLength={6}
              selectTextOnFocus
              editable={!loading}
            />
          ))}
        </View>

        {/* Confirm Button */}
        <TouchableOpacity
          style={[styles.confirmButton, loading && { opacity: 0.7 }]}
          onPress={onConfirm}
          activeOpacity={0.85}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color={Colors.WHITE} />
          ) : (
            <Text style={styles.confirmButtonText}>
              {mode === 'reset' ? 'Confirm OTP' : 'Confirm & Create Account'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Resend OTP Section */}
        <View style={styles.resendContainer}>
          <Text style={styles.resendText}>Didn't receive the code? </Text>
          {timer > 0 ? (
            <Text style={styles.timerText}>Resend in {timer}s</Text>
          ) : (
            <TouchableOpacity onPress={onResendCode} disabled={resending}>
              {resending ? (
                <ActivityIndicator size="small" color={Colors.PRIMARY} />
              ) : (
                <View style={styles.resendLinkRow}>
                  <RotateCw size={14} color={Colors.PRIMARY} style={{ marginRight: 4 }} />
                  <Text style={styles.resendLink}>Resend Code</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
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
    alignItems: 'center',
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
    marginBottom: 24,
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
    marginBottom: 10,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 24,
    paddingHorizontal: 12,
  },
  emailText: {
    fontWeight: '700',
    color: Colors.TEXT,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  successText: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 32,
    gap: 8,
  },
  otpBox: {
    flex: 1,
    height: 56,
    backgroundColor: Colors.SURFACE,
    borderWidth: 1.5,
    borderColor: Colors.BORDER,
    borderRadius: 14,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
    color: Colors.TEXT,
    shadowColor: Colors.SHADOW,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  otpBoxFilled: {
    borderColor: Colors.PRIMARY,
    backgroundColor: 'rgba(27, 168, 255, 0.05)',
  },
  otpBoxFocused: {
    borderColor: Colors.PRIMARY,
    borderWidth: 2,
  },
  confirmButton: {
    width: '100%',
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
    marginBottom: 24,
  },
  confirmButtonText: {
    color: Colors.WHITE,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendText: {
    fontSize: 14,
    color: Colors.TEXT_SECONDARY,
  },
  timerText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.PRIMARY,
  },
  resendLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resendLink: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.PRIMARY,
  },
});