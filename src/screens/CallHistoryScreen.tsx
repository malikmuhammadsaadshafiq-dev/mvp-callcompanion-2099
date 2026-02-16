import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { ClayCard } from '../components/ClayCard';
import { EmptyState } from '../components/EmptyState';
import { getCalls, saveCalls } from '../utils/storage';
import { Call } from '../types';

export const CallHistoryScreen: React.FC = () => {
  const navigation = useNavigation();
  const [calls, setCalls] = useState<Call[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadCalls = async () => {
    const data = await getCalls();
    setCalls(data.filter(c => c.status === 'completed'));
  };

  useEffect(() => {
    loadCalls();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCalls();
    setRefreshing(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      "Delete Call",
      "Are you sure you want to delete this call record?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: async () => {
            const updated = calls.filter(c => c.id !== id);
            await saveCalls(updated);
            setCalls(updated);
          }
        }
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Call History</Text>
        <TouchableOpacity onPress={() => navigation.navigate('ActiveCall' as never)}>
          <View style={styles.newButton}>
            <Ionicons name="add" size={24} color="#fff" />
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#818cf8" />}
      >
        {calls.length === 0 ? (
          <EmptyState 
            icon="time-outline"
            message="No calls recorded yet. Your AI-assisted calls will appear here."
            action={
              <TouchableOpacity 
                style={styles.addButton} 
                onPress={() => navigation.navigate('ActiveCall' as never)}
              >
                <Text style={styles.addButtonText}>Make First Call</Text>
              </TouchableOpacity>
            }
          />
        ) : (
          calls.map((call, index) => (
            <Animated.View key={call.id} entering={FadeInUp.delay(index * 100)}>
              <ClayCard style={styles.callCard}>
                <TouchableOpacity 
                  style={styles.cardContent}
                  onPress={() => navigation.navigate('CallDetail', { callId: call.id } as never)}
                >
                  <View style={styles.callInfo}>
                    <Text style={styles.callTitle}>{call.title}</Text>
                    <Text style={styles.callMeta}>{call.contactName} • {formatDate(call.date)}</Text>
                    {call.summary && (
                      <Text style={styles.callSummary} numberOfLines={2}>{call.summary}</Text>
                    )}
                  </View>
                  <View style={styles.callActions}>
                    <View style={styles.durationBadge}>
                      <Text style={styles.durationText}>{Math.floor(call.duration / 60)}m</Text>
                    </View>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => handleDelete(call.id)}
                >
                  <Ionicons name="trash-outline" size={20} color="#ef4444" />
                </TouchableOpacity>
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
  callCard: { marginBottom: 12, padding: 0, overflow: 'hidden' },
  cardContent: { flexDirection: 'row', padding: 20 },
  callInfo: { flex: 1 },
  callTitle: { fontSize: 16, color: '#1f2937', fontFamily: 'Outfit_600SemiBold', marginBottom: 4 },
  callMeta: { fontSize: 13, color: '#6b7280', fontFamily: 'Outfit_400Regular', marginBottom: 8 },
  callSummary: { fontSize: 14, color: '#4b5563', fontFamily: 'Outfit_400Regular', lineHeight: 20 },
  callActions: { justifyContent: 'center', marginLeft: 12 },
  durationBadge: { backgroundColor: '#e0e7ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  durationText: { color: '#818cf8', fontFamily: 'Outfit_600SemiBold', fontSize: 12 },
  deleteButton: { 
    position: 'absolute', 
    right: 20, 
    bottom: 20, 
    padding: 8,
    backgroundColor: '#fef2f2',
    borderRadius: 12,
  },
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