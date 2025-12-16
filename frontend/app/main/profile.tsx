import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { postsAPI } from '../../utils/api';
import { format } from 'date-fns';

export default function ProfileScreen() {
  const { colors, theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('posts');
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Sample engagement stats
  const stats = {
    connections: 345,
    posts: 52,
    engagement: 98,
  };

  useEffect(() => {
    loadUserPosts();
  }, []);

  const loadUserPosts = async () => {
    try {
      setLoading(true);
      const allPosts = await postsAPI.getPosts(0, 50);
      const myPosts = allPosts.filter(post => post.user_id === user.id);
      setUserPosts(myPosts);
    } catch (error) {
      console.error('Error loading user posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLikePost = async (postId: string) => {
    try {
      await postsAPI.likePost(postId, user.id);
      setUserPosts(userPosts.map(post => {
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

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          },
        },
      ]
    );
  };

  const renderPost = (post: any) => {
    const liked = post.likes?.includes(user.id);
    const likesCount = post.likes?.length || 0;
    const commentsCount = post.comments?.length || 0;

    return (
      <View key={post.id} style={[styles.postCard, { backgroundColor: colors.card }]}>
        <View style={styles.postHeader}>
          <View style={styles.postUserInfo}>
            {user?.avatar_base64 ? (
              <Image source={{ uri: user.avatar_base64 }} style={styles.postAvatar} />
            ) : (
              <View style={[styles.postAvatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarText}>
                  {user?.name?.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.postUserDetails}>
              <Text style={[styles.postUserName, { color: colors.text }]}>{user?.name}</Text>
              <Text style={[styles.postTime, { color: colors.textSecondary }]}>
                {format(new Date(post.created_at), 'MMM d, yyyy')}
              </Text>
            </View>
          </View>
        </View>

        <Text style={[styles.postContent, { color: colors.text }]}>
          {post.content}
        </Text>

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
              size={20}
              color={liked ? '#ef4444' : colors.textSecondary}
            />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>
              {likesCount}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chatbubble-outline" size={18} color={colors.textSecondary} />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>
              {commentsCount}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="share-social-outline" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
        <TouchableOpacity onPress={() => router.push('/main/settings')}>
          <MaterialIcons name="settings" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header Section */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            {user?.avatar_base64 ? (
              <Image source={{ uri: user.avatar_base64 }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarTextLarge}>
                  {user?.name?.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.onlineIndicator} />
          </View>

          <View style={styles.nameContainer}>
            <Text style={[styles.name, { color: colors.text }]}>{user?.name}</Text>
            <MaterialIcons name="verified" size={20} color={colors.primary} style={styles.verifiedIcon} />
          </View>
          
          <Text style={[styles.handle, { color: colors.textSecondary }]}>@{user?.name?.toLowerCase().replace(' ', '_')}</Text>
          
          <View style={styles.bioContainer}>
            <Text style={[styles.bio, { color: colors.textSecondary }]}>
              Computer Science Dept • Level 300
            </Text>
            <Text style={[styles.bio, { color: colors.textSecondary }]}>
              Building the future of GCTU. AI
            </Text>
            <Text style={[styles.bio, { color: colors.textSecondary }]}>
              enthusiast.
            </Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.editButton, { backgroundColor: colors.primary }]}
              onPress={() => router.push('/main/editProfile')}
            >
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareButton}>
              <Ionicons name="share-social-outline" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Engagement Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.statNumber, { color: colors.text }]}>{stats.connections}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>CONNECTIONS</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.statNumber, { color: colors.text }]}>{stats.posts}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>POSTS</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <View style={styles.engagementRow}>
              <Text style={[styles.statNumber, { color: colors.text }]}>{stats.engagement}%</Text>
              <MaterialIcons name="auto-awesome" size={16} color={colors.primary} />
            </View>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>ENGAGEMENT</Text>
          </View>
        </View>

        {/* GCTU BRAIN Section */}
        <View style={styles.brainSection}>
          <View style={styles.brainHeader}>
            <View style={styles.brainTitleRow}>
              <MaterialIcons name="settings" size={20} color={colors.primary} />
              <Text style={[styles.brainTitle, { color: colors.text }]}>GCTU BRAIN</Text>
            </View>
            <TouchableOpacity>
              <Text style={[styles.viewAllText, { color: colors.primary }]}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.brainCards}>
            <View style={[styles.brainCard, { backgroundColor: colors.card }]}>
              <View style={[styles.brainLabel, { backgroundColor: colors.primary }]}>
                <Text style={styles.brainLabelText}>ANALYSIS</Text>
              </View>
              <View style={styles.brainCardContent}>
                <View style={styles.brainTextContent}>
                  <Text style={[styles.brainCardTitle, { color: colors.text }]}>Top Topic: ML</Text>
                  <Text style={[styles.brainCardDesc, { color: colors.textSecondary }]}>
                    Top 5% contributor in GCTU Machine Learning groups this week.
                  </Text>
                </View>
                <View style={[styles.brainImagePlaceholder, { backgroundColor: colors.background }]}>
                  <MaterialIcons name="psychology" size={32} color={colors.secondary} />
                </View>
              </View>
              <TouchableOpacity style={styles.moreButton}>
                <MaterialIcons name="more-horiz" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={[styles.brainCard, { backgroundColor: colors.card }]}>
              <View style={[styles.brainLabel, { backgroundColor: '#9333ea' }]}>
                <Text style={styles.brainLabelText}>OPPORTU</Text>
              </View>
              <View style={styles.brainCardContent}>
                <View style={styles.brainTextContent}>
                  <Text style={[styles.brainCardTitle, { color: colors.text }]}>Hackath</Text>
                  <Text style={[styles.brainCardDesc, { color: colors.textSecondary }]}>
                    Your Java...
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Tabs */}
        <View style={[styles.tabsContainer, { borderBottomColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'posts' && { borderBottomColor: colors.primary, borderBottomWidth: 3 }]}
            onPress={() => setActiveTab('posts')}
          >
            <Text style={[styles.tabText, { color: activeTab === 'posts' ? colors.text : colors.textSecondary }]}>
              Posts
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'media' && { borderBottomColor: colors.primary, borderBottomWidth: 3 }]}
            onPress={() => setActiveTab('media')}
          >
            <Text style={[styles.tabText, { color: activeTab === 'media' ? colors.text : colors.textSecondary }]}>
              Media
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'analysis' && { borderBottomColor: colors.primary, borderBottomWidth: 3 }]}
            onPress={() => setActiveTab('analysis')}
          >
            <View style={styles.tabWithIcon}>
              <Text style={[styles.tabText, { color: activeTab === 'analysis' ? colors.text : colors.textSecondary }]}>
                Analysis
              </Text>
              <MaterialIcons name="lock" size={14} color={colors.textSecondary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Posts Content */}
        <View style={styles.postsContainer}>
          {loading ? (
            <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
          ) : activeTab === 'posts' ? (
            userPosts.length > 0 ? (
              userPosts.map(post => renderPost(post))
            ) : (
              <View style={styles.emptyState}>
                <MaterialIcons name="article" size={64} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No posts yet
                </Text>
              </View>
            )
          ) : (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {activeTab === 'media' ? 'No media yet' : 'Analysis locked'}
              </Text>
            </View>
          )}
        </View>

        {/* Floating Action Button */}
        <TouchableOpacity style={[styles.fab, { backgroundColor: colors.primary }]}>
          <MaterialIcons name="person" size={28} color="#fff" />
        </TouchableOpacity>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#667eea',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarTextLarge: {
    color: '#fff',
    fontSize: 40,
    fontWeight: 'bold',
  },
  onlineIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#4ade80',
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
    borderColor: '#0a1628',
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  verifiedIcon: {
    marginTop: 4,
  },
  handle: {
    fontSize: 16,
    marginTop: 4,
    marginBottom: 12,
  },
  bioContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  bio: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  editButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  shareButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  engagementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brainSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  brainHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  brainTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brainTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  brainCards: {
    flexDirection: 'row',
    gap: 12,
  },
  brainCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    position: 'relative',
  },
  brainLabel: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  brainLabelText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  brainCardContent: {
    marginTop: 28,
    flexDirection: 'row',
    gap: 8,
  },
  brainTextContent: {
    flex: 1,
  },
  brainCardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  brainCardDesc: {
    fontSize: 11,
    lineHeight: 16,
  },
  brainImagePlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moreButton: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
  },
  tabWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  postsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  loader: {
    marginTop: 40,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
  },
  postCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  postUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  postAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  postUserDetails: {
    flex: 1,
  },
  postUserName: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  postTime: {
    fontSize: 12,
    marginTop: 2,
  },
  postContent: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  postImage: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    marginBottom: 12,
  },
  postActions: {
    flexDirection: 'row',
    gap: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 13,
  },
  fab: {
    position: 'absolute',
    right: 32,
    bottom: 100,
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
