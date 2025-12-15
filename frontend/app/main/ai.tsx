import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');

export default function AIHubScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('insights');
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);

  const insightsData = [
    {
      id: '1',
      type: 'performance',
      title: 'Academic Performance',
      subtitle: 'Your GPA trend analysis',
      value: '3.7',
      change: '+0.2',
      changeType: 'positive',
      icon: 'trending-up',
      gradient: ['#1e40af', '#3b82f6'],
    },
    {
      id: '2',
      type: 'engagement',
      title: 'Campus Engagement',
      subtitle: 'Activity this week',
      value: '85%',
      change: '+12%',
      changeType: 'positive',
      icon: 'people',
      gradient: ['#7c3aed', '#a855f7'],
    },
  ];

  const aiSuggestions = [
    {
      id: '1',
      title: 'Study Group Match',
      description: '3 students in your AI course are looking for study partners',
      icon: 'group',
      iconBg: '#3b82f6',
      action: 'Connect',
    },
    {
      id: '2',
      title: 'Assignment Reminder',
      description: 'Database Quiz due in 2 days - Based on your pace, start today',
      icon: 'assignment',
      iconBg: '#f97316',
      action: 'View',
    },
    {
      id: '3',
      title: 'Resource Recommendation',
      description: 'New ML tutorial matches your learning interests',
      icon: 'school',
      iconBg: '#22c55e',
      action: 'Learn',
    },
  ];

  const quickPrompts = [
    'Explain Machine Learning concepts',
    'Help with my assignment',
    'Study tips for exams',
    'Career guidance in CS',
  ];

  const handleAskQuestion = async () => {
    if (!question.trim()) return;
    setIsAsking(true);
    // Simulate API call
    setTimeout(() => {
      setIsAsking(false);
      setQuestion('');
    }, 2000);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.headerAvatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </Text>
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>AI Hub</Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Your personal assistant</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}>
            <MaterialIcons name="notifications-none" size={22} color={colors.text} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'insights' && { backgroundColor: colors.primary },
          ]}
          onPress={() => setActiveTab('insights')}
        >
          <MaterialIcons
            name="insights"
            size={18}
            color={activeTab === 'insights' ? '#fff' : colors.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'insights' ? '#fff' : colors.textSecondary },
            ]}
          >
            Insights
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'ask' && { backgroundColor: colors.primary },
          ]}
          onPress={() => setActiveTab('ask')}
        >
          <MaterialIcons
            name="chat"
            size={18}
            color={activeTab === 'ask' ? '#fff' : colors.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'ask' ? '#fff' : colors.textSecondary },
            ]}
          >
            Ask AI
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'connect' && { backgroundColor: colors.primary },
          ]}
          onPress={() => setActiveTab('connect')}
        >
          <MaterialIcons
            name="people"
            size={18}
            color={activeTab === 'connect' ? '#fff' : colors.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'connect' ? '#fff' : colors.textSecondary },
            ]}
          >
            Connect
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {activeTab === 'insights' && (
          <>
            {/* AI Summary Card */}
            <LinearGradient
              colors={['#1e40af', '#3b82f6', '#60a5fa']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.aiSummaryCard}
            >
              <View style={styles.aiSummaryHeader}>
                <MaterialIcons name="auto-awesome" size={24} color="#fff" />
                <Text style={styles.aiSummaryTitle}>AI Daily Summary</Text>
              </View>
              <Text style={styles.aiSummaryText}>
                Based on your activity, you're on track with your academic goals. Focus on the Database Quiz this week.
              </Text>
              <View style={styles.aiSummaryStats}>
                <View style={styles.aiStatItem}>
                  <Text style={styles.aiStatValue}>92%</Text>
                  <Text style={styles.aiStatLabel}>Productivity</Text>
                </View>
                <View style={styles.aiStatDivider} />
                <View style={styles.aiStatItem}>
                  <Text style={styles.aiStatValue}>4</Text>
                  <Text style={styles.aiStatLabel}>Tasks Done</Text>
                </View>
                <View style={styles.aiStatDivider} />
                <View style={styles.aiStatItem}>
                  <Text style={styles.aiStatValue}>2h</Text>
                  <Text style={styles.aiStatLabel}>Study Time</Text>
                </View>
              </View>
            </LinearGradient>

            {/* Insights Grid */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Insights</Text>
              <View style={styles.insightsGrid}>
                {insightsData.map((insight) => (
                  <LinearGradient
                    key={insight.id}
                    colors={insight.gradient}
                    style={styles.insightCard}
                  >
                    <View style={styles.insightHeader}>
                      <MaterialIcons name={insight.icon} size={24} color="#fff" />
                      <View style={styles.insightChange}>
                        <Text style={styles.insightChangeText}>{insight.change}</Text>
                      </View>
                    </View>
                    <Text style={styles.insightValue}>{insight.value}</Text>
                    <Text style={styles.insightTitle}>{insight.title}</Text>
                    <Text style={styles.insightSubtitle}>{insight.subtitle}</Text>
                  </LinearGradient>
                ))}
              </View>
            </View>

            {/* AI Suggestions */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <MaterialIcons name="auto-awesome" size={20} color={colors.primary} />
                  <Text style={[styles.sectionTitle, { color: colors.text, marginLeft: 8 }]}>
                    AI Suggestions
                  </Text>
                </View>
              </View>
              {aiSuggestions.map((suggestion) => (
                <View key={suggestion.id} style={[styles.suggestionCard, { backgroundColor: colors.card }]}>
                  <View style={[styles.suggestionIcon, { backgroundColor: suggestion.iconBg + '20' }]}>
                    <MaterialIcons name={suggestion.icon} size={24} color={suggestion.iconBg} />
                  </View>
                  <View style={styles.suggestionContent}>
                    <Text style={[styles.suggestionTitle, { color: colors.text }]}>
                      {suggestion.title}
                    </Text>
                    <Text style={[styles.suggestionDescription, { color: colors.textSecondary }]}>
                      {suggestion.description}
                    </Text>
                  </View>
                  <TouchableOpacity style={[styles.suggestionAction, { backgroundColor: colors.primary }]}>
                    <Text style={styles.suggestionActionText}>{suggestion.action}</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </>
        )}

        {activeTab === 'ask' && (
          <View style={styles.askContainer}>
            {/* AI Chat Hero */}
            <LinearGradient
              colors={['#1e40af', '#3b82f6']}
              style={styles.askHero}
            >
              <MaterialIcons name="smart-toy" size={64} color="rgba(255,255,255,0.9)" />
              <Text style={styles.askHeroTitle}>Ask GCTU AI</Text>
              <Text style={styles.askHeroSubtitle}>
                Get instant help with academics, campus info, and more
              </Text>
            </LinearGradient>

            {/* Quick Prompts */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Prompts</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.promptsScroll}>
                {quickPrompts.map((prompt, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.promptChip, { backgroundColor: colors.card }]}
                    onPress={() => setQuestion(prompt)}
                  >
                    <Text style={[styles.promptChipText, { color: colors.text }]}>{prompt}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Input Area */}
            <View style={styles.section}>
              <View style={[styles.inputContainer, { backgroundColor: colors.card }]}>
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Ask me anything..."
                  placeholderTextColor={colors.textSecondary}
                  value={question}
                  onChangeText={setQuestion}
                  multiline
                />
                <TouchableOpacity
                  style={[styles.sendButton, { backgroundColor: colors.primary }]}
                  onPress={handleAskQuestion}
                  disabled={isAsking}
                >
                  {isAsking ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <MaterialIcons name="send" size={20} color="#fff" />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {activeTab === 'connect' && (
          <View style={styles.connectContainer}>
            {/* Smart Match Hero */}
            <LinearGradient
              colors={['#7c3aed', '#a855f7']}
              style={styles.connectHero}
            >
              <MaterialIcons name="people" size={48} color="rgba(255,255,255,0.9)" />
              <Text style={styles.connectHeroTitle}>Smart Connections</Text>
              <Text style={styles.connectHeroSubtitle}>
                AI-powered matching with students who share your interests
              </Text>
            </LinearGradient>

            {/* Connection Suggestions */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Suggested Connections</Text>
              {[1, 2, 3].map((item) => (
                <View key={item} style={[styles.connectionCard, { backgroundColor: colors.card }]}>
                  <View style={[styles.connectionAvatar, { backgroundColor: colors.primary }]}>
                    <Text style={styles.connectionAvatarText}>S{item}</Text>
                  </View>
                  <View style={styles.connectionInfo}>
                    <Text style={[styles.connectionName, { color: colors.text }]}>Student {item}</Text>
                    <Text style={[styles.connectionDetails, { color: colors.textSecondary }]}>
                      Computer Science • Level 300
                    </Text>
                    <View style={styles.connectionTags}>
                      <View style={[styles.connectionTag, { backgroundColor: colors.primary + '20' }]}>
                        <Text style={[styles.connectionTagText, { color: colors.primary }]}>AI/ML</Text>
                      </View>
                      <View style={[styles.connectionTag, { backgroundColor: colors.primary + '20' }]}>
                        <Text style={[styles.connectionTagText, { color: colors.primary }]}>Python</Text>
                      </View>
                    </View>
                  </View>
                  <TouchableOpacity style={[styles.connectButton, { backgroundColor: colors.primary }]}>
                    <MaterialIcons name="person-add" size={18} color="#fff" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}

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
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  aiSummaryCard: {
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 20,
    padding: 20,
  },
  aiSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  aiSummaryTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  aiSummaryText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 16,
  },
  aiSummaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 12,
    padding: 16,
  },
  aiStatItem: {
    alignItems: 'center',
  },
  aiStatValue: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  aiStatLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    marginTop: 4,
  },
  aiStatDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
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
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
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
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightChange: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  insightChangeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  insightValue: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  insightTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  insightSubtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
  },
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  suggestionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  suggestionDescription: {
    fontSize: 12,
    lineHeight: 18,
  },
  suggestionAction: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  suggestionActionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  askContainer: {
    flex: 1,
  },
  askHero: {
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
  },
  askHeroTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  askHeroSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    textAlign: 'center',
  },
  promptsScroll: {
    marginTop: -8,
  },
  promptChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
  },
  promptChipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: 16,
    padding: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    maxHeight: 100,
    marginRight: 12,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  connectContainer: {
    flex: 1,
  },
  connectHero: {
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
  },
  connectHeroTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 8,
  },
  connectHeroSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    textAlign: 'center',
  },
  connectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  connectionAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  connectionAvatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  connectionInfo: {
    flex: 1,
  },
  connectionName: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  connectionDetails: {
    fontSize: 12,
    marginBottom: 8,
  },
  connectionTags: {
    flexDirection: 'row',
    gap: 6,
  },
  connectionTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  connectionTagText: {
    fontSize: 10,
    fontWeight: '600',
  },
  connectButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
