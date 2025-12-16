import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';

const { width } = Dimensions.get('window');

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState('all');
  const [showAIInsight, setShowAIInsight] = useState(true);

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'academic', label: 'Academic' },
    { id: 'social', label: 'Social' },
    { id: 'mentions', label: 'Mentions' },
  ];

  const todayNotifications = [
    {
      id: '1',
      type: 'academic',
      avatar: 'D',
      avatarBg: '#8b6914',
      avatarImage: true,
      badge: 'school',
      badgeColor: '#3b82f6',
      title: 'Dr. Mensah',
      message: 'Uploaded new lecture slides for ',
      highlight: 'CS101: Data Structures',
      time: '2m',
      unread: true,
    },
    {
      id: '2',
      type: 'social',
      avatar: 'K',
      avatarBg: '#e8b4a0',
      avatarImage: true,
      badge: 'favorite',
      badgeColor: '#ec4899',
      title: 'Social Update',
      message: 'Kofi and 3 others liked your post about the campus hackathon.',
      time: '1h',
      unread: true,
    },
    {
      id: '3',
      type: 'academic',
      icon: 'mail',
      iconBg: 'rgba(249, 115, 22, 0.2)',
      iconColor: '#f97316',
      title: 'Library System',
      message: "Overdue notice: 'Algorithms & Data Structures' book needs to be returned.",
      time: '3h',
      unread: false,
    },
  ];

  const yesterdayNotifications = [
    {
      id: '4',
      type: 'social',
      avatar: 'S',
      avatarBg: '#d4a574',
      avatarImage: true,
      badge: 'person-add',
      badgeColor: '#22c55e',
      title: 'New Connection',
      message: 'Sarah sent you a connection request.',
      time: '1d',
      hasActions: true,
      unread: false,
    },
    {
      id: '5',
      type: 'academic',
      icon: 'event',
      iconBg: 'rgba(168, 85, 247, 0.2)',
      iconColor: '#a855f7',
      title: 'Upcoming Event',
      message: 'GCTU Tech Fair starts in 2 days at the Main Hall.',
      time: '1d',
      unread: false,
    },
  ];

  const filteredToday = todayNotifications.filter(
    (n) => activeFilter === 'all' || n.type === activeFilter
  );

  const filteredYesterday = yesterdayNotifications.filter(
    (n) => activeFilter === 'all' || n.type === activeFilter
  );

  const renderNotification = (item: any) => (
    <TouchableOpacity
      key={item.id}
      style={[styles.notificationItem, { backgroundColor: 'transparent' }]}
    >
      <View style={styles.notificationLeft}>
        {item.icon ? (
          <View style={[styles.iconContainer, { backgroundColor: item.iconBg }]}>
            <MaterialIcons name={item.icon} size={24} color={item.iconColor} />
          </View>
        ) : (
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { backgroundColor: item.avatarBg }]}>
              <Text style={styles.avatarText}>{item.avatar}</Text>
            </View>
            {item.badge && (
              <View style={[styles.badge, { backgroundColor: item.badgeColor }]}>
                <MaterialIcons name={item.badge} size={12} color="#fff" />
              </View>
            )}
          </View>
        )}
      </View>

      <View style={styles.notificationContent}>
        <View style={styles.notificationHeader}>
          <Text style={[styles.notificationTitle, { color: colors.text }]}>
            {item.title}
          </Text>
          <Text style={[styles.notificationTime, { color: colors.textSecondary }]}>
            {item.time}
          </Text>
        </View>
        <Text style={[styles.notificationMessage, { color: colors.textSecondary }]}>
          {item.message}
          {item.highlight && (
            <Text style={{ color: colors.primary }}>{item.highlight}</Text>
          )}
        </Text>
        {item.hasActions && (
          <View style={styles.actionButtons}>
            <TouchableOpacity style={[styles.confirmButton, { backgroundColor: colors.primary }]}>
              <Text style={styles.confirmButtonText}>Confirm</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.deleteButton, { borderColor: colors.textSecondary }]}>
              <Text style={[styles.deleteButtonText, { color: colors.text }]}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {item.unread && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Notifications</Text>
        <TouchableOpacity>
          <Text style={[styles.clearAllText, { color: colors.textSecondary }]}>Clear All</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
        contentContainerStyle={styles.filtersContent}
      >
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter.id}
            style={[
              styles.filterTab,
              activeFilter === filter.id
                ? { backgroundColor: colors.primary }
                : { backgroundColor: 'transparent', borderColor: colors.textSecondary, borderWidth: 1 },
            ]}
            onPress={() => setActiveFilter(filter.id)}
          >
            <Text
              style={[
                styles.filterTabText,
                { color: activeFilter === filter.id ? '#fff' : colors.textSecondary },
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* AI Insight Card */}
        {showAIInsight && (
          <View style={[styles.aiInsightCard, { backgroundColor: colors.card, borderColor: colors.primary }]}>
            <View style={styles.aiInsightHeader}>
              <View style={styles.aiInsightTitleRow}>
                <MaterialIcons name="auto-awesome" size={20} color={colors.primary} />
                <Text style={[styles.aiInsightTitle, { color: colors.text }]}>
                  AI Insight: 2 Priority Tasks
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowAIInsight(false)}>
                <MaterialIcons name="expand-less" size={24} color={colors.primary} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.aiInsightLabel, { color: colors.primary }]}>Reminder:</Text>
            <Text style={[styles.aiInsightText, { color: colors.textSecondary }]}>
              'Intro to AI' assignment is due in 4 hours. 'Data Structures' quiz tomorrow at 9:00 AM.
            </Text>
            <View style={styles.aiInsightActions}>
              <TouchableOpacity style={[styles.viewTasksButton, { backgroundColor: colors.primary }]}>
                <Text style={styles.viewTasksText}>View Tasks</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.dismissButton, { borderColor: colors.primary }]}
                onPress={() => setShowAIInsight(false)}
              >
                <Text style={[styles.dismissText, { color: colors.primary }]}>Dismiss</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Today Section */}
        {filteredToday.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Today</Text>
            {filteredToday.map(renderNotification)}
          </>
        )}

        {/* Yesterday Section */}
        {filteredYesterday.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Yesterday</Text>
            {filteredYesterday.map(renderNotification)}
          </>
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
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  clearAllText: {
    fontSize: 14,
  },
  filtersContainer: {
    maxHeight: 50,
    marginBottom: 16,
  },
  filtersContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  aiInsightCard: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  aiInsightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  aiInsightTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aiInsightTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  aiInsightLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  aiInsightText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  aiInsightActions: {
    flexDirection: 'row',
    gap: 12,
  },
  viewTasksButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewTasksText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  dismissButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  dismissText: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    paddingHorizontal: 16,
    marginBottom: 12,
    marginTop: 8,
  },
  notificationItem: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'flex-start',
  },
  notificationLeft: {
    marginRight: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  badge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0a1628',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  notificationTime: {
    fontSize: 13,
  },
  notificationMessage: {
    fontSize: 14,
    lineHeight: 20,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3b82f6',
    marginLeft: 8,
    marginTop: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  deleteButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
