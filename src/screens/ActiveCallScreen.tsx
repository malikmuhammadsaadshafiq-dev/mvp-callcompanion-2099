import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInRight, FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { ClayCard } from '../components/ClayCard';
import { getSuggestions } from '../api/ai';
import { Call } from '../types';
import { getCalls, saveCalls } from '../utils/storage';

export const ActiveCallScreen: React.FC = () => {
  const navigation = useNavigation();
  const [timer, setTimer] = useState(0);
  const [transcript, setTranscript] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [currentCall, setCurrentCall] = useState<Call | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    const newCall: Call = {
      id: Date.now().toString(),
      title: 'Impromptu Call',
      contactName: 'Unknown Caller',
      date: new Date().toISOString(),
      duration: 0,
      status: 'active',
      transcript: [],
    };
    setCurrentCall(newCall);
    
    loadSuggestions();

    const interval = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);

    const transcriptInterval = setInterval(() => {
      const phrases = [
        "Hi, thanks for taking the call...",
        "I'm looking for a solution that can help our team collaborate better remotely.",
        "Budget is a bit tight this quarter, but we see the value.",
        "Could you send over a proposal by end of week?"
      ];
      const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
      setTranscript(prev => [...prev, randomPhrase]);
      
      if (Math.random() > 0.7) {
        loadSuggestions();
      }
    }, 5000);

    return () => {
      clearInterval(interval);
      clearInterval(transcriptInterval);
    };
  }, []);

  const loadSuggestions = async () => {
    const newSuggestions = await getSuggestions("remote work collaboration");
    setSuggestions(newSuggestions);
  };

  const handleEndCall = async () => {
    if (!currentCall) return;
    
    Alert.alert(
      "End Call",
      "Are you sure you want to end this call?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "End", 
          style: "destructive",
          onPress: async () => {
            const completedCall: Call = {
              ...currentCall,
              status: 'completed',
              duration: timer,
              transcript: transcript,
              summary: "Discussed remote collaboration needs and budget constraints. Client requested proposal by Friday.",
              keyPoints: ["Budget concerns", "Friday deadline", "Team of 12"],
            };
            
            const existingCalls = await getCalls();
            await saveCalls([completedCall, ...existingCalls]);
            navigation.goBack();
          }
        }
      ]
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <LinearGradient colors={['#dbeafe', '#eef2ff', '#f3e8ff']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color="#1f2937" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.timer}>{formatTime(timer)}</Text>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView 
        ref={scrollViewRef}
        style={styles.content}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        <Text style={styles.sectionTitle}>AI Suggestions</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionsScroll}>
          {suggestions.map((suggestion, index) => (
            <Animated.View key={index} entering={FadeInRight.delay(index * 100)}>
              <ClayCard style={styles.suggestionCard}>
                <Ionicons name="bulb" size={20} color="#818cf8" style={styles.suggestionIcon} />
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </ClayCard>
            </Animated.View>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Transcript</Text>
        <ClayCard style={styles.transcriptCard}>
          {transcript.length === 0 ? (
            <Text style={styles.emptyTranscript}>Listening...</Text>
          ) : (
            transcript.map((line, index) => (
              <Animated.View key={index} entering={FadeInUp.delay(index * 50)}>
                <View style={styles.transcriptLine}>
                  <Text style={styles.transcriptText}>{line}</Text>
                </View>
              </Animated.View>
            ))
          )}
        </ClayCard>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.endCallButton} onPress={handleEndCall}>
          <LinearGradient colors={['#ef4444', '#dc2626']} style={styles.endCallGradient}>
            <Ionicons name="call" size={32} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
            <Text style={styles.endCallText}>End Call</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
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
  headerCenter: { alignItems: 'center' },
  timer: { fontSize: 48, color: '#1f2937', fontFamily: 'Outfit_700Bold' },
  liveIndicator: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ef4444', marginRight: 6 },
  liveText: { color: '#ef4444', fontFamily: 'Outfit_600SemiBold', fontSize: 12 },
  content: { flex: 1, padding: 16 },
  sectionTitle: { fontSize: 18, color: '#1f2937', fontFamily: 'Outfit_600SemiBold', marginBottom: 12, marginTop: 8 },
  suggestionsScroll: { marginHorizontal: -16, paddingHorizontal: 16 },
  suggestionCard: { width: 280, marginRight: 12, flexDirection: 'row', alignItems: 'flex-start' },
  suggestionIcon: { marginRight: 8, marginTop: 2 },
  suggestionText: { flex: 1, fontSize: 14, color: '#374151', fontFamily: 'Outfit_400Regular', lineHeight: 20 },
  transcriptCard: { minHeight: 200 },
  emptyTranscript: { color: '#9ca3af', fontFamily: 'Outfit_400Regular', textAlign: 'center', marginTop: 80 },
  transcriptLine: { marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  transcriptText: { fontSize: 15, color: '#1f2937', fontFamily: 'Outfit_400Regular', lineHeight: 22 },
  footer: { padding: 24, paddingBottom: 40 },
  endCallButton: { borderRadius: 24, overflow: 'hidden' },
  endCallGradient: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 16,
    shadowColor: '#dc2626',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  endCallText: { color: '#fff', fontFamily: 'Outfit_600SemiBold', fontSize: 18, marginLeft: 8 },
});