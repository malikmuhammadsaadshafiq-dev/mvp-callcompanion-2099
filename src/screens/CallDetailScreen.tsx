import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ClayCard } from '../components/ClayCard';
import { getCalls, saveCalls } from '../utils/storage';
import { Call } from '../types';

export const CallDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { callId } = route.params as { callId: string };
  const [call, setCall] = useState<Call | null>(null);

  useEffect(() => {
    loadCall();
  }, []);

  const loadCall = async () => {
    const calls = await getCalls();
    const found = calls.find(c => c.id === callId);
    if (found) setCall(found);
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Call",
      "Delete this call permanently?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: async () => {
            const calls = await getCalls();
            await saveCalls(calls.filter(c => c.id !== callId));
            navigation.goBack();
          }
        }
      ]
    );
  };

  if (!call) return null;

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Call Details</Text>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <ClayCard style={styles.mainCard}>
          <Text style={styles.title}>{call.title}</Text>
          <Text style={styles.contact}>{call.contactName}</Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={16} color="#6b7280" />
              <Text style={styles.metaText}>{formatDuration(call.duration)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={16} color="#6b7280" />
              <Text style={styles.metaText}>{new Date(call.date).toLocaleDateString()}</Text>
            </View>
          </View>
        </ClayCard>

        {call.summary && (
          <ClayCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Summary</Text>
            <Text style={styles.sectionText}>{call.summary}</Text>
          </ClayCard>
        )}

        {call.keyPoints && call.keyPoints.length > 0 && (
          <ClayCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Key Points</Text>
            {call.keyPoints.map((point, index) => (
              <View key={index} style={styles.keyPoint}>
                <View style={styles.bullet} />
                <Text style={styles.keyPointText}>{point}</Text>
              </View>
            ))}
          </ClayCard>
        )}

        {call.transcript && call.transcript.length > 0 && (
          <ClayCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Transcript</Text>
            {call.transcript.map((line, index) => (
              <View key={index} style={styles.transcriptLine}>
                <Text style={styles.transcriptText}>{line}</Text>
              </View>
            ))}
          </ClayCard>
        )}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 18, color: '#1f2937', fontFamily: 'Outfit_600SemiBold' },
  deleteButton: { padding: 8 },
  content: { flex: 1, padding: 16 },
  mainCard: { marginBottom: 16 },
  title: { fontSize: 24, color: '#1f2937', fontFamily: 'Outfit_700Bold', marginBottom: 4 },
  contact: { fontSize: 16, color: '#6b7280', fontFamily: 'Outfit_400Regular', marginBottom: 16 },
  metaRow: { flexDirection: 'row', gap: 16 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 14, color: '#6b7280', fontFamily: 'Outfit_400Regular' },
  sectionCard: { marginBottom: 16 },
  sectionTitle: { fontSize: 16, color: '#818cf8', fontFamily: 'Outfit_600SemiBold', marginBottom: 12 },
  sectionText: { fontSize: 15, color: '#374151', fontFamily: 'Outfit_400Regular', lineHeight: 22 },
  keyPoint: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  bullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#818cf8', marginTop: 6, marginRight: 8 },
  keyPointText: { flex: 1, fontSize: 14, color: '#4b5563', fontFamily: 'Outfit_400Regular', lineHeight: 20 },
  transcriptLine: { marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  transcriptText: { fontSize: 14, color: '#4b5563', fontFamily: 'Outfit_400Regular', lineHeight: 20 },
});