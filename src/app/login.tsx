import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { loginCustomer, registerCustomer } from '@/services/cafePassApi';
import { AuthButton } from '@/components/ui/AuthButton';
import { AuthLayout } from '@/components/ui/AuthLayout';
import { AnimatedView as MotiView } from '@/components/ui/AnimatedView';
import {
  Input,
  isValidInternationalPhone,
  PasswordInput,
  PhoneInput,
} from '@/components/ui/Input';
import { DatePickerField } from '@/components/ui/DatePickerField';
import { useAuth } from '@/context/AuthContext';
import { Colors } from '@/constants/Colors';

export default function Login() {
  const router = useRouter();
  const { setSession } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const newErrors: Record<string, string> = {};
    setServerError('');
    
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(email)) newErrors.email = 'Valid email required';
    
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Min 6 characters';
    
    if (!isLogin) {
      if (!fullName.trim()) newErrors.fullName = 'Full Name is required';
      if (!phone.trim()) newErrors.phone = 'Phone is required';
      else if (!isValidInternationalPhone(phone)) newErrors.phone = 'Enter a valid phone number for the selected country';
      if (!dob.trim()) newErrors.dob = 'Date of Birth is required';
      if (!acceptedPrivacy) newErrors.privacy = 'Please accept the Privacy Policy & Terms to continue';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAuth = async () => {
    if (!validate()) return;
    setLoading(true);

    try {
      const nextSession = isLogin
        ? await loginCustomer(email, password)
        : await registerCustomer({ email, password, fullName, phone, dob });

      if (nextSession) {
        setSession(nextSession);
        router.replace('/');
      }
    } catch (error: any) {
      console.error('[cafe-login] âŒ Error:', error.message);
      setServerError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setIsLogin(!isLogin);
    setErrors({});
    setServerError('');
  };

  return (
    <AuthLayout
      title="CafePass"
      subtitle="Your digital coffee companion"
      serverError={serverError}
      footerPrompt={isLogin ? "Don't have an account? " : 'Already registered? '}
      footerActionLabel={isLogin ? 'Sign Up' : 'Log In'}
      onFooterPress={resetForm}
    >
      {!isLogin && (
            <MotiView
              from={{ opacity: 0, translateY: -10 }}
              animate={{ opacity: 1, translateY: 0 }}
              style={styles.fieldGroup}
            >
              <Input
                id="login-fullname"
                label="Full Name"
                placeholder="John Doe"
                value={fullName}
                onChangeText={setFullName}
                error={errors.fullName}
              />
              
              <PhoneInput
                id="login-phone"
                label="Phone Number"
                value={phone}
                onChangeText={setPhone}
                error={errors.phone}
              />

              <DatePickerField
                label="Date of Birth"
                value={dob}
                onChange={setDob}
                placeholder="Select your date of birth"
                error={errors.dob}
                disableFuture
              />
            </MotiView>
          )}

          <Input
            id="login-email"
            label="Email"
            placeholder="coffee@lover.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
          />

          <PasswordInput
            id="login-password"
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
          />

          {!isLogin && (
            <View style={styles.consentWrap}>
              <TouchableOpacity
                onPress={() => {
                  setAcceptedPrivacy((v) => !v);
                  if (errors.privacy) {
                    setErrors((prev) => ({ ...prev, privacy: '' }));
                  }
                }}
                activeOpacity={0.8}
                style={styles.consentRow}
              >
                <View style={[styles.checkbox, acceptedPrivacy && styles.checkboxChecked]}>
                  {acceptedPrivacy && <Text style={styles.checkboxTick}>✓</Text>}
                </View>
                <Text style={styles.consentText}>
                  I have read and agree to the{' '}
                  <Text
                    style={styles.consentLink}
                    onPress={() => router.push('/privacy' as any)}
                  >
                    Privacy Policy & Terms
                  </Text>
                </Text>
              </TouchableOpacity>
              {errors.privacy ? <Text style={styles.consentError}>{errors.privacy}</Text> : null}
            </View>
          )}

          <AuthButton
            title={isLogin ? 'Sign In' : 'Create Account'}
            loading={loading}
            loadingText="Processing..."
            onPress={handleAuth}
          />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  fieldGroup: {
    marginBottom: 0,
  },
  consentWrap: {
    marginBottom: 14,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.dark.border,
    backgroundColor: Colors.dark.shadowMedium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.dark.primary,
    borderColor: Colors.dark.primary,
  },
  checkboxTick: {
    color: Colors.dark.dark,
    fontSize: 12,
    fontWeight: 'bold',
  },
  consentText: {
    flex: 1,
    color: Colors.dark.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  consentLink: {
    color: Colors.dark.primary,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  consentError: {
    color: Colors.dark.error,
    fontSize: 12,
    marginTop: 5,
    marginLeft: 4,
  },
});
