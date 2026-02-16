import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { ClayCard } from '../components/ClayCard';
import { EmptyState } from '../components/EmptyState';
import { getCalls, saveCalls } from '../utils/storage';
import { Call } from '../types';

export const CallPrepScreen: React.FC = () => {
  const [calls, setCalls] = useState<Call[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [contact, setContact] = useState('');
  const [notes, setNotes] = useState('');

  const loadCalls = async () => {
    const data = await getCalls();
    setCalls(data.filter(c => c.status === 'scheduled'));
  };

  useEffect(() => {
    loadCalls();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCalls();
    setRefreshing(false);
  };

  const handleSave = async () => {
    if (!title.trim() || !contact.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const newCall: Call = {
      id: Date.now().toString(),
      title: title.trim(),
      contactName: contact.trim(),
      date: new Date().toISOString(),
      duration: 0,
      status: 'scheduled',
      prepNotes: notes.trim(),
    };

    const existing = await getCalls();
    await saveCalls([newCall, ...existing]);
    
    setTitle('');
    setContact('');
    setNotes('');
    setShowForm(false);
    loadCalls();
  };

  const handleDelete = async (id: string) => {
    const existing = await getCalls();
    const updated = existing.filter(c => c.id !== id);
    await saveCalls(updated);
    loadCalls();
  };

  return (
    <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Call Prep</Text>
        <TouchableOpacity onPress={() => setShowForm(!showForm)}>
          <View style={styles.newButton}>
            <Ionicons name={showForm ? "close" : "add"} size={24} color="#fff" />
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#818cf8" />}
      >
        {showForm && (
          <Animated.View entering={FadeInUp}>
            <ClayCard style={styles.formCard}>
              <Text style={styles.formTitle}>New Prep Notes</Text>
              <Text style={styles.label}>Call Title</Text>
              <TextInput 
                style={styles.input}
                placeholder="e.g., Quarterly Review"
                value={title}
                onChangeText={setTitle}
                placeholderTextColor="#9ca3af"
              />
              <Text style={styles.label}>Contact Name</Text>
              <TextInput 
                style={styles.input}
                placeholder="e.g., Sarah Johnson"
                value={contact}
                onChangeText={setContact}
                placeholderTextColor="#9ca3af"
              />
              <Text style={styles.label}>Prep Notes</Text>
              <TextInput 
                style={[styles.input, styles.textArea]}
                placeholder="Key talking points, questions to ask..."
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={4}
                placeholderTextColor="#9ca3af"
              />
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save Notes</Text>
              </TouchableOpacity>
            </ClayCard>
          </Animated.View>
        )}

        <Text style={styles.sectionTitle}>Upcoming Calls</Text>
        
        {calls.length === 0 ? (
          <EmptyState 
            icon="document-text-outline"
            message="No prep notes yet. Add notes for your upcoming calls."
            action={
              <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(true)}>
                <Text style={styles.addButtonText}>Add First Note</Text>
              </TouchableOpacity>
            }
          />
        ) : (
          calls.map((call, index) => (
            <Animated.View key={call.id} entering={FadeInUp.delay(index * 100)}>
              <ClayCard style={styles.prepCard}>
                <View style={styles.prepHeader}>
                  <View>
                    <Text style={styles.prepTitle}>{call.title}</Text>
                    <Text style={styles.prepContact}>{call.contactName}</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDelete(call.id)} style={styles.deleteBtn}>
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>
                {call.prepNotes && (
                  <View style={styles.notesContainer}>
                    <Text style={styles.notesLabel}>Notes:</Text>
                    <Text style={styles.notesText}>{call.prepNotes}</Text>
                  </View>
                )}
              </ClayCard>
            </Animated.View>
          ))
        )}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: { fontSize: 32, color: '#1f2937', fontFamily: 'Outfit_700Bold' },
  newButton: {
    backgroundColor: '#818cf8',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  content: { padding: 16, paddingBottom: 40 },
  formCard: { marginBottom: 24 },
  formTitle: { fontSize: 18, color: '#1f2937', fontFamily: 'Outfit_600SemiBold', marginBottom: 16 },
  label: { fontSize: 14, color: '#4b5563', fontFamily: 'Outfit_600SemiBold', marginBottom: 8, marginTop: 12 },
  input: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: '#1f2937',
    fontFamily: 'Outfit_400Regular',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  saveButton: {
    backgroundColor: '#818cf8',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  saveButtonText: { color: '#fff', fontFamily: 'Outfit_600SemiBold', fontSize: 16 },
  sectionTitle: { fontSize: 18, color: '#1f2937', fontFamily: 'Outfit_600SemiBold', marginBottom: 12 },
  prepCard: { marginBottom: 12 },
  prepHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  prepTitle: { fontSize: 16, color: '#1f2937', fontFamily: 'Outfit_600SemiBold', marginBottom: 4 },
  prepContact: { fontSize: 14, color: '#6b7280', fontFamily: 'Outfit_400Regular' },
  deleteBtn: { padding: 8, backgroundColor: '#fef2f2', borderRadius: 8 },
  notesContainer: { 
    marginTop: 12, 
    paddingTop: 12, 
    borderTopWidth: 1, 
    borderTopColor: '#f3f4f6',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 12,
    marginHorizontal: -8,
  },
  notesLabel: { fontSize: 12, color: '#818cf8', fontFamily: 'Outfit_600SemiBold', marginBottom: 4 },
  notesText: { fontSize: 14, color: '#4b5563', fontFamily: 'Outfit_400Regular', lineHeight: 20 },
  addButton: {
    backgroundColor: '#818cf8',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  addButtonText: { color: '#fff', fontFamily: 'Outfit_600SemiBold', fontSize: 14 },
});