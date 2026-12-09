import { useState } from 'react';
import { StyleSheet } from 'react-native';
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
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAuth = async () => {
    if (!validate()) return;
    setLoading(true);
    console.log(`[cafe-login] handleAuth called â€” action: ${isLogin ? 'login' : 'register'}, email: ${email}`);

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
});
