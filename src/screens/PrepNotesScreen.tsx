import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';
import { Colors } from '../constants/colors';
import { NeonCard } from '../components/NeonCard';
import { EmptyState } from '../components/EmptyState';
import { getNotes, saveNote, deleteNote } from '../utils/storage';
import { PrepNote } from '../types';
import { v4 as uuidv4 } from 'uuid';

export default function PrepNotesScreen() {
  const [notes, setNotes] = useState<PrepNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingNote, setEditingNote] = useState<PrepNote | null>(null);
  const [formData, setFormData] = useState({ title: '', content: '', tags: '' });
  const [errors, setErrors] = useState({ title: '', content: '' });
  const [saving, setSaving] = useState(false);

  const loadNotes = async () => {
    try {
      const data = await getNotes();
      setNotes(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadNotes();
  };

  const validateForm = () => {
    const newErrors = { title: '', content: '' };
    let valid = true;

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
      valid = false;
    }
    if (!formData.content.trim()) {
      newErrors.content = 'Content is required';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setSaving(true);
    try {
      const note: PrepNote = {
        id: editingNote?.id || uuidv4(),
        title: formData.title.trim(),
        content: formData.content.trim(),
        tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
        createdAt: editingNote?.createdAt || new Date().toISOString(),
      };

      await saveNote(note);
      await loadNotes();
      setIsEditing(false);
      setEditingNote(null);
      setFormData({ title: '', content: '', tags: '' });
      setErrors({ title: '', content: '' });
    } catch (error) {
      Alert.alert('Error', 'Failed to save note');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (note: PrepNote) => {
    Alert.alert(
      'Delete Note',
      `Delete "${note.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteNote(note.id);
            await loadNotes();
          },
        },
      ]
    );
  };

  const handleEdit = (note: PrepNote) => {
    setEditingNote(note);
    setFormData({
      title: note.title,
      content: note.content,
      tags: note.tags.join(', '),
    });
    setIsEditing(true);
  };

  const handleAddNew = () => {
    setEditingNote(null);
    setFormData({ title: '', content: '', tags: '' });
    setErrors({ title: '', content: '' });
    setIsEditing(true);
  };

  const renderItem = ({ item, index }: { item: PrepNote; index: number }) => (
    <Animated.View entering={FadeInUp.delay(index * 50)} layout={Layout.springify()}>
      <NeonCard style={styles.noteCard}>
        <View style={styles.noteHeader}>
          <Text style={styles.noteTitle} numberOfLines={1}>{item.title}</Text>
          <View style={styles.actions}>
            <TouchableOpacity onPress={() => handleEdit(item)} style={styles.actionButton}>
              <Ionicons name="pencil" size={18} color={Colors.accent} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item)} style={styles.actionButton}>
              <Ionicons name="trash" size={18} color={Colors.danger} />
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.noteContent} numberOfLines={3}>{item.content}</Text>
        <View style={styles.tagsContainer}>
          {item.tags.map(tag => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </NeonCard>
    </Animated.View>
  );

  if (isEditing) {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setIsEditing(false)} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {editingNote ? 'Edit Note' : 'New Note'}
          </Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.formContainer} contentContainerStyle={styles.formContent}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Title *</Text>
            <TextInput
              style={[styles.input, errors.title && styles.inputError]}
              value={formData.title}
              onChangeText={text => setFormData({ ...formData, title: text })}
              placeholder="e.g., Salary Negotiation Prep"
              placeholderTextColor={Colors.textMuted}
            />
            {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Content *</Text>
            <TextInput
              style={[styles.textArea, errors.content && styles.inputError]}
              value={formData.content}
              onChangeText={text => setFormData({ ...formData, content: text })}
              placeholder="Key talking points, strategies, reminders..."
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
            {errors.content ? <Text style={styles.errorText}>{errors.content}</Text> : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Tags (comma separated)</Text>
            <TextInput
              style={styles.input}
              value={formData.tags}
              onChangeText={text => setFormData({ ...formData, tags: text })}
              placeholder="career, negotiation, difficult"
              placeholderTextColor={Colors.textMuted}
            />
          </View>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.saveButtonText}>Save Note</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Prep Notes</Text>
        <TouchableOpacity onPress={handleAddNew} style={styles.addButton}>
          <Ionicons name="add" size={24} color={Colors.background} />
        </TouchableOpacity>
      </View>

      {notes.length === 0 ? (
        <EmptyState
          icon="document-text"
          title="No prep notes"
          message="Create notes to prepare for difficult calls, interviews, or negotiations."
          buttonText="Add Your First Note"
          onButtonPress={handleAddNew}
        />
      ) : (
        <FlatList
          data={notes}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 60,
  },
  centered: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  headerTitle: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.text,
    fontSize: 24,
  },
  backButton: {
    padding: 8,
  },
  placeholder: {
    width: 40,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  separator: {
    height: 12,
  },
  noteCard: {
    marginBottom: 4,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  noteTitle: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.text,
    fontSize: 16,
    flex: 1,
    marginRight: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    padding: 4,
  },
  noteContent: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: 'rgba(6, 182, 212, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  tagText: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.accent,
    fontSize: 10,
  },
  formContainer: {
    flex: 1,
  },
  formContent: {
    padding: 16,
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.text,
    fontSize: 14,
  },
  input: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 8,
    padding: 12,
    color: Colors.text,
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 14,
  },
  textArea: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 8,
    padding: 12,
    color: Colors.text,
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 14,
    minHeight: 120,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  errorText: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.danger,
    fontSize: 12,
  },
  saveButton: {
    backgroundColor: Colors.accent,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.background,
    fontSize: 16,
  },
});