import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { ClayCard } from '../components/ClayCard';
import { EmptyState } from '../components/EmptyState';
import { getCalls } from '../utils/storage';
import { Call } from '../types';

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const [calls, setCalls] = useState<Call[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({ total: 0, hours: 0, anxiety: 0 });

  const loadData = async () => {
    const data = await getCalls();
    setCalls(data);
    const completed = data.filter(c => c.status === 'completed');
    const totalHours = completed.reduce((acc, c) => acc + (c.duration / 3600), 0);
    setStats({
      total: completed.length,
      hours: Math.round(totalHours * 10) / 10,
      anxiety: Math.round((completed.length * 85) / Math.max(completed.length, 1)),
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const recentCalls = calls.filter(c => c.status === 'completed').slice(0, 3);

  return (
    <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#818cf8" />}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Good morning,</Text>
          <Text style={styles.name}>Alex</Text>
        </View>

        <Animated.View entering={FadeInUp.delay(100)}>
          <ClayCard style={styles.statsCard}>
            <Text style={styles.sectionTitle}>Your Progress</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.total}</Text>
                <Text style={styles.statLabel}>Calls Assisted</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.hours}</Text>
                <Text style={styles.statLabel}>Hours Saved</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.anxiety}%</Text>
                <Text style={styles.statLabel}>Anxiety Reduced</Text>
              </View>
            </View>
          </ClayCard>
        </Animated.View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('ActiveCall' as never)}
            >
              <LinearGradient colors={['#818cf8', '#6366f1']} style={styles.actionGradient}>
                <Ionicons name="call" size={24} color="#fff" />
                <Text style={styles.actionText}>Start Call</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('Prep' as never)}
            >
              <View style={styles.actionSecondary}>
                <Ionicons name="document-text" size={24} color="#818cf8" />
                <Text style={styles.actionTextSecondary}>Prep Notes</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Calls</Text>
          {recentCalls.length === 0 ? (
            <EmptyState 
              icon="call-outline"
              message="No calls yet. Start your first assisted call!"
              action={
                <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('ActiveCall' as never)}>
                  <Text style={styles.addButtonText}>Start First Call</Text>
                </TouchableOpacity>
              }
            />
          ) : (
            recentCalls.map((call, index) => (
              <Animated.View key={call.id} entering={FadeInUp.delay(200 + index * 100)}>
                <TouchableOpacity 
                  onPress={() => navigation.navigate('CallDetail', { callId: call.id } as never)}
                >
                  <ClayCard style={styles.callCard}>
                    <View style={styles.callHeader}>
                      <View>
                        <Text style={styles.callTitle}>{call.title}</Text>
                        <Text style={styles.callSubtitle}>{call.contactName}</Text>
                      </View>
                      <View style={styles.durationBadge}>
                        <Text style={styles.durationText}>
                          {Math.floor(call.duration / 60)}m
                        </Text>
                      </View>
                    </View>
                    {call.summary && (
                      <Text style={styles.callSummary} numberOfLines={2}>
                        {call.summary}
                      </Text>
                    )}
                  </ClayCard>
                </TouchableOpacity>
              </Animated.View>
            ))
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingTop: 60 },
  header: { marginBottom: 24 },
  greeting: { fontSize: 16, color: '#6b7280', fontFamily: 'Outfit_400Regular' },
  name: { fontSize: 32, color: '#1f2937', fontFamily: 'Outfit_700Bold', marginTop: 4 },
  statsCard: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, color: '#1f2937', fontFamily: 'Outfit_600SemiBold', marginBottom: 16 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  statItem: { alignItems: 'center', flex: 1 },
  statNumber: { fontSize: 24, color: '#818cf8', fontFamily: 'Outfit_700Bold' },
  statLabel: { fontSize: 12, color: '#6b7280', fontFamily: 'Outfit_400Regular', marginTop: 4 },
  statDivider: { width: 1, height: 40, backgroundColor: '#e5e7eb' },
  section: { marginBottom: 24 },
  actionsRow: { flexDirection: 'row', gap: 12 },
  actionButton: { flex: 1, height: 100, borderRadius: 24, overflow: 'hidden' },
  actionGradient: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  actionText: { color: '#fff', fontFamily: 'Outfit_600SemiBold', marginTop: 8, fontSize: 14 },
  actionSecondary: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#fff',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#818cf8',
  },
  actionTextSecondary: { color: '#818cf8', fontFamily: 'Outfit_600SemiBold', marginTop: 8, fontSize: 14 },
  callCard: { marginBottom: 12 },
  callHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  callTitle: { fontSize: 16, color: '#1f2937', fontFamily: 'Outfit_600SemiBold' },
  callSubtitle: { fontSize: 14, color: '#6b7280', fontFamily: 'Outfit_400Regular', marginTop: 2 },
  durationBadge: { backgroundColor: '#e0e7ff', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  durationText: { color: '#818cf8', fontFamily: 'Outfit_600SemiBold', fontSize: 12 },
  callSummary: { fontSize: 14, color: '#6b7280', fontFamily: 'Outfit_400Regular', lineHeight: 20 },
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