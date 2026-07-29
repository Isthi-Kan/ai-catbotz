import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Image,
    Dimensions,
    ActivityIndicator,
} from 'react-native';

import React, { useState } from 'react';
import Colors from '../../share/Colors';
import { useRouter } from 'expo-router';
import { sendOtpApi } from '../../share/GlobalApi';
import { Eye, EyeOff } from 'lucide-react-native';

export default function SignUp() {
    const router = useRouter();

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const onSubmit = async () => {
        if (!firstName.trim() || !lastName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
            setErrorMessage('All fields are required');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            setErrorMessage('Please enter a valid email address');
            return;
        }

        if (password.length < 6) {
            setErrorMessage('Password must be at least 6 characters long');
            return;
        }

        if (password !== confirmPassword) {
            setErrorMessage('Passwords do not match');
            return;
        }

        setLoading(true);
        setErrorMessage('');

        try {
            console.log('Sending OTP request for:', email.trim());
            const res = await sendOtpApi({
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim(),
                password,
            });

            if (!res || !res.success) {
                throw new Error(res?.message || 'Failed to send verification email. Please check your email address.');
            }

            console.log('OTP sent successfully, navigating to OTP verification page...');
            router.push({
                pathname: '/pages/Otp',
                params: {
                    email: email.trim(),
                    firstName: firstName.trim(),
                    lastName: lastName.trim(),
                },
            });
        } catch (error: any) {
            console.error('Registration OTP error:', error);
            setErrorMessage(error.message || 'An error occurred during verification setup. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

                <Image source={require('../../assets/images/login3.png')}
                    style={{
                        width: Dimensions.get('screen').width * 0.87,
                        height: 310,
                        resizeMode: 'contain',
                    }} />

                <Text style={styles.title}>Create an account</Text>

                {errorMessage ? (
                    <Text style={styles.errorText}>{errorMessage}</Text>
                ) : null}

                <View style={styles.row}>
                    <TextInput
                        value={firstName}
                        onChangeText={setFirstName}
                        placeholder='First name'
                        placeholderTextColor={Colors.PLACEHOLDER}
                        style={[styles.input, styles.half]}
                        editable={!loading}
                    />
                    <TextInput
                        value={lastName}
                        onChangeText={setLastName}
                        placeholder="Last name"
                        placeholderTextColor={Colors.PLACEHOLDER}
                        style={[styles.input, styles.half, { marginLeft: 12 }]}
                        editable={!loading}
                    />
                </View>

                <TextInput
                    value={email}
                    onChangeText={setEmail}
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

                <View style={styles.passwordWrapper}>
                    <TextInput
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        placeholder="Confirm Password"
                        secureTextEntry={!showConfirmPassword}
                        placeholderTextColor={Colors.PLACEHOLDER}
                        style={[styles.input, styles.passwordInput, { marginBottom: 0 }]}
                        editable={!loading}
                    />
                    <TouchableOpacity
                        style={styles.passwordToggle}
                        onPress={() => setShowConfirmPassword((current) => !current)}
                        disabled={loading}
                        accessibilityRole="button"
                        accessibilityLabel={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                        {showConfirmPassword ? (
                            <EyeOff size={20} color={Colors.TEXT_SECONDARY} />
                        ) : (
                            <Eye size={20} color={Colors.TEXT_SECONDARY} />
                        )}
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={[styles.button, loading && { opacity: 0.7 }]}
                    onPress={onSubmit}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color={Colors.WHITE} />
                    ) : (
                        <Text style={styles.buttonText}>Sign up</Text>
                    )}
                </TouchableOpacity>

                <View style={styles.footerRow}>
                    <Text style={styles.footerText}>Already have an account? </Text>
                    <TouchableOpacity onPress={() => router.push('/pages/Login')} disabled={loading}>
                        <Text style={styles.footerLink}>Login</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.smallText}>
                    By continuing you agree to our Terms & Privacy Policy.
                </Text>

            </ScrollView>

        </KeyboardAvoidingView>
    )
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.BACKGROUND,
        padding: 20,
    },
    content: {
        padding: 24,
        paddingTop: 48,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: Colors.TITLE,
        marginBottom: 20,
    },
    errorText: {
        color: Colors.ERROR,
        fontSize: 14,
        marginBottom: 12,
        fontWeight: '600',
    },
    row: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    half: {
        flex: 1,
    },
    input: {
        height: 48,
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
        top: 12,
        width: 24,
        height: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    button: {
        height: 50,
        backgroundColor: Colors.PRIMARY,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
        shadowColor: Colors.SHADOW,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 14,
        elevation: 3,
    },
    buttonText: {
        color: Colors.WHITE,
        fontWeight: '700',
        fontSize: 16,
    },
    smallText: {
        textAlign: 'center',
        color: Colors.TEXT_SECONDARY,
        marginTop: 14,
        fontSize: 12,
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 10,
    },
    footerText: {
        color: Colors.TEXT_SECONDARY,
        fontSize: 14,
    },
    footerLink: {
        color: Colors.PRIMARY,
        fontWeight: '700',
        fontSize: 14,
    },

});