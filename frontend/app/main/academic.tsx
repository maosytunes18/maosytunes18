import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { academicAPI } from '../../utils/api';

const { width } = Dimensions.get('window');

export default function AcademicHubScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [assignments, setAssignments] = useState([]);
  const [timetable, setTimetable] = useState([]);

  const quickActions = [
    { id: '1', icon: 'upload', label: 'Upload', color: '#007AFF' },
    { id: '2', icon: 'slideshow', label: 'Slides', color: '#9C40DE' },
    { id: '3', icon: 'school', label: 'Portal', color: '#2ECC71' },
    { id: '4', icon: 'group', label: 'Groups', color: '#E67E22' },
  ];

  const scheduleData = [
    {
      id: '1',
      title: 'Mobile App Dev',
      room: 'Room 14B • Main Block',
      time: '09:00 AM - 10:30 AM',
      isNow: true,
      bgColor: '#1e3a5f',
    },
    {
      id: '2',
      title: 'Linear Algebra',
      room: 'Room 3A • Science',
      time: '11:00 AM - 12:30',
      isNow: false,
      bgColor: '#2d4a3e',
    },
  ];

  const assignmentsData = [
    {
      id: '1',
      title: 'UI Design Project',
      course: 'Interaction Design • CS-304',
      progress: 75,
      dueLabel: 'TODAY',
      dueColor: '#E67E22',
      icon: 'brush',
      iconColor: '#E67E22',
      buttonLabel: 'Submit',
    },
    {
      id: '2',
      title: 'Database Quiz',
      course: 'DB Mgmt • CS-202',
      progress: 0,
      dueLabel: 'FRI, 24 OCT',
      dueColor: '#666',
      icon: 'storage',
      iconColor: '#007AFF',
      buttonLabel: 'Start',
      notStarted: true,
    },
  ];

  const recommendations = [
    {
      id: '1',
      title: 'Review: Mobile Architectures',
      description: 'Prepare for next class with these...',
      icon: 'download',
      bgColor: '#1e3a5f',
    },
    {
      id: '2',
      title: 'Library: New Arrivals',
      description: 'New AI textbooks available now.',
      icon: 'arrow-forward',
      bgColor: '#2d4a3e',
    },
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const assignmentsData = await academicAPI.getAssignments(user.id);
      const timetableData = await academicAPI.getTimetable(user.id);
      setAssignments(assignmentsData);
      setTimetable(timetableData);
    } catch (error) {
      console.error('Error loading academic data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <View style={styles.headerLeft}>
          <View style={[styles.headerAvatar, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="person" size={20} color="#fff" />
          </View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Academic Hub</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}>
            <MaterialIcons name="search" size={22} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIcon}>
            <MaterialIcons name="notifications-none" size={22} color={colors.text} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
          <View style={styles.aiActiveBadge}>
            <MaterialIcons name="auto-awesome" size={14} color="#007AFF" />
            <Text style={styles.aiActiveText}>AI Active</Text>
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Daily Insight Hero Section */}
        <LinearGradient
          colors={['#1e3a8a', '#3b5998', '#1e3a8a']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.dailyInsightSection}
        >
          <View style={styles.insightBadge}>
            <Text style={styles.insightBadgeText}>DAILY INSIGHT</Text>
          </View>
          <Text style={styles.greetingText}>
            {getGreeting()}, {user?.name?.split(' ')[0] || 'Alex'}
          </Text>
          <Text style={styles.insightText}>
            You have <Text style={styles.highlightText}>2 assignments</Text> due tomorrow.
          </Text>
          <Text style={styles.insightText}>
            <Text style={styles.highlightText}>Systems Analysis</Text> starts in{' '}
            <Text style={styles.highlightText}>30 mins</Text> in{' '}
            <Text style={styles.highlightText}>Room 14B</Text>.
          </Text>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={[styles.quickActionCard, { backgroundColor: colors.card }]}
              >
                <MaterialIcons name={action.icon} size={28} color={action.color} />
                <Text style={[styles.quickActionLabel, { color: colors.text }]}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Today's Schedule */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Today's Schedule</Text>
            <TouchableOpacity>
              <Text style={[styles.seeAllText, { color: '#007AFF' }]}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scheduleScroll}>
            {scheduleData.map((schedule) => (
              <View
                key={schedule.id}
                style={[styles.scheduleCard, { backgroundColor: schedule.bgColor }]}
              >
                {schedule.isNow && (
                  <View style={styles.nowBadge}>
                    <Text style={styles.nowBadgeText}>NOW</Text>
                  </View>
                )}
                <View style={styles.scheduleImagePlaceholder}>
                  <MaterialIcons name="laptop" size={48} color="rgba(255,255,255,0.6)" />
                </View>
                <Text style={styles.scheduleRoom}>{schedule.room}</Text>
                <Text style={styles.scheduleTitle}>{schedule.title}</Text>
                <Text style={styles.scheduleTime}>{schedule.time}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Pending Assignments */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Pending Assignments</Text>
            <View style={styles.dueBadge}>
              <Text style={styles.dueBadgeText}>2 Due</Text>
            </View>
          </View>
          {assignmentsData.map((assignment) => (
            <View key={assignment.id} style={[styles.assignmentCard, { backgroundColor: colors.card }]}>
              <View style={styles.assignmentHeader}>
                <View style={[styles.assignmentIconContainer, { backgroundColor: assignment.iconColor + '20' }]}>
                  <MaterialIcons name={assignment.icon} size={28} color={assignment.iconColor} />
                </View>
                <View style={styles.assignmentInfo}>
                  <Text style={[styles.assignmentTitle, { color: colors.text }]}>
                    {assignment.title}
                  </Text>
                  <Text style={[styles.assignmentCourse, { color: colors.textSecondary }]}>
                    {assignment.course}
                  </Text>
                  {assignment.notStarted ? (
                    <Text style={[styles.notStartedText, { color: colors.textSecondary }]}>
                      Not Started
                    </Text>
                  ) : (
                    <>
                      <View style={styles.progressBarContainer}>
                        <View style={[styles.progressBar, { width: `${assignment.progress}%` }]} />
                      </View>
                      <Text style={[styles.progressText, { color: colors.textSecondary }]}>
                        {assignment.progress}% Complete
                      </Text>
                    </>
                  )}
                </View>
              </View>
              <View style={styles.assignmentFooter}>
                <View style={[styles.dueLabelBadge, { backgroundColor: assignment.dueColor + '30' }]}>
                  <Text style={[styles.dueLabelText, { color: assignment.dueColor }]}>
                    {assignment.dueLabel}
                  </Text>
                </View>
                <TouchableOpacity style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>{assignment.buttonLabel}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Recommended For You */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.recommendedHeader}>
              <MaterialIcons name="auto-awesome" size={20} color="#007AFF" />
              <Text style={[styles.sectionTitle, { color: colors.text, marginLeft: 8 }]}>
                Recommended For You
              </Text>
            </View>
          </View>
          {recommendations.map((rec) => (
            <View key={rec.id} style={[styles.recommendationCard, { backgroundColor: colors.card }]}>
              <View style={[styles.recommendationImage, { backgroundColor: rec.bgColor }]}>
                <MaterialIcons name="code" size={48} color="rgba(255,255,255,0.6)" />
              </View>
              <View style={styles.recommendationContent}>
                <Text style={[styles.recommendationTitle, { color: colors.text }]}>
                  {rec.title}
                </Text>
                <Text style={[styles.recommendationDescription, { color: colors.textSecondary }]}>
                  {rec.description}
                </Text>
              </View>
              <TouchableOpacity style={styles.recommendationIcon}>
                <MaterialIcons name={rec.icon} size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          ))}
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
    flex: 1,
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
    top: 6,
    right: 6,
  },
  aiActiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 122, 255, 0.15)',
  },
  aiActiveText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '600',
  },
  dailyInsightSection: {
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 20,
    padding: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  insightBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 16,
  },
  insightBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  greetingText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  insightText: {
    fontSize: 15,
    color: '#fff',
    marginBottom: 8,
    lineHeight: 22,
  },
  highlightText: {
    color: '#60a5fa',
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
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  quickActionLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 8,
  },
  scheduleScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  scheduleCard: {
    width: width * 0.7,
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    position: 'relative',
  },
  nowBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  nowBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  scheduleImagePlaceholder: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  scheduleRoom: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 8,
  },
  scheduleTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  scheduleTime: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  dueBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  dueBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  assignmentCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  assignmentHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  assignmentIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  assignmentInfo: {
    flex: 1,
  },
  assignmentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  assignmentCourse: {
    fontSize: 13,
    marginBottom: 8,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: 'rgba(0, 122, 255, 0.2)',
    borderRadius: 3,
    marginBottom: 6,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
  },
  notStartedText: {
    fontSize: 13,
  },
  assignmentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dueLabelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  dueLabelText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 12,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  recommendedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recommendationCard: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  recommendationImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  recommendationDescription: {
    fontSize: 13,
  },
  recommendationIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
});
