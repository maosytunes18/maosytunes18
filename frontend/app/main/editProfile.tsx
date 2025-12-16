import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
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

export default function EditProfileScreen() {
  const { colors } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [fullName, setFullName] = useState(user?.name || 'Alex Johnson');
  const [username, setUsername] = useState('alex.j_gctu');
  const [bio, setBio] = useState('CS student @ GCTU. Loving the algorithms class but fighting with CSS. \u{1F4BB} \u{2615}');
  const [studentId, setStudentId] = useState('10948221');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [level, setLevel] = useState('300');
  const [semester, setSemester] = useState('Second');
  const [email, setEmail] = useState(user?.email || 'alex.j@st.gctu.edu.gh');
  const [phone, setPhone] = useState('+233 54 123 4567');
  const [showContactInfo, setShowContactInfo] = useState(true);

  const maxBioLength = 150;

  const handleSave = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      Alert.alert('Success', 'Profile updated successfully!');
      router.back();
    }, 1000);
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          }
        },
      ]
    );
  };

  const handleAIRewrite = () => {
    Alert.alert('AI Rewrite', 'AI is generating a new bio for you...', [
      { text: 'OK' }
    ]);
    // Simulate AI rewrite
    setTimeout(() => {
      setBio('Passionate CS student at GCTU \u{1F393} | Algorithm enthusiast | CSS warrior \u{1F4BB}\u{2728}');
    }, 1500);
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
            <Text style={[styles.cancelText, { color: colors.text }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Edit Profile</Text>
          <TouchableOpacity onPress={handleSave} disabled={loading}>
            {loading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Text style={[styles.saveText, { color: colors.primary }]}>Save</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Profile Photo */}
          <View style={styles.photoSection}>
            <View style={styles.photoContainer}>
              <View style={[styles.profilePhoto, { backgroundColor: '#f5d0a9' }]}>
                <View style={styles.avatarFace}>
                  <View style={styles.avatarHair} />
                  <View style={styles.avatarFaceInner} />
                </View>
              </View>
              <TouchableOpacity style={[styles.editPhotoButton, { backgroundColor: colors.primary }]}>
                <MaterialIcons name="edit" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity>
              <Text style={[styles.changePhotoText, { color: colors.primary }]}>Change Profile Photo</Text>
            </TouchableOpacity>
          </View>

          {/* Personal Info Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialIcons name="person" size={20} color={colors.textSecondary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>PERSONAL INFO</Text>
            </View>
            <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Full Name</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholderTextColor={colors.textSecondary}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Username</Text>
                <View style={[styles.inputWithPrefix, { backgroundColor: colors.background }]}>
                  <Text style={[styles.inputPrefix, { color: colors.textSecondary }]}>@</Text>
                  <TextInput
                    style={[styles.inputNoBg, { color: colors.text }]}
                    value={username}
                    onChangeText={setUsername}
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <View style={styles.bioHeader}>
                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Bio</Text>
                  <TouchableOpacity style={styles.aiRewriteButton} onPress={handleAIRewrite}>
                    <MaterialIcons name="auto-awesome" size={14} color="#3b82f6" />
                    <Text style={styles.aiRewriteText}>AI Rewrite</Text>
                  </TouchableOpacity>
                </View>
                <TextInput
                  style={[styles.bioInput, { backgroundColor: colors.background, color: colors.text }]}
                  value={bio}
                  onChangeText={(text) => text.length <= maxBioLength && setBio(text)}
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={colors.textSecondary}
                />
                <Text style={[styles.charCount, { color: colors.textSecondary }]}>
                  {bio.length}/{maxBioLength} characters
                </Text>
              </View>
            </View>
          </View>

          {/* Academic Details Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialIcons name="school" size={20} color={colors.textSecondary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>ACADEMIC DETAILS</Text>
            </View>
            <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Student ID</Text>
                <View style={[styles.inputWithIcon, { backgroundColor: colors.background }]}>
                  <TextInput
                    style={[styles.inputNoBg, { color: colors.text, flex: 1 }]}
                    value={studentId}
                    editable={false}
                  />
                  <MaterialIcons name="lock" size={18} color={colors.textSecondary} />
                </View>
                <Text style={[styles.helperText, { color: colors.textSecondary }]}>
                  Contact administration to change ID.
                </Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Department</Text>
                <TouchableOpacity style={[styles.dropdown, { backgroundColor: colors.background }]}>
                  <Text style={[styles.dropdownText, { color: colors.text }]}>{department}</Text>
                  <MaterialIcons name="expand-more" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.rowInputs}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Level</Text>
                  <TouchableOpacity style={[styles.dropdown, { backgroundColor: colors.background }]}>
                    <Text style={[styles.dropdownText, { color: colors.text }]}>{level}</Text>
                    <MaterialIcons name="expand-more" size={24} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>
                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Semester</Text>
                  <TouchableOpacity style={[styles.dropdown, { backgroundColor: colors.background }]}>
                    <Text style={[styles.dropdownText, { color: colors.text }]}>{semester}</Text>
                    <MaterialIcons name="expand-more" size={24} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          {/* Contact Info Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialIcons name="link" size={20} color={colors.textSecondary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>CONTACT INFO</Text>
            </View>
            <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Student Email</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor={colors.textSecondary}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Phone Number</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  placeholderTextColor={colors.textSecondary}
                />
              </View>

              <View style={styles.toggleRow}>
                <View style={styles.toggleInfo}>
                  <Text style={[styles.toggleLabel, { color: colors.text }]}>Show Contact Info</Text>
                  <Text style={[styles.toggleHelper, { color: colors.textSecondary }]}>
                    Make email and phone visible on profile
                  </Text>
                </View>
                <Switch
                  value={showContactInfo}
                  onValueChange={setShowContactInfo}
                  trackColor={{ false: '#1e293b', true: 'rgba(59, 130, 246, 0.5)' }}
                  thumbColor={showContactInfo ? '#fff' : '#94a3b8'}
                />
              </View>
            </View>
          </View>

          {/* Sign Out Button */}
          <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
            <MaterialIcons name="logout" size={20} color="#ef4444" />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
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
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  cancelText: {
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  saveText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  photoSection: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  photoContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarFace: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarHair: {
    position: 'absolute',
    top: 0,
    width: 70,
    height: 40,
    backgroundColor: '#2d2d2d',
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
  },
  avatarFaceInner: {
    width: 60,
    height: 50,
    backgroundColor: '#f5d0a9',
    borderRadius: 25,
    marginTop: 20,
  },
  editPhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#0a1628',
  },
  changePhotoText: {
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  sectionCard: {
    borderRadius: 16,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 12,
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 15,
  },
  inputWithPrefix: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  inputPrefix: {
    fontSize: 15,
    marginRight: 4,
  },
  inputNoBg: {
    fontSize: 15,
    flex: 1,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  bioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  aiRewriteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  aiRewriteText: {
    color: '#3b82f6',
    fontSize: 12,
    fontWeight: '600',
  },
  bioInput: {
    height: 80,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    fontSize: 15,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 11,
    textAlign: 'right',
    marginTop: 6,
  },
  helperText: {
    fontSize: 11,
    marginTop: 6,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  dropdownText: {
    fontSize: 15,
  },
  rowInputs: {
    flexDirection: 'row',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
  },
  toggleInfo: {
    flex: 1,
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 4,
  },
  toggleHelper: {
    fontSize: 12,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    gap: 8,
  },
  signOutText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
  },
});
