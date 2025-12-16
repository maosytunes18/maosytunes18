import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');

export default function FeedScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('ai');

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const storiesData = [
    { id: '0', name: 'My Story', isMyStory: true, hasStory: false },
    { id: '1', name: 'Sarah J.', avatar: 'S', color: '#f97316', hasStory: true },
    { id: '2', name: 'GCTU Offic...', avatar: 'G', color: '#22c55e', isOfficial: true, hasStory: true },
    { id: '3', name: 'David K.', avatar: 'D', color: '#3b82f6', hasStory: true },
    { id: '4', name: 'Mary A.', avatar: 'M', color: '#a855f7', hasStory: true },
  ];

  const suggestedUsers = [
    { id: '1', name: 'Liam Wilson', department: 'Comp Sci', year: 'Year 3', avatar: 'L', color: '#3b82f6' },
    { id: '2', name: 'Emma Davis', department: 'Design', year: 'Year 2', avatar: 'E', color: '#f97316' },
  ];

  const postsData = [
    {
      id: '1',
      user: 'GCTU Official',
      avatar: 'G',
      avatarColor: '#22c55e',
      time: '2h ago',
      isOfficial: true,
      isPinned: true,
      content: '\ud83d\udce2 The final exam timetable for the Spring Semester has been released. Please check the student portal for your specific schedule. Good luck! #GCTU #Exams',
      image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600',
      likes: 245,
      comments: 42,
      hasLiked: false,
    },
    {
      id: '2',
      user: 'James Carter',
      avatar: 'J',
      avatarColor: '#f97316',
      department: 'Engineering Dept',
      time: '4h ago',
      isTrending: true,
      trendingIn: 'CS',
      content: 'Just wrapped up our final year project! \ud83e\udd16 Check out this autonomous robot we built using Raspberry Pi and Python. Huge thanks to Dr. Smith for the guidance. #Robotics #GCTU #Engineering',
      image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600',
      isVideo: true,
      videoDuration: '2:14',
      likes: 1200,
      comments: 89,
      hasLiked: true,
    },
  ];

  const renderStory = ({ item }: any) => (
    <TouchableOpacity style={styles.storyItem}>
      <View style={[
        styles.storyRing,
        item.isMyStory && styles.myStoryRing,
        item.hasStory && !item.isMyStory && styles.hasStoryRing,
        item.isOfficial && styles.officialStoryRing,
      ]}>
        <View style={[styles.storyAvatar, { backgroundColor: item.color || '#1e293b' }]}>
          {item.isMyStory ? (
            <View style={styles.myStoryContent}>
              <View style={[styles.myStoryAvatarInner, { backgroundColor: colors.primary }]}>
                <Text style={styles.myStoryAvatarText}>
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
              <View style={styles.addStoryBadge}>
                <MaterialIcons name="add" size={14} color="#fff" />
              </View>
            </View>
          ) : (
            <Text style={styles.storyAvatarText}>{item.avatar}</Text>
          )}
        </View>
      </View>
      <Text style={[styles.storyName, { color: colors.text }]} numberOfLines={1}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderSuggestedUser = ({ item }: any) => (
    <View style={[styles.suggestedCard, { backgroundColor: colors.card }]}>
      <View style={[styles.suggestedAvatar, { backgroundColor: item.color }]}>
        <Text style={styles.suggestedAvatarText}>{item.avatar}</Text>
      </View>
      <Text style={[styles.suggestedName, { color: colors.text }]}>{item.name}</Text>
      <Text style={[styles.suggestedDept, { color: colors.textSecondary }]}>
        {item.department} \u2022 {item.year}
      </Text>
      <TouchableOpacity style={[styles.followButton, { backgroundColor: colors.primary }]}>
        <Text style={styles.followButtonText}>Follow</Text>
      </TouchableOpacity>
    </View>
  );

  const formatLikes = (num: number) => {
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoContainer}>
            <MaterialIcons name="school" size={24} color="#3b82f6" />
          </View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>GCTU</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon} onPress={() => router.push('/main/notifications')}>
            <MaterialIcons name="notifications-none" size={24} color={colors.text} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.profileAvatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.profileAvatarText}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tab Toggle */}
      <View style={styles.tabToggle}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'ai' && styles.tabButtonActive,
          ]}
          onPress={() => setActiveTab('ai')}
        >
          <MaterialIcons name="auto-awesome" size={16} color={activeTab === 'ai' ? '#fff' : colors.textSecondary} />
          <Text style={[styles.tabButtonText, activeTab === 'ai' && styles.tabButtonTextActive]}>
            AI Picks
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'latest' && styles.tabButtonActive,
          ]}
          onPress={() => setActiveTab('latest')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'latest' && styles.tabButtonTextActive]}>
            Latest
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Greeting */}
        <View style={styles.greetingSection}>
          <Text style={[styles.greetingText, { color: colors.text }]}>
            {getGreeting()}, {user?.name?.split(' ')[0] || 'Student'}
          </Text>
          <View style={styles.examAlert}>
            <MaterialIcons name="lightbulb" size={16} color="#3b82f6" />
            <Text style={styles.examAlertText}>3 exams coming up this week</Text>
          </View>
        </View>

        {/* Stories */}
        <FlatList
          horizontal
          data={storiesData}
          renderItem={renderStory}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.storiesContainer}
        />

        {/* Posts */}
        {postsData.map((post) => (
          <View key={post.id} style={[styles.postCard, { backgroundColor: colors.card }]}>
            {/* Post Header */}
            <View style={styles.postHeader}>
              <View style={[styles.postAvatar, { backgroundColor: post.avatarColor }]}>
                <Text style={styles.postAvatarText}>{post.avatar}</Text>
              </View>
              <View style={styles.postUserInfo}>
                <View style={styles.postUserRow}>
                  <Text style={[styles.postUserName, { color: colors.text }]}>{post.user}</Text>
                  {post.isOfficial && (
                    <MaterialIcons name="verified" size={16} color="#3b82f6" />
                  )}
                </View>
                <Text style={[styles.postTime, { color: colors.textSecondary }]}>
                  {post.department ? `${post.department} \u2022 ` : ''}{post.time}
                </Text>
              </View>
              <TouchableOpacity style={styles.postMoreButton}>
                <MaterialIcons name="more-horiz" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Tags */}
            <View style={styles.postTags}>
              {post.isOfficial && (
                <View style={[styles.officialTag, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
                  <MaterialIcons name="auto-awesome" size={12} color="#3b82f6" />
                  <Text style={styles.officialTagText}>OFFICIAL</Text>
                </View>
              )}
              {post.isPinned && (
                <Text style={[styles.pinnedText, { color: colors.textSecondary }]}>Pinned for you</Text>
              )}
              {post.isTrending && (
                <View style={[styles.trendingTag, { backgroundColor: 'rgba(168, 85, 247, 0.15)' }]}>
                  <MaterialIcons name="trending-up" size={12} color="#a855f7" />
                  <Text style={styles.trendingTagText}>TRENDING IN {post.trendingIn}</Text>
                </View>
              )}
              {post.isTrending && (
                <Text style={[styles.basedOnText, { color: colors.textSecondary }]}>Based on your interests</Text>
              )}
            </View>

            {/* Content */}
            <Text style={[styles.postContent, { color: colors.text }]}>{post.content}</Text>

            {/* Image */}
            {post.image && (
              <View style={styles.postImageContainer}>
                <Image source={{ uri: post.image }} style={styles.postImage} />
                {post.isVideo && (
                  <View style={styles.videoOverlay}>
                    <View style={styles.playButton}>
                      <MaterialIcons name="play-arrow" size={32} color="#fff" />
                    </View>
                    <View style={styles.videoDuration}>
                      <Text style={styles.videoDurationText}>{post.videoDuration}</Text>
                    </View>
                  </View>
                )}
              </View>
            )}

            {/* Actions */}
            <View style={styles.postActions}>
              <TouchableOpacity style={styles.postAction}>
                <MaterialIcons
                  name={post.hasLiked ? 'favorite' : 'favorite-border'}
                  size={22}
                  color={post.hasLiked ? '#ef4444' : colors.text}
                />
                <Text style={[
                  styles.postActionText,
                  { color: post.hasLiked ? '#ef4444' : colors.text }
                ]}>
                  {formatLikes(post.likes)}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.postAction}>
                <MaterialIcons name="chat-bubble-outline" size={20} color={colors.text} />
                <Text style={[styles.postActionText, { color: colors.text }]}>{post.comments}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.postAction}>
                <MaterialIcons name="share" size={20} color={colors.text} />
              </TouchableOpacity>
              <View style={{ flex: 1 }} />
              <TouchableOpacity>
                <MaterialIcons name="bookmark-border" size={22} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Suggested For You */}
        <View style={styles.suggestedSection}>
          <View style={styles.suggestedHeader}>
            <Text style={[styles.suggestedTitle, { color: colors.text }]}>SUGGESTED FOR YOU</Text>
            <TouchableOpacity>
              <Text style={[styles.seeAllText, { color: colors.primary }]}>See all</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            horizontal
            data={suggestedUsers}
            renderItem={renderSuggestedUser}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.suggestedList}
          />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/main/newPost')}
      >
        <MaterialIcons name="edit" size={24} color="#fff" />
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
    gap: 8,
  },
  logoContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    position: 'relative',
  },
  notificationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
    position: 'absolute',
    top: 0,
    right: 0,
  },
  profileAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tabToggle: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderRadius: 25,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  tabButtonActive: {
    backgroundColor: '#3b82f6',
  },
  tabButtonText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '600',
  },
  tabButtonTextActive: {
    color: '#fff',
  },
  greetingSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  greetingText: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  examAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    gap: 6,
  },
  examAlertText: {
    color: '#3b82f6',
    fontSize: 13,
    fontWeight: '500',
  },
  storiesContainer: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  storyItem: {
    alignItems: 'center',
    marginRight: 16,
    width: 72,
  },
  storyRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 3,
    marginBottom: 6,
  },
  myStoryRing: {
    borderWidth: 2,
    borderColor: 'rgba(168, 85, 247, 0.5)',
    borderStyle: 'dashed',
  },
  hasStoryRing: {
    borderWidth: 3,
    borderColor: '#3b82f6',
  },
  officialStoryRing: {
    borderWidth: 3,
    borderColor: '#22c55e',
  },
  storyAvatar: {
    flex: 1,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyAvatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  myStoryContent: {
    position: 'relative',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  myStoryAvatarInner: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  myStoryAvatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  addStoryBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#3b82f6',
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0a1628',
  },
  storyName: {
    fontSize: 11,
    textAlign: 'center',
  },
  postCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  postAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  postAvatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  postUserInfo: {
    flex: 1,
  },
  postUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  postUserName: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  postTime: {
    fontSize: 12,
    marginTop: 2,
  },
  postMoreButton: {
    padding: 4,
  },
  postTags: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 8,
    flexWrap: 'wrap',
    gap: 8,
  },
  officialTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  officialTagText: {
    color: '#3b82f6',
    fontSize: 10,
    fontWeight: 'bold',
  },
  pinnedText: {
    fontSize: 12,
  },
  trendingTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  trendingTagText: {
    color: '#a855f7',
    fontSize: 10,
    fontWeight: 'bold',
  },
  basedOnText: {
    fontSize: 12,
  },
  postContent: {
    paddingHorizontal: 12,
    marginBottom: 12,
    fontSize: 14,
    lineHeight: 20,
  },
  postImageContainer: {
    position: 'relative',
  },
  postImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(59, 130, 246, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoDuration: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  videoDurationText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 20,
  },
  postAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  postActionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  suggestedSection: {
    marginTop: 8,
  },
  suggestedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  suggestedTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
  },
  suggestedList: {
    paddingHorizontal: 16,
  },
  suggestedCard: {
    width: width * 0.42,
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
  },
  suggestedAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  suggestedAvatarText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  suggestedName: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  suggestedDept: {
    fontSize: 12,
    marginBottom: 12,
  },
  followButton: {
    paddingHorizontal: 32,
    paddingVertical: 10,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  followButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 16,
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
