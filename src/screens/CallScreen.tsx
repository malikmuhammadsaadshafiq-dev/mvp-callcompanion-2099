import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInRight, useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { Colors } from '../constants/colors';
import { NeonCard } from '../components/NeonCard';
import { transcribeAudio, generateSuggestions, generateSummary } from '../api/ai';
import { saveCall } from '../utils/storage';
import { Call, Suggestion } from '../types';
import { v4 as uuidv4 } from 'uuid';

export default function CallScreen() {
  const navigation = useNavigation();
  const [isActive, setIsActive] = useState(true);
  const [duration, setDuration] = useState(0);
  const [transcript, setTranscript] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const pulseAnim = useSharedValue(1);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive) {
      interval = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
      
      pulseAnim.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 1000 }),
          withTiming(1, { duration: 1000 })
        ),
        -1,
        true
      );
    }
    return () => clearInterval(interval);
  }, [isActive]);

  useEffect(() => {
    if (isActive && duration % 5 === 0 && duration > 0) {
      simulateTranscription();
    }
  }, [duration, isActive]);

  useEffect(() => {
    if (transcript.length > 0 && transcript.length % 3 === 0) {
      fetchSuggestions();
    }
  }, [transcript]);

  const simulateTranscription = async () => {
    const text = await transcribeAudio('chunk');
    setTranscript(prev => [...prev, text]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const fetchSuggestions = async () => {
    setLoadingSuggestions(true);
    const context = transcript.slice(-3).join(' ');
    const newSuggestions = await generateSuggestions(context);
    setSuggestions(prev => [...newSuggestions.slice(0, 2), ...prev].slice(0, 4));
    setLoadingSuggestions(false);
  };

  const handleEndCall = async () => {
    setIsEnding(true);
    setIsActive(false);
    
    try {
      const fullTranscript = transcript.join(' ');
      const { summary, actionItems } = await generateSummary(fullTranscript);
      
      const call: Call = {
        id: uuidv4(),
        title: `Call ${new Date().toLocaleTimeString()}`,
        date: new Date().toISOString(),
        duration,
        transcript: fullTranscript,
        summary,
        suggestions: suggestions.map(s => s.text),
        status: 'completed'
      };
      
      await saveCall(call);
      Alert.alert('Call Ended', 'Summary saved successfully', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save call');
      setIsEnding(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnim.value }],
    opacity: 2 - pulseAnim.value,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.timerContainer}>
          <Text style={styles.timer}>{formatTime(duration)}</Text>
          <View style={styles.statusContainer}>
            <View style={styles.recordingDot} />
            <Text style={styles.statusText}>LIVE TRANSCRIPTION</Text>
          </View>
        </View>
        <Animated.View style={[styles.pulseRing, pulseStyle]} />
      </View>

      <View style={styles.content}>
        <View style={styles.transcriptSection}>
          <Text style={styles.sectionTitle}>Live Transcript</Text>
          <NeonCard style={styles.transcriptCard}>
            <ScrollView
              ref={scrollRef}
              style={styles.transcriptScroll}
              contentContainerStyle={styles.transcriptContent}
            >
              {transcript.length === 0 ? (
                <Text style={styles.placeholderText}>Listening...</Text>
              ) : (
                transcript.map((text, index) => (
                  <Animated.View key={index} entering={FadeIn}>
                    <Text style={styles.transcriptText}>{text}</Text>
                  </Animated.View>
                ))
              )}
            </ScrollView>
          </NeonCard>
        </View>

        <View style={styles.suggestionsSection}>
          <Text style={styles.sectionTitle}>AI Suggestions</Text>
          {loadingSuggestions && (
            <ActivityIndicator color={Colors.accent} style={styles.loader} />
          )}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionsScroll}>
            {suggestions.map((suggestion, index) => (
              <Animated.View key={suggestion.id} entering={FadeInRight.delay(index * 100)}>
                <NeonCard style={styles.suggestionCard}>
                  <View style={styles.confidenceBadge}>
                    <Text style={styles.confidenceText}>{Math.round(suggestion.confidence * 100)}%</Text>
                  </View>
                  <Text style={styles.suggestionText}>{suggestion.text}</Text>
                  <Text style={styles.suggestionContext}>{suggestion.context}</Text>
                </NeonCard>
              </Animated.View>
            ))}
          </ScrollView>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.endButton}
          onPress={handleEndCall}
          disabled={isEnding}
        >
          <LinearGradient
            colors={['#ef4444', '#dc2626']}
            style={styles.endButtonGradient}
          >
            {isEnding ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="call" size={24} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
                <Text style={styles.endButtonText}>End Call</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  timerContainer: {
    alignItems: 'center',
    zIndex: 2,
  },
  timer: {
    fontFamily: 'JetBrainsMono_700Bold',
    fontSize: 48,
    color: Colors.text,
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.danger,
  },
  statusText: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.textMuted,
    fontSize: 12,
    letterSpacing: 2,
  },
  pulseRing: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: Colors.accent,
    opacity: 0.3,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    gap: 16,
  },
  transcriptSection: {
    flex: 1.5,
  },
  sectionTitle: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.text,
    fontSize: 16,
    marginBottom: 12,
  },
  transcriptCard: {
    flex: 1,
    padding: 0,
    overflow: 'hidden',
  },
  transcriptScroll: {
    flex: 1,
    padding: 16,
  },
  transcriptContent: {
    gap: 12,
  },
  placeholderText: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  transcriptText: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.text,
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.9,
  },
  suggestionsSection: {
    flex: 1,
  },
  loader: {
    marginBottom: 12,
  },
  suggestionsScroll: {
    flexGrow: 0,
  },
  suggestionCard: {
    width: 280,
    marginRight: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.accent,
  },
  confidenceBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(6, 182, 212, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  confidenceText: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.accent,
    fontSize: 10,
  },
  suggestionText: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.text,
    fontSize: 14,
    marginBottom: 4,
    paddingRight: 40,
  },
  suggestionContext: {
    fontFamily: 'JetBrainsMono_400Regular',
    color: Colors.textMuted,
    fontSize: 11,
  },
  footer: {
    padding: 16,
    paddingBottom: 40,
  },
  endButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: Colors.danger,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 8,
  },
  endButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 8,
  },
  endButtonText: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: '#fff',
    fontSize: 18,
  },
});