import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');

export default function ChatScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const chatCategories = [
    { id: 'all', label: 'All', icon: 'chat-bubble' },
    { id: 'groups', label: 'Groups', icon: 'people' },
    { id: 'direct', label: 'Direct', icon: 'person' },
    { id: 'ai', label: 'AI Chat', icon: 'smart-toy' },
  ];

  const chatsData = [
    {
      id: '1',
      name: 'CS Study Group',
      type: 'group',
      avatar: 'C',
      avatarBg: '#3b82f6',
      lastMessage: 'Anyone got notes for tomorrow\'s exam?',
      time: '2m ago',
      unread: 5,
      isOnline: true,
      members: 24,
    },
    {
      id: '2',
      name: 'GCTU AI Assistant',
      type: 'ai',
      avatar: 'AI',
      avatarBg: '#a855f7',
      lastMessage: 'How can I help you today?',
      time: '5m ago',
      unread: 0,
      isOnline: true,
      isAI: true,
    },
    {
      id: '3',
      name: 'Sarah K.',
      type: 'direct',
      avatar: 'S',
      avatarBg: '#22c55e',
      lastMessage: 'Sure, let\'s meet at the library',
      time: '15m ago',
      unread: 2,
      isOnline: true,
    },
    {
      id: '4',
      name: 'Mobile Dev Team',
      type: 'group',
      avatar: 'M',
      avatarBg: '#f97316',
      lastMessage: 'Project deadline extended to Friday',
      time: '1h ago',
      unread: 0,
      isOnline: false,
      members: 8,
    },
    {
      id: '5',
      name: 'Prof. Mensah',
      type: 'direct',
      avatar: 'P',
      avatarBg: '#ef4444',
      lastMessage: 'Your assignment has been reviewed',
      time: '3h ago',
      unread: 1,
      isOnline: false,
    },
    {
      id: '6',
      name: 'Database Project',
      type: 'group',
      avatar: 'D',
      avatarBg: '#14b8a6',
      lastMessage: 'I\'ve pushed the latest changes',
      time: 'Yesterday',
      unread: 0,
      isOnline: false,
      members: 5,
    },
  ];

  const filteredChats = chatsData.filter((chat) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'groups') return chat.type === 'group';
    if (activeFilter === 'direct') return chat.type === 'direct';
    if (activeFilter === 'ai') return chat.type === 'ai';
    return true;
  });

  const renderChatItem = ({ item }) => (
    <TouchableOpacity style={[styles.chatCard, { backgroundColor: colors.card }]}>
      <View style={styles.avatarContainer}>
        <View style={[styles.avatar, { backgroundColor: item.avatarBg }]}>
          {item.isAI ? (
            <MaterialIcons name="smart-toy" size={22} color="#fff" />
          ) : (
            <Text style={styles.avatarText}>{item.avatar}</Text>
          )}
        </View>
        {item.isOnline && <View style={styles.onlineIndicator} />}
      </View>

      <View style={styles.chatInfo}>
        <View style={styles.chatHeader}>
          <View style={styles.nameRow}>
            <Text style={[styles.chatName, { color: colors.text }]}>{item.name}</Text>
            {item.type === 'group' && (
              <View style={styles.groupBadge}>
                <MaterialIcons name="people" size={12} color={colors.textSecondary} />
                <Text style={[styles.memberCount, { color: colors.textSecondary }]}>
                  {item.members}
                </Text>
              </View>
            )}
            {item.isAI && (
              <View style={[styles.aiBadge, { backgroundColor: '#a855f7' + '20' }]}>
                <MaterialIcons name="auto-awesome" size={10} color="#a855f7" />
                <Text style={[styles.aiLabel, { color: '#a855f7' }]}>AI</Text>
              </View>
            )}
          </View>
          <Text style={[styles.chatTime, { color: colors.textSecondary }]}>{item.time}</Text>
        </View>
        <View style={styles.messageRow}>
          <Text
            style={[
              styles.lastMessage,
              { color: item.unread > 0 ? colors.text : colors.textSecondary },
              item.unread > 0 && styles.unreadMessage,
            ]}
            numberOfLines={1}
          >
            {item.lastMessage}
          </Text>
          {item.unread > 0 && (
            <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.unreadCount}>{item.unread}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.headerAvatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.headerAvatarText}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </Text>
          </View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Chats</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}>
            <MaterialIcons name="notifications-none" size={22} color={colors.text} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.newChatButton, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="edit" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchBar, { backgroundColor: colors.card }]}>
          <MaterialIcons name="search" size={20} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search conversations..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {chatCategories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.filterTab,
              activeFilter === category.id && { backgroundColor: colors.primary },
            ]}
            onPress={() => setActiveFilter(category.id)}
          >
            <MaterialIcons
              name={category.icon}
              size={16}
              color={activeFilter === category.id ? '#fff' : colors.textSecondary}
            />
            <Text
              style={[
                styles.filterTabText,
                { color: activeFilter === category.id ? '#fff' : colors.textSecondary },
              ]}
            >
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* AI Quick Access */}
      <LinearGradient
        colors={['#7c3aed', '#a855f7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.aiQuickAccess}
      >
        <View style={styles.aiQuickAccessContent}>
          <MaterialIcons name="smart-toy" size={32} color="#fff" />
          <View style={styles.aiQuickAccessText}>
            <Text style={styles.aiQuickAccessTitle}>GCTU AI Assistant</Text>
            <Text style={styles.aiQuickAccessSubtitle}>Get instant help with anything</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.aiQuickAccessButton}>
          <MaterialIcons name="arrow-forward" size={20} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Chat List */}
      <FlatList
        data={filteredChats}
        renderItem={renderChatItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.chatList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="chat-bubble-outline" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No conversations yet
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
              Start chatting with classmates or the AI assistant
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity style={[styles.fab, { backgroundColor: colors.primary }]}>
        <MaterialIcons name="add" size={28} color="#fff" />
      </TouchableOpacity>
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
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerAvatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  newChatButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  aiQuickAccess: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  aiQuickAccessContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  aiQuickAccessText: {
    flex: 1,
  },
  aiQuickAccessTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  aiQuickAccessSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  aiQuickAccessButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatList: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  chatCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  onlineIndicator: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#22c55e',
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
    borderColor: '#1e293b',
  },
  chatInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  chatName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  groupBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  memberCount: {
    fontSize: 11,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  aiLabel: {
    fontSize: 9,
    fontWeight: 'bold',
  },
  chatTime: {
    fontSize: 12,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lastMessage: {
    fontSize: 13,
    flex: 1,
    marginRight: 12,
  },
  unreadMessage: {
    fontWeight: '600',
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadCount: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 90,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
