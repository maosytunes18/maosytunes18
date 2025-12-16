import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { postsAPI } from '../../utils/api';

export default function NewPostScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState('social');
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [loading, setLoading] = useState(false);

  const aiSuggestions = [
    { id: '1', text: '#ComputerScience', type: 'hashtag' },
    { id: '2', text: '#GCTU', type: 'hashtag' },
    { id: '3', text: 'Rewrite: Professional', type: 'rewrite', icon: 'auto-fix-high' },
  ];

  const handlePost = async () => {
    if (!content.trim()) {
      Alert.alert('Error', 'Please write something to post');
      return;
    }

    setLoading(true);
    try {
      await postsAPI.createPost(user.id, content, [], activeTab);
      Alert.alert('Success', 'Your post has been published!');
      router.back();
    } catch (error) {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSuggestion = (suggestion: any) => {
    if (suggestion.type === 'hashtag') {
      setContent(content + ' ' + suggestion.text);
    } else if (suggestion.type === 'rewrite') {
      Alert.alert('AI Rewrite', 'AI is rewriting your post professionally...');
      // Simulate AI rewrite
      setTimeout(() => {
        if (content.trim()) {
          setContent('I would like to share an update regarding ' + content.toLowerCase().replace(/[.!?]/g, '') + '. Looking forward to your thoughts and feedback.');
        }
      }, 1000);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialIcons name="close" size={28} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>New Post</Text>
          <TouchableOpacity
            style={[styles.postButton, { backgroundColor: colors.primary }]}
            onPress={handlePost}
            disabled={loading || !content.trim()}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.postButtonText}>Post</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Tab Toggle */}
        <View style={[styles.tabContainer, { backgroundColor: colors.card }]}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'social' && styles.tabActive,
              activeTab === 'social' && { borderColor: colors.primary },
            ]}
            onPress={() => setActiveTab('social')}
          >
            <Text style={[
              styles.tabText,
              { color: activeTab === 'social' ? colors.text : colors.textSecondary }
            ]}>
              Social
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'academic' && styles.tabActive,
              activeTab === 'academic' && { borderColor: colors.primary },
            ]}
            onPress={() => setActiveTab('academic')}
          >
            <Text style={[
              styles.tabText,
              { color: activeTab === 'academic' ? colors.text : colors.textSecondary }
            ]}>
              Academic
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* User Info */}
          <View style={styles.userSection}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>
                {user?.name?.charAt(0).toUpperCase() || 'K'}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={[styles.userName, { color: colors.text }]}>
                {user?.name || 'Kwame Mensah'}
              </Text>
              <TouchableOpacity style={[styles.visibilityButton, { backgroundColor: colors.card }]}>
                <MaterialIcons
                  name={visibility === 'public' ? 'public' : 'lock'}
                  size={14}
                  color={colors.primary}
                />
                <Text style={[styles.visibilityText, { color: colors.primary }]}>
                  {visibility === 'public' ? 'Public' : 'Private'}
                </Text>
                <MaterialIcons name="arrow-drop-down" size={18} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Text Input */}
          <TextInput
            style={[styles.textInput, { color: colors.text }]}
            placeholder="What's happening on campus? Share your thoughts, ask a question, or drop a study resource..."
            placeholderTextColor={colors.textSecondary}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />

          {/* AI Suggestions */}
          <View style={styles.aiSection}>
            <View style={styles.aiHeader}>
              <MaterialIcons name="auto-awesome" size={18} color={colors.primary} />
              <Text style={[styles.aiTitle, { color: colors.primary }]}>AI SUGGESTIONS</Text>
            </View>
            <View style={styles.aiSuggestions}>
              {aiSuggestions.map((suggestion) => (
                <TouchableOpacity
                  key={suggestion.id}
                  style={[styles.suggestionChip, { backgroundColor: colors.card }]}
                  onPress={() => handleAddSuggestion(suggestion)}
                >
                  <Text style={[styles.suggestionText, { color: colors.text }]}>
                    {suggestion.text}
                  </Text>
                  {suggestion.type === 'hashtag' ? (
                    <MaterialIcons name="add" size={16} color={colors.textSecondary} />
                  ) : (
                    <MaterialIcons name="auto-fix-high" size={16} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Bottom Toolbar */}
        <View style={[styles.toolbar, { backgroundColor: colors.background, borderTopColor: colors.card }]}>
          <View style={styles.toolbarLeft}>
            <TouchableOpacity style={styles.toolbarButton}>
              <MaterialIcons name="image" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolbarButton}>
              <MaterialIcons name="camera-alt" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolbarButton}>
              <MaterialIcons name="link" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolbarButton}>
              <MaterialIcons name="description" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
            <View style={styles.toolbarDivider} />
            <TouchableOpacity style={styles.toolbarButton}>
              <MaterialIcons name="poll" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={[styles.aiButton, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="auto-awesome" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    fontSize: 18,
    fontWeight: 'bold',
  },
  postButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  postButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  visibilityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    alignSelf: 'flex-start',
    gap: 4,
  },
  visibilityText: {
    fontSize: 12,
    fontWeight: '500',
  },
  textInput: {
    fontSize: 18,
    lineHeight: 26,
    minHeight: 150,
  },
  aiSection: {
    marginTop: 24,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  aiTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  aiSuggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  suggestionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  toolbarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolbarButton: {
    padding: 8,
  },
  toolbarDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 8,
  },
  aiButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
