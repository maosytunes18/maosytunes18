import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (userId) {
        // User is logged in, navigate to main app
        router.replace('/main');
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2', '#f093fb']}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <MaterialIcons name="school" size={80} color="#fff" />
          <MaterialIcons name="check-circle" size={40} color="#4ade80" style={styles.checkIcon} />
        </View>
        
        <Text style={styles.title}>GCTU.CONNECT</Text>
        
        <View style={styles.subtitleContainer}>
          <MaterialIcons name="smartphone" size={24} color="#fff" />
          <Text style={styles.subtitle}>Your Campus,</Text>
        </View>
        <Text style={styles.subtitleBold}>Intelligent</Text>
        
        <Text style={styles.description}>
          Experience the future of social networking with AI-driven connections and personalized academic support.
        </Text>
        
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.push('/auth/register')}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>Join the Network</Text>
          <MaterialIcons name="arrow-forward" size={20} color="#667eea" />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push('/auth/login')}
          activeOpacity={0.8}
        >
          <Text style={styles.secondaryButtonText}>Already a member? Log In</Text>
        </TouchableOpacity>
        
        <View style={styles.footer}>
          <MaterialIcons name="verified-user" size={16} color="rgba(255,255,255,0.7)" />
          <Text style={styles.footerText}>Powered by GCTU IT Services</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 24,
  },
  checkIcon: {
    position: 'absolute',
    bottom: -5,
    right: -5,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 24,
    letterSpacing: 1,
  },
  subtitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subtitle: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '300',
  },
  subtitleBold: {
    fontSize: 32,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 24,
  },
  description: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 48,
  },
  primaryButton: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    width: width - 64,
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#667eea',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    paddingVertical: 12,
  },
  secondaryButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  footerText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
  },
});