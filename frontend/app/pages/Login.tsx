import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import Colors from '../../share/Colors';
import { useRouter } from 'expo-router';
import { BACKEND_URL, setSecureItem } from '../../share/auth';


import { useTheme } from '../../share/ThemeContext';

export default function Login() {
  const router = useRouter();
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const onLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Email and password are required');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      console.log('Sending login request to:', `${BACKEND_URL}/api/auth/login`);
      const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Invalid credentials');
      }

      console.log('Login successful:', data.user);
      await setSecureItem('token', data.token);
      await setSecureItem('user', JSON.stringify(data.user));

      if (router.canDismiss()) {
        router.dismissAll();
      }
      router.replace('/(tabs)/Home');
    } catch (error: any) {
      if (error?.message === 'Invalid credentials' || error?.message === 'Login failed' || error?.message?.toLowerCase().includes('credential')) {
        setErrorMessage('Invalid email or password.');
      } else {
        setErrorMessage(error?.message || 'Invalid email or password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Image
          source={require('../../assets/images/login3.png')}
          style={styles.image}
        />

        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to continue to AI CatBotz</Text>

        <View style={styles.form}>
          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}

          <TextInput
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errorMessage) setErrorMessage('');
            }}
            placeholder="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor={Colors.PLACEHOLDER}
            style={styles.input}
            editable={!loading}
          />

          <View style={styles.passwordWrapper}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              secureTextEntry={!showPassword}
              placeholderTextColor={Colors.PLACEHOLDER}
              style={[styles.input, styles.passwordInput, { marginBottom: 0 }]}
              editable={!loading}
            />
            <TouchableOpacity
              style={styles.passwordToggle}
              onPress={() => setShowPassword((current) => !current)}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff size={20} color={Colors.TEXT_SECONDARY} />
              ) : (
                <Eye size={20} color={Colors.TEXT_SECONDARY} />
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.forgotButton} onPress={() => router.push('/pages/ForgetPwd')} disabled={loading}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.loginButton, loading && { opacity: 0.7 }]}
            onPress={onLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.WHITE} />
            ) : (
              <Text style={styles.loginButtonText}>Sign in</Text>
            )}
          </TouchableOpacity>

          <View style={styles.row}>
            <Text style={styles.rowText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/pages/SignUp')} disabled={loading}>
              <Text style={styles.rowLink}>Sign up</Text>
            </TouchableOpacity>
          </View>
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
    marginTop: 40,
    padding: 24,
    paddingTop: 36,
    alignItems: 'center',
  },
  image: {
    width: Dimensions.get('screen').width * 0.85,
    height: 220,
    resizeMode: 'contain',
    marginBottom: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.GRADIENT_PRIMARY[1],
    marginTop: 6,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.TEXT_SECONDARY,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 18,
    lineHeight: 20,
  },
  errorText: {
    color: Colors.ERROR,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '600',
  },
  form: {
    width: '100%',
    marginTop: 6,
  },
  input: {
    height: 50,
    backgroundColor: Colors.SURFACE,
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.BORDER,
    color: Colors.TEXT,
    marginBottom: 12,
  },
  passwordWrapper: {
    position: 'relative',
    width: '100%',
    marginBottom: 12,
  },
  passwordInput: {
    paddingRight: 52,
  },
  passwordToggle: {
    position: 'absolute',
    right: 14,
    top: 13,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: 8,
  },
  forgotText: {
    color: Colors.TEXT_SECONDARY,
    fontSize: 13,
  },
  loginButton: {
    height: 50,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    shadowColor: Colors.SHADOW,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 3,
  },
  loginButtonText: {
    color: Colors.WHITE,
    fontWeight: '700',
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 14,
  },
  rowText: {
    color: Colors.TEXT_SECONDARY,
    fontSize: 14,
  },
  rowLink: {
    color: Colors.PRIMARY,
    fontWeight: '700',
    fontSize: 14,
  },
});