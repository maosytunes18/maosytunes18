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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { aiAPI, postsAPI } from '../../utils/api';

export default function AIScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('recommendations');
  const [recommendations, setRecommendations] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'recommendations') {
        const data = await aiAPI.getRecommendations(user.id);
        setRecommendations(data);
      } else if (activeTab === 'connections') {
        const data = await aiAPI.getConnections(user.id);
        setConnections(data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!question.trim()) {
      Alert.alert('Error', 'Please enter a question');
      return;
    }

    try {
      setAsking(true);
      const response = await aiAPI.academicHelp(question, 'General');
      setAnswer(response.answer);
    } catch (error) {
      console.error('Error asking question:', error);
      Alert.alert('Error', 'Failed to get answer');
    } finally {
      setAsking(false);
    }
  };

  const handleLikePost = async (postId: string) => {
    try {
      await postsAPI.likePost(postId, user.id);
      // Update local state
      setRecommendations(recommendations.map(post => {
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

  const renderRecommendations = () => {
    return recommendations.map(post => {
      const liked = post.likes?.includes(user.id);
      const likesCount = post.likes?.length || 0;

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
              <Text style={[styles.userName, { color: colors.text }]}>{post.user_name}</Text>
            </View>
            <MaterialIcons name="auto-awesome" size={20} color={colors.accent} />
          </View>

          <Text style={[styles.postContent, { color: colors.text }]}>{post.content}</Text>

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
          </View>
        </View>
      );
    });
  };

  const renderConnections = () => {
    return connections.map(connection => (
      <View key={connection.id} style={[styles.connectionCard, { backgroundColor: colors.card }]}>
        <View style={styles.connectionInfo}>
          {connection.avatar_base64 ? (
            <Image source={{ uri: connection.avatar_base64 }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>
                {connection.name?.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.connectionDetails}>
            <Text style={[styles.connectionName, { color: colors.text }]}>{connection.name}</Text>
            <Text style={[styles.connectionEmail, { color: colors.textSecondary }]}>
              {connection.email}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.connectButton, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.connectButtonText}>Connect</Text>
        </TouchableOpacity>
      </View>
    ));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>AI Hub</Text>
        <MaterialIcons name="auto-awesome" size={24} color={colors.accent} />
      </View>

      <View style={[styles.tabs, { backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'recommendations' && {
              borderBottomColor: colors.primary,
              borderBottomWidth: 3,
            },
          ]}
          onPress={() => setActiveTab('recommendations')}
        >
          <Text
            style={[
              styles.tabText,
              {
                color:
                  activeTab === 'recommendations' ? colors.primary : colors.textSecondary,
              },
            ]}
          >
            For You
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'connections' && {
              borderBottomColor: colors.primary,
              borderBottomWidth: 3,
            },
          ]}
          onPress={() => setActiveTab('connections')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'connections' ? colors.primary : colors.textSecondary },
            ]}
          >
            Connections
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'ask' && { borderBottomColor: colors.primary, borderBottomWidth: 3 },
          ]}
          onPress={() => setActiveTab('ask')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'ask' ? colors.primary : colors.textSecondary },
            ]}
          >
            Ask AI
          </Text>
        </TouchableOpacity>
      </View>

      {loading && activeTab !== 'ask' ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {activeTab === 'recommendations' && (
            recommendations.length === 0 ? (
              <View style={styles.emptyContainer}>
                <MaterialIcons name="auto-awesome" size={64} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No recommendations yet
                </Text>
              </View>
            ) : (
              renderRecommendations()
            )
          )}

          {activeTab === 'connections' && (
            connections.length === 0 ? (
              <View style={styles.emptyContainer}>
                <MaterialIcons name="people" size={64} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary}]}>
                  No connection suggestions yet
                </Text>
              </View>
            ) : (
              renderConnections()
            )
          )}

          {activeTab === 'ask' && (
            <View style={[styles.askSection, { backgroundColor: colors.card }]}>
              <Text style={[styles.askTitle, { color: colors.text }]}>
                Ask AI Anything
              </Text>
              <Text style={[styles.askSubtitle, { color: colors.textSecondary }]}>
                Get instant help with your studies
              </Text>

              <TextInput
                style={[styles.questionInput, { color: colors.text, borderColor: colors.border }]}
                placeholder="Ask a question..."
                placeholderTextColor={colors.textSecondary}
                value={question}
                onChangeText={setQuestion}
                multiline
                numberOfLines={4}
              />

              <TouchableOpacity
                style={[styles.askButton, { backgroundColor: colors.primary }]}
                onPress={handleAskQuestion}
                disabled={asking}
              >
                {asking ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <MaterialIcons name="send" size={20} color="#fff" />
                    <Text style={styles.askButtonText}>Ask AI</Text>
                  </>
                )}
              </TouchableOpacity>

              {answer && (
                <View style={[styles.answerCard, { backgroundColor: colors.background }]}>
                  <View style={styles.answerHeader}>
                    <MaterialIcons name="auto-awesome" size={20} color={colors.accent} />
                    <Text style={[styles.answerTitle, { color: colors.text }]}>AI Answer</Text>
                  </View>
                  <Text style={[styles.answerText, { color: colors.text }]}>{answer}</Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      )}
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
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  tabs: {
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    alignItems: 'center',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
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
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  postContent: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  postActions: {
    flexDirection: 'row',
    gap: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 14,
  },
  connectionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  connectionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  connectionDetails: {
    flex: 1,
  },
  connectionName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  connectionEmail: {
    fontSize: 14,
  },
  connectButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  connectButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  askSection: {
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  askTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  askSubtitle: {
    fontSize: 16,
    marginBottom: 24,
  },
  questionInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  askButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  askButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  answerCard: {
    borderRadius: 12,
    padding: 16,
  },
  answerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  answerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  answerText: {
    fontSize: 15,
    lineHeight: 22,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 48,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
});