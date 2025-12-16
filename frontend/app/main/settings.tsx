import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

export default function SettingsScreen() {
  const { colors, theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  
  const [darkMode, setDarkMode] = useState(theme === 'dark');
  const [notifications, setNotifications] = useState(true);

  const handleDarkModeToggle = () => {
    setDarkMode(!darkMode);
    toggleTheme();
  };

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          },
        },
      ]
    );
  };

  const SettingsItem = ({ icon, iconColor, iconBg, title, value, onPress, showArrow = true, rightComponent }: any) => (
    <TouchableOpacity
      style={[styles.settingsItem, { backgroundColor: colors.card }]}
      onPress={onPress}
      disabled={!onPress && !rightComponent}
    >
      <View style={[styles.iconContainer, { backgroundColor: iconBg }]}>
        <MaterialIcons name={icon} size={20} color={iconColor} />
      </View>
      <Text style={[styles.itemTitle, { color: colors.text }]}>{title}</Text>
      <View style={styles.itemRight}>
        {rightComponent ? (
          rightComponent
        ) : value ? (
          <Text style={[styles.itemValue, { color: colors.textSecondary }]}>{value}</Text>
        ) : null}
        {showArrow && !rightComponent && (
          <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="chevron-left" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
          <View style={[styles.profileAvatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.profileAvatarText}>
              {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'JD'}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.text }]}>
              {user?.name || 'John Doe'}
            </Text>
            <Text style={[styles.profileDetails, { color: colors.textSecondary }]}>
              Computer Science • Level 300
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.editButton, { backgroundColor: colors.background }]}
            onPress={() => router.push('/main/editProfile')}
          >
            <MaterialIcons name="edit" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Preferences Section */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>PREFERENCES</Text>
        <View style={styles.sectionCard}>
          <SettingsItem
            icon="dark-mode"
            iconColor="#818cf8"
            iconBg="rgba(129, 140, 248, 0.15)"
            title="Dark Mode"
            showArrow={false}
            rightComponent={
              <Switch
                value={darkMode}
                onValueChange={handleDarkModeToggle}
                trackColor={{ false: '#1e293b', true: 'rgba(59, 130, 246, 0.5)' }}
                thumbColor={darkMode ? '#fff' : '#94a3b8'}
              />
            }
          />
          <View style={[styles.divider, { backgroundColor: colors.background }]} />
          <SettingsItem
            icon="notifications"
            iconColor="#f97316"
            iconBg="rgba(249, 115, 22, 0.15)"
            title="Notifications"
            value="On"
            onPress={() => Alert.alert('Notifications', 'Notification settings coming soon!')}
          />
          <View style={[styles.divider, { backgroundColor: colors.background }]} />
          <SettingsItem
            icon="language"
            iconColor="#22c55e"
            iconBg="rgba(34, 197, 94, 0.15)"
            title="Language"
            value="English"
            onPress={() => Alert.alert('Language', 'Language settings coming soon!')}
          />
        </View>

        {/* Privacy & Security Section */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>PRIVACY & SECURITY</Text>
        <View style={styles.sectionCard}>
          <SettingsItem
            icon="lock"
            iconColor="#3b82f6"
            iconBg="rgba(59, 130, 246, 0.15)"
            title="Account Security"
            onPress={() => Alert.alert('Security', 'Security settings coming soon!')}
          />
          <View style={[styles.divider, { backgroundColor: colors.background }]} />
          <SettingsItem
            icon="visibility"
            iconColor="#3b82f6"
            iconBg="rgba(59, 130, 246, 0.15)"
            title="Privacy Policy"
            onPress={() => Alert.alert('Privacy', 'Privacy policy coming soon!')}
          />
        </View>

        {/* Support Section */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>SUPPORT</Text>
        <View style={styles.sectionCard}>
          <SettingsItem
            icon="help"
            iconColor="#a855f7"
            iconBg="rgba(168, 85, 247, 0.15)"
            title="Help & Support"
            showArrow={false}
            rightComponent={
              <MaterialIcons name="open-in-new" size={20} color={colors.textSecondary} />
            }
            onPress={() => Alert.alert('Help', 'Support page coming soon!')}
          />
          <View style={[styles.divider, { backgroundColor: colors.background }]} />
          <SettingsItem
            icon="info"
            iconColor="#3b82f6"
            iconBg="rgba(59, 130, 246, 0.15)"
            title="About GCTU Connect"
            onPress={() => Alert.alert('About', 'GCTU Connect v1.0.2\n\nBuilt for GCTU students')}
          />
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <MaterialIcons name="logout" size={20} color="#ef4444" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        {/* Version */}
        <Text style={[styles.versionText, { color: colors.textSecondary }]}>
          Version 1.0.2 (Build 240)
        </Text>

        <View style={{ height: 40 }} />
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
    fontSize: 18,
    fontWeight: 'bold',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 16,
    borderRadius: 16,
  },
  profileAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  profileAvatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  profileDetails: {
    fontSize: 13,
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  sectionCard: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemTitle: {
    flex: 1,
    fontSize: 16,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  itemValue: {
    fontSize: 14,
  },
  divider: {
    height: 1,
    marginLeft: 68,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
    gap: 8,
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 13,
    marginTop: 16,
  },
});
