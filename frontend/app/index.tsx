import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Image } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, Line, Ellipse, G } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

// Neural Network Visualization Component
const NeuralNetwork = () => {
  return (
    <Svg width={width * 0.9} height={height * 0.25} viewBox="0 0 400 200">
      {/* Central glow */}
      <Circle cx="200" cy="100" r="30" fill="#00d4ff" opacity="0.6" />
      <Circle cx="200" cy="100" r="20" fill="#00f4ff" opacity="0.8" />
      <Circle cx="200" cy="100" r="10" fill="#fff" opacity="1" />
      
      {/* Organic neural connections - creating a flower/neural pattern */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, index) => {
        const rad = (angle * Math.PI) / 180;
        const x1 = 200 + Math.cos(rad) * 40;
        const y1 = 100 + Math.sin(rad) * 40;
        const x2 = 200 + Math.cos(rad) * 120;
        const y2 = 100 + Math.sin(rad) * 80;
        
        return (
          <G key={index}>
            <Path
              d={`M ${x1} ${y1} Q ${200 + Math.cos(rad) * 80} ${100 + Math.sin(rad) * 60} ${x2} ${y2}`}
              stroke="#00d4ff"
              strokeWidth="2"
              fill="none"
              opacity="0.5"
            />
            <Circle cx={x2} cy={y2} r="3" fill="#00d4ff" opacity="0.7" />
          </G>
        );
      })}
      
      {/* Secondary layer */}
      {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((angle, index) => {
        const rad = (angle * Math.PI) / 180;
        const x1 = 200 + Math.cos(rad) * 40;
        const y1 = 100 + Math.sin(rad) * 40;
        const x2 = 200 + Math.cos(rad) * 100;
        const y2 = 100 + Math.sin(rad) * 70;
        
        return (
          <G key={`secondary-${index}`}>
            <Path
              d={`M ${x1} ${y1} Q ${200 + Math.cos(rad) * 70} ${100 + Math.sin(rad) * 55} ${x2} ${y2}`}
              stroke="#00d4ff"
              strokeWidth="1.5"
              fill="none"
              opacity="0.3"
            />
            <Circle cx={x2} cy={y2} r="2" fill="#00d4ff" opacity="0.5" />
          </G>
        );
      })}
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
      {/* Header with Logo and AI Status */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <View style={styles.logoContainer}>
            <MaterialIcons name="school" size={28} color="#fff" />
          </View>
          <Text style={styles.logoText}>
            GCTU <Text style={styles.logoTextBlue}>Connect</Text>
          </Text>
        </View>
        
        <View style={styles.aiStatus}>
          <View style={styles.aiDot} />
          <Text style={styles.aiText}>AI Online</Text>
        </View>
      </View>

      {/* Main Content Area */}
      <View style={styles.mainContent}>
        {/* Neural Network Visualization Container */}
        <View style={styles.visualContainer}>
          <View style={styles.deviceFrame}>
            <NeuralNetwork />
          </View>
        </View>

        {/* Title and Description */}
        <View style={styles.textContent}>
          <Text style={styles.mainTitle}>
            Your Campus.{'\n'}
            <Text style={styles.mainTitleBlue}>Your AI.{'\n'}</Text>
            Your Community.
          </Text>
          
          <Text style={styles.description}>
            Manage assignments, ace your exams, and{'\n'}
            meet your future co-founders all in one{'\n'}
            place.
          </Text>
        </View>

        {/* Feature Cards */}
        <View style={styles.featureCards}>
          <View style={styles.featureCard}>
            <View style={styles.featureImagePlaceholder}>
              <MaterialIcons name="people" size={40} color="#3b82f6" />
            </View>
            <Text style={styles.featureTitle}>Connect with{'\n'}Peers</Text>
          </View>

          <View style={styles.featureCard}>
            <View style={styles.featureImagePlaceholder}>
              <MaterialIcons name="bar-chart" size={40} color="#3b82f6" />
            </View>
            <Text style={styles.featureTitle}>Ace Your{'\n'}Exams</Text>
          </View>

          <View style={styles.featureCard}>
            <View style={styles.featureImagePlaceholder}>
              <MaterialIcons name="psychology" size={40} color="#00d4ff" />
            </View>
            <Text style={styles.featureTitle}>Powered by AI</Text>
          </View>
        </View>

        {/* Progress Dots */}
        <View style={styles.progressDots}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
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
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  logoTextBlue: {
    color: '#3b82f6',
  },
  aiStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.3)',
  },
  aiDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4ade80',
  },
  aiText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  mainContent: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
  },
  visualContainer: {
    width: width,
    height: height * 0.3,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  deviceFrame: {
    width: width * 0.9,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: 'rgba(0, 212, 255, 0.2)',
  },
  textContent: {
    alignItems: 'center',
    paddingHorizontal: 32,
    marginBottom: 16,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  mainTitleBlue: {
    color: '#3b82f6',
  },
  description: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 20,
  },
  featureCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 16,
  },
  featureCard: {
    flex: 1,
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  featureImagePlaceholder: {
    width: 60,
    height: 50,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureTitle: {
    color: '#fff',
    fontSize: 11,
    textAlign: 'center',
    fontWeight: '500',
  },
  progressDots: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  dot: {
    width: 28,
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