import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { aiAPI, usersAPI } from '../../utils/api';

const { width } = Dimensions.get('window');

export default function AIHubScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [connections, setConnections] = useState([]);
  const [askQuery, setAskQuery] = useState('');

  const trendingTopics = [
    { tag: '#SRC_Elections', count: '1.2k' },
    { tag: '#ExamsWeek', count: '856' },
    { tag: '#TechExpo', count: '543' },
    { tag: '#LibraryHours', count: '320' },
  ];

  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = async () => {
    try {
      setLoading(true);
      const data = await aiAPI.getConnections(user.id);
      setConnections(data.slice(0, 2)); // Get first 2 connections
    } catch (error) {
      console.error('Error loading connections:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <View style={styles.headerLeft}>
          <View style={styles.headerAvatarContainer}>
            {user?.avatar_base64 ? (
              <Image source={{ uri: user.avatar_base64 }} style={styles.headerAvatar} />
            ) : (
              <View style={[styles.headerAvatar, { backgroundColor: colors.primary }]}>
                <MaterialIcons name="person" size={20} color="#fff" />
              </View>
            )}
            <View style={styles.onlineIndicator} />
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Discovery Hub</Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>GCTU Campus</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <MaterialIcons name="notifications-none" size={24} color={colors.text} />
          <View style={styles.notificationDot} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* AI Greeting Section */}
        <View style={styles.greetingSection}>
          <Text style={[styles.greetingHello, { color: colors.text }]}>Hello, Student.</Text>
          <Text style={styles.greetingPrompt}>
            <Text style={styles.greetingPromptBlue}>How can I help you{'\n'}</Text>
            <Text style={[styles.greetingPromptWhite, { color: colors.text }]}>navigate GCTU today?</Text>
          </Text>
        </View>

        {/* GCTU AI Search Bar */}
        <View style={[styles.aiSearchContainer, { backgroundColor: colors.card }]}>
          <View style={styles.aiSearchBar}>
            <View style={styles.aiLogo}>
              <Svg width={32} height={32} viewBox="0 0 40 40">
                <Path d="M20 10 L30 20 L20 30 L10 20 Z" fill="#007AFF" />
                <Path d="M15 18 Q20 12 25 18" stroke="#4ade80" strokeWidth="2" fill="none" />
              </Svg>
            </View>
            <TextInput
              style={[styles.aiSearchInput, { color: colors.text }]}
              placeholder="Ask GCTU AI anyth..."
              placeholderTextColor={colors.textSecondary}
              value={askQuery}
              onChangeText={setAskQuery}
            />
            <TouchableOpacity style={styles.micButton}>
              <MaterialIcons name="mic" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <View style={styles.aiSearchFooter}>
            <View style={styles.secureLabel}>
              <MaterialIcons name="lock" size={12} color={colors.textSecondary} />
              <Text style={[styles.secureLabelText, { color: colors.textSecondary }]}>
                Private & Secure
              </Text>
            </View>
            <Text style={[styles.poweredByText, { color: '#60a5fa' }]}>
              Powered by GCTU Brain
            </Text>
          </View>
        </View>

        {/* Quick Action Buttons */}
        <View style={styles.quickActionsRow}>
          <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: colors.card }]}>
            <MaterialIcons name="school" size={24} color="#007AFF" />
            <Text style={[styles.quickActionText, { color: colors.text }]}>Find Class</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: colors.card }]}>
            <MaterialIcons name="event" size={24} color="#007AFF" />
            <Text style={[styles.quickActionText, { color: colors.text }]}>Exam Schedule</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: colors.card }]}>
            <MaterialIcons name="directions-bus" size={24} color="#007AFF" />
            <Text style={[styles.quickActionText, { color: colors.text }]}>Bus</Text>
          </TouchableOpacity>
        </View>

        {/* AI Connections */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>AI Connections</Text>
            <TouchableOpacity>
              <Text style={[styles.viewAllText, { color: '#007AFF' }]}>View All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.connectionsScroll}>
            {connections.length > 0 ? (
              connections.map((connection, index) => (
                <View key={index} style={[styles.connectionCard, { backgroundColor: colors.card }]}>
                  <View style={[styles.connectionAvatar, { backgroundColor: colors.primary }]}>
                    <MaterialIcons name="person" size={32} color="#fff" />
                  </View>
                  <Text style={[styles.connectionName, { color: colors.text }]}>{connection.name}</Text>
                  <Text style={[styles.connectionDetails, { color: colors.textSecondary }]}>
                    Comp. Sci • Year 3
                  </Text>
                  <View style={styles.connectionScore}>
                    <MaterialIcons name="auto-awesome" size={12} color="#007AFF" />
                    <Text style={[styles.connectionScoreText, { color: '#007AFF' }]}>
                      {95 + index}%
                    </Text>
                  </View>
                  <TouchableOpacity style={styles.connectButton}>
                    <MaterialIcons name="add" size={16} color="#fff" />
                    <Text style={styles.connectButtonText}>Connect</Text>
                  </TouchableOpacity>
                </View>
              ))
            ) : (
              <>
                <View style={[styles.connectionCard, { backgroundColor: colors.card }]}>
                  <View style={[styles.connectionAvatar, { backgroundColor: colors.primary }]}>
                    <MaterialIcons name="person" size={32} color="#fff" />
                  </View>
                  <Text style={[styles.connectionName, { color: colors.text }]}>Sarah K.</Text>
                  <Text style={[styles.connectionDetails, { color: colors.textSecondary }]}>
                    Comp. Sci • Year 3
                  </Text>
                  <View style={styles.connectionScore}>
                    <MaterialIcons name="auto-awesome" size={12} color="#007AFF" />
                    <Text style={[styles.connectionScoreText, { color: '#007AFF' }]}>98%</Text>
                  </View>
                  <TouchableOpacity style={styles.connectButton}>
                    <MaterialIcons name="add" size={16} color="#fff" />
                    <Text style={styles.connectButtonText}>Connect</Text>
                  </TouchableOpacity>
                </View>
                <View style={[styles.connectionCard, { backgroundColor: colors.card }]}>
                  <View style={[styles.connectionAvatar, { backgroundColor: colors.primary }]}>
                    <MaterialIcons name="person" size={32} color="#fff" />
                  </View>
                  <Text style={[styles.connectionName, { color: colors.text }]}>David O.</Text>
                  <Text style={[styles.connectionDetails, { color: colors.textSecondary }]}>
                    Engineering • Year 2
                  </Text>
                  <View style={styles.connectionScore}>
                    <MaterialIcons name="auto-awesome" size={12} color="#007AFF" />
                    <Text style={[styles.connectionScoreText, { color: '#007AFF' }]}>94%</Text>
                  </View>
                  <TouchableOpacity style={styles.connectButton}>
                    <MaterialIcons name="add" size={16} color="#fff" />
                    <Text style={styles.connectButtonText}>Connect</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </ScrollView>
        </View>

        {/* Your Weekly Insights */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Weekly Insights</Text>
          <View style={styles.insightsGrid}>
            <View style={[styles.insightCard, { backgroundColor: colors.card }]}>
              <MaterialIcons name="timer" size={32} color="#007AFF" />
              <Text style={[styles.insightLabel, { color: colors.textSecondary }]}>Study Focus</Text>
              <Text style={[styles.insightValue, { color: '#60a5fa' }]}>Programming</Text>
              <View style={styles.trendIndicator}>
                <MaterialIcons name="trending-up" size={14} color="#4ade80" />
                <Text style={styles.trendText}>+12% vs last week</Text>
              </View>
            </View>
            <View style={[styles.insightCard, { backgroundColor: colors.card }]}>
              <MaterialIcons name="event-available" size={32} color="#007AFF" />
              <Text style={[styles.insightLabel, { color: colors.textSecondary }]}>Upcoming</Text>
              <Text style={[styles.insightValue, { color: colors.text }]}>3 Events</Text>
              <Text style={[styles.nextEventText, { color: colors.text }]}>
                Next: Tech Talk @ 2PM
              </Text>
            </View>
          </View>
        </View>

        {/* Campus Pulse */}
        <View style={styles.section}>
          <View style={styles.campusPulseHeader}>
            <MaterialIcons name="hub" size={20} color="#007AFF" />
            <Text style={[styles.sectionTitle, { color: colors.text, marginLeft: 8 }]}>
              Campus Pulse
            </Text>
          </View>
          <Text style={[styles.campusPulseSubtitle, { color: colors.textSecondary }]}>
            Trending topics analyzed by GCTU AI
          </Text>
          <View style={styles.trendingTags}>
            {trendingTopics.map((topic, index) => (
              <View key={index} style={[styles.trendingTag, { backgroundColor: colors.card }]}>
                <Text style={[styles.trendingTagText, { color: colors.text }]}>
                  {topic.tag}
                </Text>
                <Text style={[styles.trendingTagCount, { color: '#60a5fa' }]}>
                  {topic.count}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Recommended For You */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recommended For You</Text>
          <View style={styles.categoryLabel}>
            <MaterialIcons name="discord" size={16} color="#007AFF" />
            <Text style={[styles.categoryLabelText, { color: colors.text }]}>
              Because you like <Text style={styles.boldText}>Hackathons</Text>
            </Text>
          </View>
          <View style={[styles.eventCard, { backgroundColor: colors.card }]}>
            <View style={styles.eventImageContainer}>
              <View style={styles.eventImagePlaceholder}>
                <MaterialIcons name="code" size={48} color="#007AFF" />
              </View>
            </View>
            <Text style={[styles.eventTitle, { color: colors.text }]}>
              GCTU Annual CodeFest 2024
            </Text>
            <Text style={[styles.eventDescription, { color: colors.text }]}>
              Registration is now open for the biggest coding event on campus. Join over 500...
            </Text>
            <View style={styles.eventFooter}>
              <View style={styles.eventDetails}>
                <MaterialIcons name="event" size={16} color="#007AFF" />
                <Text style={[styles.eventDetailsText, { color: colors.text }]}>
                  Oct 15 • Great Hall
                </Text>
              </View>
              <TouchableOpacity>
                <Text style={[styles.registerLink, { color: '#007AFF' }]}>Register Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Trending in Engineering */}
        <View style={styles.section}>
          <View style={styles.trendingHeader}>
            <MaterialIcons name="smart-toy" size={20} color="#007AFF" />
            <Text style={[styles.sectionTitle, { color: colors.text, marginLeft: 8 }]}>
              Trending in Engineering
            </Text>
          </View>
          <View style={[styles.trendingCard, { backgroundColor: colors.card }]}>
            <View style={styles.trendingContent}>
              <Text style={[styles.trendingTitle, { color: colors.text }]}>
                New Robotics Lab Equipment Arrived
              </Text>
              <Text style={[styles.trendingDescription, { color: colors.text }]}>
                The department has just received state-of-the-art robotic arms for the...
              </Text>
              <View style={styles.trendingActions}>
                <View style={styles.trendingActionItem}>
                  <MaterialIcons name="thumb-up" size={18} color={colors.textSecondary} />
                  <Text style={[styles.trendingActionText, { color: colors.textSecondary }]}>
                    42
                  </Text>
                </View>
                <View style={styles.trendingActionItem}>
                  <Ionicons name="chatbubble-outline" size={16} color={colors.textSecondary} />
                  <Text style={[styles.trendingActionText, { color: colors.textSecondary }]}>
                    8
                  </Text>
                </View>
                <TouchableOpacity style={styles.trendingActionItem}>
                  <Ionicons name="share-social-outline" size={18} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.trendingImageContainer}>
              <View style={styles.trendingImagePlaceholder}>
                <MaterialIcons name="precision-manufacturing" size={40} color="#007AFF" />
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerAvatarContainer: {
    position: 'relative',
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  onlineIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4ade80',
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
    borderColor: '#0a1628',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  notificationButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
    position: 'absolute',
    top: 8,
    right: 8,
  },
  greetingSection: {
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  greetingHello: {
    fontSize: 22,
    fontWeight: '400',
    marginBottom: 8,
  },
  greetingPrompt: {
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 36,
  },
  greetingPromptBlue: {
    color: '#60a5fa',
  },
  greetingPromptWhite: {
    color: '#fff',
  },
  aiSearchContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 16,
    padding: 16,
  },
  aiSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 12,
  },
  aiLogo: {
    width: 32,
    height: 32,
    marginRight: 12,
  },
  aiSearchInput: {
    flex: 1,
    fontSize: 15,
  },
  micButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiSearchFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  secureLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  secureLabelText: {
    fontSize: 11,
  },
  poweredByText: {
    fontSize: 11,
  },
  quickActionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  quickActionButton: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  connectionsScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  connectionCard: {
    width: width * 0.42,
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
  },
  connectionAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  connectionName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  connectionDetails: {
    fontSize: 12,
    marginBottom: 8,
  },
  connectionScore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  connectionScoreText: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  connectButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  connectButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  insightsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  insightCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
  },
  insightLabel: {
    fontSize: 12,
    marginTop: 8,
    marginBottom: 4,
  },
  insightValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  trendIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    color: '#4ade80',
    fontWeight: '600',
  },
  nextEventText: {
    fontSize: 13,
  },
  campusPulseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  campusPulseSubtitle: {
    fontSize: 13,
    marginBottom: 16,
  },
  trendingTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  trendingTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  trendingTagText: {
    fontSize: 14,
    fontWeight: '600',
  },
  trendingTagCount: {
    fontSize: 13,
  },
  categoryLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  categoryLabelText: {
    fontSize: 14,
  },
  boldText: {
    fontWeight: 'bold',
  },
  eventCard: {
    borderRadius: 16,
    padding: 16,
  },
  eventImageContainer: {
    marginBottom: 12,
  },
  eventImagePlaceholder: {
    width: '100%',
    height: 160,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  eventDescription: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  eventDetailsText: {
    fontSize: 13,
  },
  registerLink: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  trendingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  trendingCard: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
  },
  trendingContent: {
    flex: 1,
    marginRight: 12,
  },
  trendingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  trendingDescription: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  trendingActions: {
    flexDirection: 'row',
    gap: 16,
  },
  trendingActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trendingActionText: {
    fontSize: 13,
  },
  trendingImageContainer: {
    width: 80,
  },
  trendingImagePlaceholder: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
