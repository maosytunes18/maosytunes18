import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, Line } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

// 3D Wireframe Pyramid Component
const WireframePyramid = () => {
  return (
    <Svg width={width * 0.85} height={height * 0.35} viewBox="0 0 400 300">
      {/* Pyramid base */}
      <Line x1="50" y1="250" x2="350" y2="250" stroke="#00d4ff" strokeWidth="2" opacity="0.6" />
      <Line x1="350" y1="250" x2="200" y2="80" stroke="#00d4ff" strokeWidth="2" opacity="0.6" />
      <Line x1="200" y1="80" x2="50" y2="250" stroke="#00d4ff" strokeWidth="2" opacity="0.6" />
      
      {/* Grid lines horizontal */}
      <Line x1="80" y1="220" x2="320" y2="220" stroke="#00d4ff" strokeWidth="1" opacity="0.4" />
      <Line x1="110" y1="190" x2="290" y2="190" stroke="#00d4ff" strokeWidth="1" opacity="0.4" />
      <Line x1="140" y1="160" x2="260" y2="160" stroke="#00d4ff" strokeWidth="1" opacity="0.4" />
      <Line x1="170" y1="130" x2="230" y2="130" stroke="#00d4ff" strokeWidth="1" opacity="0.4" />
      
      {/* Vertical lines */}
      <Line x1="200" y1="80" x2="200" y2="250" stroke="#00d4ff" strokeWidth="1" opacity="0.3" />
      <Line x1="150" y1="115" x2="150" y2="235" stroke="#00d4ff" strokeWidth="1" opacity="0.3" />
      <Line x1="250" y1="115" x2="250" y2="235" stroke="#00d4ff" strokeWidth="1" opacity="0.3" />
      
      {/* Connection nodes */}
      <Circle cx="200" cy="80" r="4" fill="#00d4ff" opacity="0.8" />
      <Circle cx="50" cy="250" r="4" fill="#00d4ff" opacity="0.8" />
      <Circle cx="350" cy="250" r="4" fill="#00d4ff" opacity="0.8" />
      <Circle cx="200" cy="250" r="3" fill="#00d4ff" opacity="0.6" />
      <Circle cx="150" cy="235" r="3" fill="#00d4ff" opacity="0.6" />
      <Circle cx="250" cy="235" r="3" fill="#00d4ff" opacity="0.6" />
    </Svg>
  );
};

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
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with Logo */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <MaterialIcons name="school" size={32} color="#fff" />
        </View>
        <View style={styles.logoTextContainer}>
          <Text style={styles.logoText}>
            GCTU<Text style={styles.logoTextBlue}>.CONNECT</Text>
          </Text>
        </View>
      </View>

      {/* Main Content Area */}
      <View style={styles.mainContent}>
        {/* Graphic Container with Icons */}
        <View style={styles.graphicContainer}>
          {/* Left Icon - Checkmark */}
          <View style={styles.leftIcon}>
            <View style={styles.iconCircle}>
              <Ionicons name="checkmark" size={28} color="#4ade80" />
            </View>
          </View>

          {/* Center - 3D Pyramid */}
          <View style={styles.pyramidContainer}>
            <WireframePyramid />
          </View>

          {/* Right Icon - Graduation Cap */}
          <View style={styles.rightIcon}>
            <MaterialIcons name="school" size={32} color="#3b82f6" />
          </View>
        </View>

        {/* Title and Description */}
        <View style={styles.textContent}>
          <Text style={styles.mainTitle}>
            Your Campus,{'\n'}
            <Text style={styles.mainTitleBlue}>Intelligent</Text>
          </Text>
          
          <Text style={styles.description}>
            Experience the future of social networking with{'\n'}
            AI-driven connections and personalized{'\n'}
            academic support.
          </Text>

          {/* Progress Dots */}
          <View style={styles.progressDots}>
            <View style={[styles.dot, styles.dotActive]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
        </View>
      </View>

      {/* Bottom Buttons */}
      <View style={styles.bottomSection}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.push('/auth/register')}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>Join the Network</Text>
          <MaterialIcons name="arrow-forward" size={20} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push('/auth/login')}
          activeOpacity={0.8}
        >
          <Text style={styles.secondaryButtonText}>Already a member? Log In</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <MaterialIcons name="verified-user" size={14} color="#6b7280" />
          <Text style={styles.footerText}>Powered by GCTU IT Services</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a1628',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0a1628',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingBottom: 20,
    gap: 12,
  },
  logoContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  logoTextContainer: {
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 2,
  },
  logoTextBlue: {
    color: '#3b82f6',
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  graphicContainer: {
    width: width,
    height: height * 0.4,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 40,
  },
  leftIcon: {
    position: 'absolute',
    left: 30,
    top: '50%',
    marginTop: -30,
    zIndex: 10,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderWidth: 2,
    borderColor: 'rgba(74, 222, 128, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pyramidContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightIcon: {
    position: 'absolute',
    right: 30,
    top: '25%',
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    zIndex: 10,
  },
  textContent: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  mainTitle: {
    fontSize: 32,
    fontWeight: '300',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 1,
  },
  mainTitleBlue: {
    color: '#3b82f6',
    fontWeight: 'bold',
  },
  description: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  progressDots: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  dot: {
    width: 32,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  dotActive: {
    backgroundColor: '#3b82f6',
  },
  bottomSection: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  primaryButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 18,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  secondaryButton: {
    paddingVertical: 18,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  secondaryButtonText: {
    color: '#fff',
    fontSize: 15,
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 24,
  },
  footerText: {
    color: '#6b7280',
    fontSize: 12,
  },
});