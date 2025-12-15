import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Image,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { postsAPI, aiAPI } from '../../utils/api';
import { format } from 'date-fns';

const { width } = Dimensions.get('window');

export default function FeedScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [posting, setPosting] = useState(false);
  const [aiSuggesting, setAiSuggesting] = useState(false);
  const [activeTab, setActiveTab] = useState('forYou');

  const getCurrentDate = () => {
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const now = new Date();
    return `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const data = await postsAPI.getPosts(0, 20);
      setPosts(data);
    } catch (error) {
      console.error('Error loading posts:', error);
      Alert.alert('Error', 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadPosts();
    setRefreshing(false);
  }, []);

  const handleCreatePost = async () => {
    if (!postContent.trim()) {
      Alert.alert('Error', 'Please enter some content');
      return;
    }

    try {
      setPosting(true);
      await postsAPI.createPost(user.id, postContent.trim());
      setPostContent('');
      setShowPostModal(false);
      await loadPosts();
      Alert.alert('Success', 'Post created successfully!');
    } catch (error) {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create post');
    } finally {
      setPosting(false);
    }
  };

  const handleAISuggest = async () => {
    try {
      setAiSuggesting(true);
      const response = await aiAPI.generatePost(
        postContent || 'Create an engaging post for GCTU students',
        'Social networking post for university students'
      );
      setPostContent(response.generated_post);
    } catch (error) {
      console.error('AI suggestion error:', error);
      Alert.alert('Info', 'AI suggestion unavailable at the moment');
    } finally {
      setAiSuggesting(false);
    }
  };

  const handleLikePost = async (postId: string) => {
    try {
      await postsAPI.likePost(postId, user.id);
      setPosts(posts.map(post => {
        if (post.id === postId) {
          const likes = post.likes || [];
          const liked = likes.includes(user.id);
          return {
            ...post,
            likes: liked
              ? likes.filter(id => id !== user.id)
              : [...likes, user.id],
          };
        }
        return post;
      }));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const renderFeedContent = () => (
    <View>
      {/* AI Daily Summary Card */}
      <View style={[styles.aiSummaryCard, { backgroundColor: colors.card }]}>
        <View style={styles.aiSummaryHeader}>
          <MaterialIcons name="auto-awesome" size={16} color={colors.secondary} />
          <Text style={[styles.aiSummaryTitle, { color: colors.primary }]}>DAILY AI SUMMARY</Text>
        </View>
        <Text style={[styles.aiSummaryText, { color: colors.text }]}>
          You have 3 upcoming deadlines this week.
        </Text>
        <Text style={[styles.aiSummaryTextSecondary, { color: colors.text }]}>
          Also, the "AI in Healthcare" discussion is trending on campus right now.
        </Text>
        <TouchableOpacity style={[styles.viewDetailsButton, { backgroundColor: colors.primary }]}>
          <Text style={styles.viewDetailsButtonText}>View Details</Text>
        </TouchableOpacity>
        <View style={styles.aiDecoration}>
          <MaterialIcons name="auto-awesome" size={20} color={colors.secondary} style={styles.decorIcon} />
          <MaterialIcons name="auto-awesome" size={16} color={colors.secondary} style={styles.decorIcon} />
          <MaterialIcons name="auto-awesome" size={12} color={colors.secondary} />
        </View>
      </View>

      {/* Official Announcement Card */}
      <View style={[styles.announcementCard, { backgroundColor: colors.card }]}>
        <View style={styles.announcementHeader}>
          <View style={styles.officialBadge}>
            <MaterialIcons name="verified" size={12} color={colors.primary} />
            <Text style={styles.officialBadgeText}>OFFICIAL</Text>
          </View>
          <Text style={[styles.timeStamp, { color: colors.textSecondary }]}>2h ago</Text>
        </View>
        <Text style={[styles.announcementTitle, { color: colors.text }]}>
          SRC Exam Update: Mid-Sem Schedule Released
        </Text>
        <Text style={[styles.announcementSnippet, { color: colors.text }]}>
          The final timetable for the first semester examinations has...
        </Text>
        <TouchableOpacity>
          <Text style={[styles.readMore, { color: colors.primary }]}>Read More</Text>
        </TouchableOpacity>
        <View style={styles.announcementImageContainer}>
          <View style={[styles.announcementImage, { backgroundColor: '#4a7c7e' }]}>
            <MaterialIcons name="event-note" size={48} color="#fff" />
          </View>
        </View>
      </View>

      {/* Campus Coding Club Post */}
      <View style={[styles.communityCard, { backgroundColor: colors.card }]}>
        <View style={styles.communityHeader}>
          <View style={[styles.communityAvatar, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="code" size={24} color="#fff" />
          </View>
          <View style={styles.communityInfo}>
            <Text style={[styles.communityName, { color: colors.text }]}>Campus Coding Club</Text>
            <View style={styles.motivationRow}>
              <MaterialIcons name="auto-awesome" size={12} color={colors.primary} />
              <Text style={[styles.motivationText, { color: colors.primary }]}>Because you study CS</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.bookmarkButton}>
            <MaterialIcons name="bookmark-border" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
        <Text style={[styles.communityContent, { color: colors.text }]}>
          What are the best coding spots on campus with reliable WiFi? The library is packed! 😥 Let's discuss!
        </Text>
        <View style={styles.communityActions}>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionItem}>
              <MaterialIcons name="favorite-border" size={20} color={colors.textSecondary} />
              <Text style={[styles.actionCount, { color: colors.textSecondary }]}>24</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionItem}>
              <Ionicons name="chatbubble-outline" size={18} color={colors.textSecondary} />
              <Text style={[styles.actionCount, { color: colors.textSecondary }]}>8 Comments</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Study Group Request */}
      <View style={[styles.studyGroupCard, { backgroundColor: colors.card }]}>
        <View style={styles.studyGroupHeader}>
          <View style={[styles.userAvatar, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="person" size={24} color="#fff" />
          </View>
          <View style={styles.userInfoColumn}>
            <Text style={[styles.userName, { color: colors.text }]}>Sarah K.</Text>
            <Text style={[styles.userDetails, { color: colors.textSecondary }]}>
              Computer Science • Level 300
            </Text>
          </View>
          <View style={styles.studyGroupBadge}>
            <Text style={styles.studyGroupBadgeText}>Study Group</Text>
          </View>
        </View>
        <Text style={[styles.studyGroupTitle, { color: colors.text }]}>
          Study Group Request: Intro to AI
        </Text>
        <Text style={[styles.studyGroupContent, { color: colors.text }]}>
          Looking for 2 more people to join our study group for the AI mid-sem. We meet at the Tech Hub on Thursdays.
        </Text>
        <View style={styles.aiNoteContainer}>
          <MaterialIcons name="lightbulb" size={16} color={colors.primary} />
          <Text style={[styles.aiNoteText, { color: colors.textSecondary }]}>
            AI Note: This matches your course load for CS304.
          </Text>
        </View>
        <View style={styles.studyGroupActions}>
          <TouchableOpacity style={[styles.connectButton, { backgroundColor: colors.primary }]}>
            <Text style={styles.connectButtonText}>Connect</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.ignoreButton, { borderColor: colors.border }]}>
            <Text style={[styles.ignoreButtonText, { color: colors.text }]}>Ignore</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* GCTU Sports Video Post */}
      <View style={[styles.sportsCard, { backgroundColor: colors.card }]}>
        <View style={styles.sportsHeader}>
          <View style={[styles.sportsAvatar, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="sports-basketball" size={24} color="#fff" />
          </View>
          <View style={styles.sportsInfo}>
            <Text style={[styles.sportsName, { color: colors.text }]}>GCTU Sports</Text>
            <Text style={[styles.sportsTime, { color: colors.textSecondary }]}>Just now</Text>
          </View>
          <TouchableOpacity>
            <MaterialIcons name="more-vert" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
        <Text style={[styles.sportsContent, { color: colors.text }]}>
          Highlights from yesterday's inter-faculty basketball match! 🏀🔥
        </Text>
        <View style={styles.videoContainer}>
          <View style={styles.videoPlaceholder}>
            <MaterialIcons name="play-circle-filled" size={64} color="rgba(255,255,255,0.9)" />
            <View style={styles.videoTimestamp}>
              <Text style={styles.videoTimestampText}>0:45</Text>
            </View>
          </View>
        </View>
        <View style={styles.sportsActions}>
          <TouchableOpacity style={styles.actionItem}>
            <MaterialIcons name="favorite-border" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionItem}>
            <Ionicons name="chatbubble-outline" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionItem}>
            <Ionicons name="share-social-outline" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Regular Posts */}
      {posts.map(post => {
        const liked = post.likes?.includes(user.id);
        const likesCount = post.likes?.length || 0;
        const commentsCount = post.comments?.length || 0;

        return (
          <View key={post.id} style={[styles.postCard, { backgroundColor: colors.card }]}>
            <View style={styles.postHeader}>
              <View style={styles.userInfo}>
                {post.user_avatar ? (
                  <Image source={{ uri: post.user_avatar }} style={styles.avatar} />
                ) : (
                  <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                    <Text style={styles.avatarText}>
                      {post.user_name?.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={styles.userDetails}>
                  <Text style={[styles.userName, { color: colors.text }]}>{post.user_name}</Text>
                  <Text style={[styles.postTime, { color: colors.textSecondary }]}>
                    {format(new Date(post.created_at), 'MMM d, yyyy • h:mm a')}
                  </Text>
                </View>
              </View>
            </View>

            <Text style={[styles.postContent, { color: colors.text }]}>{post.content}</Text>

            {post.images_base64 && post.images_base64.length > 0 && (
              <Image
                source={{ uri: post.images_base64[0] }}
                style={styles.postImage}
                resizeMode="cover"
              />
            )}

            <View style={styles.postActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleLikePost(post.id)}
              >
                <MaterialIcons
                  name={liked ? 'favorite' : 'favorite-border'}
                  size={22}
                  color={liked ? '#ef4444' : colors.textSecondary}
                />
                <Text style={[styles.actionText, { color: colors.textSecondary }]}>
                  {likesCount}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
                <Text style={[styles.actionText, { color: colors.textSecondary }]}>
                  {commentsCount}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="share-social-outline" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        );
      })}
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity>
          <View style={[styles.headerAvatar, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="person" size={24} color="#fff" />
            <View style={styles.onlineIndicator} />
          </View>
        </TouchableOpacity>
        <Text style={[styles.headerLogo, { color: colors.primary }]}>GCTU</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.headerIconButton}>
            <Ionicons name="chatbubble-outline" size={22} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconButton}>
            <MaterialIcons name="notifications-none" size={24} color={colors.text} />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Navigation Tabs */}
      <View style={[styles.tabsContainer, { backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'forYou' && [styles.tabActive, { backgroundColor: colors.primary }],
          ]}
          onPress={() => setActiveTab('forYou')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'forYou' ? styles.tabTextActive : { color: colors.textSecondary },
            ]}
          >
            For You
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'academic' && [styles.tabActive, { backgroundColor: colors.primary }],
          ]}
          onPress={() => setActiveTab('academic')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'academic' ? styles.tabTextActive : { color: colors.textSecondary },
            ]}
          >
            Academic
          </Text>
        </TouchableOpacity>
      </View>

      {/* Greeting Section */}
      <View style={styles.greetingSection}>
        <Text style={[styles.dateText, { color: colors.textSecondary }]}>{getCurrentDate()}</Text>
        <Text style={[styles.greetingText, { color: colors.text }]}>
          {getGreeting()}, {user?.name?.split(' ')[0] || 'Alex'}.
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {renderFeedContent()}
        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => setShowPostModal(true)}
      >
        <MaterialIcons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      <Modal
        visible={showPostModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPostModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Create Post</Text>
              <TouchableOpacity onPress={() => setShowPostModal(false)}>
                <MaterialIcons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.postInput, { color: colors.text, borderColor: colors.border }]}
              placeholder="What's on your mind?"
              placeholderTextColor={colors.textSecondary}
              value={postContent}
              onChangeText={setPostContent}
              multiline
              maxLength={500}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.aiButton, { backgroundColor: colors.accent + '20' }]}
                onPress={handleAISuggest}
                disabled={aiSuggesting}
              >
                {aiSuggesting ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <>
                    <MaterialIcons name="auto-awesome" size={20} color={colors.primary} />
                    <Text style={[styles.aiButtonText, { color: colors.primary }]}>
                      AI Suggest
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.postButton, { backgroundColor: colors.primary }]}
                onPress={handleCreatePost}
                disabled={posting || !postContent.trim()}
              >
                {posting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.postButtonText}>Post</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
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
  headerLogo: {
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  headerIconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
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
    gap: 12,
  },
  tab: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  tabActive: {
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  },
  greetingSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 4,
  },
  greetingText: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  aiSummaryCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  aiSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  aiSummaryTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  aiSummaryText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  aiSummaryTextSecondary: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  viewDetailsButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  viewDetailsButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  aiDecoration: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    gap: 8,
  },
  decorIcon: {
    opacity: 0.6,
  },
  announcementCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    position: 'relative',
  },
  announcementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  officialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  officialBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  timeStamp: {
    fontSize: 12,
  },
  announcementTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 24,
  },
  announcementSnippet: {
    fontSize: 14,
    marginBottom: 8,
    opacity: 0.8,
  },
  readMore: {
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  announcementImageContainer: {
    position: 'absolute',
    top: 80,
    right: 16,
  },
  announcementImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  communityCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
  },
  communityHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  communityAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  communityInfo: {
    flex: 1,
  },
  communityName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  motivationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  motivationText: {
    fontSize: 12,
    textDecorationLine: 'underline',
  },
  bookmarkButton: {
    padding: 4,
  },
  communityContent: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  communityActions: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 24,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionCount: {
    fontSize: 14,
  },
  studyGroupCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
  },
  studyGroupHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userInfoColumn: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  userDetails: {
    fontSize: 12,
  },
  studyGroupBadge: {
    backgroundColor: '#9333ea',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  studyGroupBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  studyGroupTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 22,
  },
  studyGroupContent: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  aiNoteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  aiNoteText: {
    fontSize: 12,
    flex: 1,
  },
  studyGroupActions: {
    flexDirection: 'row',
    gap: 12,
  },
  connectButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  connectButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  ignoreButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  ignoreButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  sportsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
  },
  sportsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sportsAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sportsInfo: {
    flex: 1,
  },
  sportsName: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  sportsTime: {
    fontSize: 12,
    marginTop: 2,
  },
  sportsContent: {
    fontSize: 14,
    marginBottom: 12,
  },
  videoContainer: {
    marginBottom: 12,
  },
  videoPlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  videoTimestamp: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  videoTimestampText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  sportsActions: {
    flexDirection: 'row',
    gap: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 12,
  },
  postCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  postTime: {
    fontSize: 12,
    marginTop: 2,
  },
  postContent: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  postImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 12,
  },
  postActions: {
    flexDirection: 'row',
    gap: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 80,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  postInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 150,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  aiButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  aiButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  postButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
