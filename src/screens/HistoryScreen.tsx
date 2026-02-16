import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';
import { Colors } from '../constants/colors';
import { NeonCard } from '../components/NeonCard';
import { EmptyState } from '../components/EmptyState';
import { getCalls, deleteCall } from '../utils/storage';
import { Call } from '../types';

export default function HistoryScreen() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCall, setSelectedCall] = useState<Call | null>(null);

  const loadCalls = async () => {
    try {
      const data = await getCalls();
      setCalls(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCalls();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadCalls();
  };

  const handleDelete = (call: Call) => {
    Alert.alert(
      'Delete Call',
      `Are you sure you want to delete "${call.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteCall(call.id);
            await loadCalls();
          },
        },
      ]
    );
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderItem = ({ item, index }: { item: Call; index: number }) => (
    <Animated.View entering={FadeInUp.delay(index * 50)} layout={Layout.springify()}>
      <NeonCard style={styles.callCard}>
        <View style={styles.callHeader}>
          <View style={styles.titleContainer}>
            <Text style={styles.callTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.callDate}>
              {new Date(item.date).toLocaleDateString()} • {formatDuration(item.duration)}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => handleDelete(item)}
            style={styles.deleteButton}
          >
            <Ionicons name="trash" size={20} color={Colors.danger} />
          </TouchableOpacity>
        </View>
        
        <Text style={styles.summary} numberOfLines={2}>{item.summary}</Text>
        
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.viewButton}
            onPress={() => setSelectedCall(item)}
          >
            <Text style={styles.viewButtonText}>View Details</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.accent} />
          </TouchableOpacity>
        </View>
      </NeonCard>
    </Animated.View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  if (calls.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.headerTitle}>Call History</Text>
        <EmptyState
          icon="time"
          title="No calls yet"
          message="Your AI-assisted calls will appear here. Start your first call to see the magic happen."
          buttonText="Start New Call"
          onButtonPress={() => {}}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Call History</Text>
      <FlatList
        data={calls}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
      
      {selectedCall && (
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackground}
            onPress={() => setSelectedCall(null)}
          >
            <View style={styles.modalContent}>
              <NeonCard style={styles.modalCard}>
                <Text style={styles.modalTitle}>{selectedCall.title}</Text>
                <Text style={styles.modalDate}>
                  {new Date(selectedCall.date).toLocaleString()}
                </Text>
                
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Summary</Text>
                  <Text style={styles.sectionText}>{selectedCall.summary}</Text>
                </View>
                
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Transcript</Text>
                  <Text style={styles.sectionText}>{selectedCall.transcript}</Text>
                </View>
                
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>AI Suggestions Used</Text>
                  {selectedCall.suggestions.map((suggestion, idx) => (
                    <View key={idx} style={styles.suggestionItem}>
                      <Ionicons name="bulb" size={14} color={Colors.accent} />
                      <Text style={styles.suggestionItemText}>{suggestion}</Text>
                    </View>
                  ))}
                </View>
                
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setSelectedCall(null)}
                >
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </NeonCard>
            </View>
          </TouchableOpacity>
        </View>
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
  headerTitle: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.text,
    fontSize: 24,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  separator: {
    height: 12,
  },
  callCard: {
    marginBottom: 4,
  },
  callHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  callTitle: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.text,
    fontSize: 16,
    marginBottom: 4,
  },
  callDate: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.textMuted,
    fontSize: 12,
  },
  deleteButton: {
    padding: 8,
  },
  summary: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    paddingTop: 12,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewButtonText: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.accent,
    fontSize: 14,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    width: '100%',
    maxHeight: '80%',
  },
  modalCard: {
    width: '100%',
  },
  modalTitle: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.text,
    fontSize: 18,
    marginBottom: 4,
  },
  modalDate: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.textMuted,
    fontSize: 12,
    marginBottom: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.accent,
    fontSize: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sectionText: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  suggestionItemText: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.textMuted,
    fontSize: 13,
    flex: 1,
  },
  closeButton: {
    backgroundColor: Colors.card,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  closeButtonText: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.text,
    fontSize: 14,
  },
});