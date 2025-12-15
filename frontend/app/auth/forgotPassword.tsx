import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { authAPI } from '../../utils/api';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const validateEmail = (email: string) => {
    const validDomains = ['@live.gctu.edu.gh', '@gctu.edu.gh'];
    return validDomains.some(domain => email.toLowerCase().endsWith(domain));
  };

  const handleSendCode = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert(
        'Invalid Email',
        'Please use your GCTU email address (@live.gctu.edu.gh or @gctu.edu.gh)'
      );
      return;
    }

    setLoading(true);
    try {
      await authAPI.forgotPassword(email.toLowerCase().trim());
      router.push({
        pathname: '/auth/resetPassword',
        params: { email: email.toLowerCase().trim() },
      });
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to send reset code. Please try again.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.gradient}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <MaterialIcons name="lock-reset" size={48} color="#f97316" />
            </View>
            <Text style={styles.title}>Forgot Password?</Text>
            <Text style={styles.subtitle}>
              No worries! Enter your GCTU email and we'll send you a reset code.
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputContainer}>
                <MaterialIcons name="email" size={20} color="#f97316" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your GCTU email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor="#64748b"
                />
              </View>
              <Text style={styles.inputHint}>
                Use @live.gctu.edu.gh or @gctu.edu.gh
              </Text>
            </View>

            <TouchableOpacity
              style={styles.sendButton}
              onPress={handleSendCode}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.sendButtonText}>Send Reset Code</Text>
                  <MaterialIcons name="send" size={20} color="#fff" />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.hintContainer}>
              <MaterialIcons name="lightbulb-outline" size={20} color="#f97316" />
              <View style={styles.hintContent}>
                <Text style={styles.hintTitle}>What happens next?</Text>
                <Text style={styles.hintText}>
                  1. We'll send a 6-digit code to your email{"\n"}
                  2. Enter the code on the next screen{"\n"}
                  3. Create your new password
                </Text>
              </View>
            </View>

            <View style={styles.backToLogin}>
              <Text style={styles.backToLoginText}>Remember your password? </Text>
              <TouchableOpacity onPress={() => router.push('/auth/login')}>
                <Text style={styles.backToLoginLink}>Log In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    backgroundColor: '#0a1628',
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  backButton: {
    marginBottom: 24,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(249, 115, 22, 0.15)',
    borderWidth: 2,
    borderColor: 'rgba(249, 115, 22, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  form: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(249, 115, 22, 0.3)',
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#fff',
  },
  inputHint: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 8,
    marginLeft: 4,
  },
  sendButton: {
    backgroundColor: '#f97316',
    borderRadius: 12,
    height: 56,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 32,
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  hintContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(249, 115, 22, 0.2)',
  },
  hintContent: {
    flex: 1,
  },
  hintTitle: {
    color: '#f97316',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  hintText: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 22,
  },
  backToLogin: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  backToLoginText: {
    color: '#94a3b8',
    fontSize: 15,
  },
  backToLoginLink: {
    color: '#3b82f6',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
