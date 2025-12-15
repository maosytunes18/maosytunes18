import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { academicAPI } from '../../utils/api';
import { format } from 'date-fns';

export default function AcademicScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('timetable');
  const [timetable, setTimetable] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalType, setModalType] = useState('timetable');

  // Form states
  const [day, setDay] = useState('');
  const [time, setTime] = useState('');
  const [course, setCourse] = useState('');
  const [room, setRoom] = useState('');
  const [instructor, setInstructor] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'timetable') {
        const data = await academicAPI.getTimetable(user.id);
        setTimetable(data);
      } else if (activeTab === 'assignments') {
        const data = await academicAPI.getAssignments(user.id);
        setAssignments(data);
      } else {
        const data = await academicAPI.getSlides(user.id);
        setSlides(data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    try {
      if (modalType === 'timetable') {
        if (!day || !time || !course || !room) {
          Alert.alert('Error', 'Please fill in all required fields');
          return;
        }
        await academicAPI.createTimetableEntry(user.id, {
          day,
          time,
          course,
          room,
          instructor,
        });
      } else if (modalType === 'assignment') {
        if (!title || !description || !dueDate) {
          Alert.alert('Error', 'Please fill in all required fields');
          return;
        }
        await academicAPI.createAssignment(user.id, {
          title,
          description,
          due_date: dueDate,
        });
      }

      resetForm();
      setShowAddModal(false);
      await loadData();
      Alert.alert('Success', 'Item added successfully!');
    } catch (error) {
      console.error('Error adding item:', error);
      Alert.alert('Error', 'Failed to add item');
    }
  };

  const resetForm = () => {
    setDay('');
    setTime('');
    setCourse('');
    setRoom('');
    setInstructor('');
    setTitle('');
    setDescription('');
    setDueDate('');
  };

  const openAddModal = (type: string) => {
    setModalType(type);
    resetForm();
    setShowAddModal(true);
  };

  const renderTimetable = () => {
    const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const grouped = timetable.reduce((acc, entry) => {
      if (!acc[entry.day]) acc[entry.day] = [];
      acc[entry.day].push(entry);
      return acc;
    }, {});

    return daysOrder.map(day => {
      const entries = grouped[day] || [];
      return (
        <View key={day} style={[styles.daySection, { backgroundColor: colors.card }]}>
          <Text style={[styles.dayTitle, { color: colors.text }]}>{day}</Text>
          {entries.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No classes</Text>
          ) : (
            entries.map(entry => (
              <View key={entry.id} style={[styles.entryCard, { borderLeftColor: colors.primary }]}>
                <Text style={[styles.entryTime, { color: colors.primary }]}>{entry.time}</Text>
                <Text style={[styles.entryCourse, { color: colors.text }]}>{entry.course}</Text>
                <Text style={[styles.entryDetails, { color: colors.textSecondary }]}>
                  Room: {entry.room}
                </Text>
                {entry.instructor && (
                  <Text style={[styles.entryDetails, { color: colors.textSecondary }]}>
                    {entry.instructor}
                  </Text>
                )}
              </View>
            ))
          )}
        </View>
      );
    });
  };

  const renderAssignments = () => {
    return assignments.map(assignment => (
      <View key={assignment.id} style={[styles.assignmentCard, { backgroundColor: colors.card }]}>
        <View style={styles.assignmentHeader}>
          <Text style={[styles.assignmentTitle, { color: colors.text }]}>{assignment.title}</Text>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  assignment.status === 'completed'
                    ? colors.success + '20'
                    : colors.warning + '20',
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color:
                    assignment.status === 'completed' ? colors.success : colors.warning,
                },
              ]}
            >
              {assignment.status}
            </Text>
          </View>
        </View>
        <Text style={[styles.assignmentDesc, { color: colors.textSecondary }]}>
          {assignment.description}
        </Text>
        <View style={styles.assignmentFooter}>
          <MaterialIcons name="event" size={16} color={colors.textSecondary} />
          <Text style={[styles.dueDate, { color: colors.textSecondary }]}>
            Due: {assignment.due_date}
          </Text>
        </View>
      </View>
    ));
  };

  const renderSlides = () => {
    return slides.map(slide => (
      <TouchableOpacity
        key={slide.id}
        style={[styles.slideCard, { backgroundColor: colors.card }]}
      >
        <MaterialIcons name="insert-drive-file" size={40} color={colors.primary} />
        <View style={styles.slideInfo}>
          <Text style={[styles.slideTitle, { color: colors.text }]}>{slide.title}</Text>
          <Text style={[styles.slideCourse, { color: colors.textSecondary }]}>{slide.course}</Text>
          <Text style={[styles.slideDate, { color: colors.textSecondary }]}>
            {format(new Date(slide.created_at), 'MMM d, yyyy')}
          </Text>
        </View>
        <MaterialIcons name="download" size={24} color={colors.primary} />
      </TouchableOpacity>
    ));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Academic Hub</Text>
      </View>

      <View style={[styles.tabs, { backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'timetable' && { borderBottomColor: colors.primary, borderBottomWidth: 3 },
          ]}
          onPress={() => setActiveTab('timetable')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'timetable' ? colors.primary : colors.textSecondary },
            ]}
          >
            Timetable
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'assignments' && { borderBottomColor: colors.primary, borderBottomWidth: 3 },
          ]}
          onPress={() => setActiveTab('assignments')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'assignments' ? colors.primary : colors.textSecondary },
            ]}
          >
            Assignments
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'slides' && { borderBottomColor: colors.primary, borderBottomWidth: 3 },
          ]}
          onPress={() => setActiveTab('slides')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'slides' ? colors.primary : colors.textSecondary },
            ]}
          >
            Slides
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {activeTab === 'timetable' && renderTimetable()}
          {activeTab === 'assignments' && (
            assignments.length === 0 ? (
              <View style={styles.emptyContainer}>
                <MaterialIcons name="assignment" size={64} color={colors.textSecondary} />
                <Text style={[styles.emptyMessage, { color: colors.textSecondary }]}>
                  No assignments yet
                </Text>
              </View>
            ) : (
              renderAssignments()
            )
          )}
          {activeTab === 'slides' && (
            slides.length === 0 ? (
              <View style={styles.emptyContainer}>
                <MaterialIcons name="note" size={64} color={colors.textSecondary} />
                <Text style={[styles.emptyMessage, { color: colors.textSecondary }]}>
                  No slides yet
                </Text>
              </View>
            ) : (
              renderSlides()
            )
          )}
        </ScrollView>
      )}

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => openAddModal(activeTab)}
      >
        <MaterialIcons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Add {modalType === 'timetable' ? 'Class' : modalType === 'assignment' ? 'Assignment' : 'Slide'}
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <MaterialIcons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              {modalType === 'timetable' && (
                <>
                  <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                    placeholder="Day (e.g., Monday)"
                    placeholderTextColor={colors.textSecondary}
                    value={day}
                    onChangeText={setDay}
                  />
                  <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                    placeholder="Time (e.g., 09:00-11:00)"
                    placeholderTextColor={colors.textSecondary}
                    value={time}
                    onChangeText={setTime}
                  />
                  <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                    placeholder="Course Name"
                    placeholderTextColor={colors.textSecondary}
                    value={course}
                    onChangeText={setCourse}
                  />
                  <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                    placeholder="Room Number"
                    placeholderTextColor={colors.textSecondary}
                    value={room}
                    onChangeText={setRoom}
                  />
                  <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                    placeholder="Instructor (Optional)"
                    placeholderTextColor={colors.textSecondary}
                    value={instructor}
                    onChangeText={setInstructor}
                  />
                </>
              )}

              {modalType === 'assignment' && (
                <>
                  <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                    placeholder="Assignment Title"
                    placeholderTextColor={colors.textSecondary}
                    value={title}
                    onChangeText={setTitle}
                  />
                  <TextInput
                    style={[styles.input, styles.textArea, { color: colors.text, borderColor: colors.border }]}
                    placeholder="Description"
                    placeholderTextColor={colors.textSecondary}
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    numberOfLines={4}
                  />
                  <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                    placeholder="Due Date (e.g., 2025-01-15)"
                    placeholderTextColor={colors.textSecondary}
                    value={dueDate}
                    onChangeText={setDueDate}
                  />
                </>
              )}
            </ScrollView>

            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.primary }]}
              onPress={handleAdd}
            >
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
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
  header: {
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
  daySection: {
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  entryCard: {
    borderLeftWidth: 4,
    paddingLeft: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  entryTime: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  entryCourse: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  entryDetails: {
    fontSize: 14,
  },
  assignmentCard: {
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  assignmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  assignmentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  assignmentDesc: {
    fontSize: 14,
    marginBottom: 8,
  },
  assignmentFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dueDate: {
    fontSize: 14,
  },
  slideCard: {
    flexDirection: 'row',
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
  slideInfo: {
    flex: 1,
    marginLeft: 16,
  },
  slideTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  slideCourse: {
    fontSize: 14,
    marginBottom: 2,
  },
  slideDate: {
    fontSize: 12,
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
  modalForm: {
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 12,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  addButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 48,
  },
  emptyMessage: {
    fontSize: 16,
    marginTop: 16,
  },
});