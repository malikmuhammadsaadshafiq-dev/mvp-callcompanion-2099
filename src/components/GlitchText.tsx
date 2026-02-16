import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { Colors } from '../constants/colors';

interface GlitchTextProps {
  text: string;
  style?: any;
}

export const GlitchText: React.FC<GlitchTextProps> = ({ text, style }) => {
  const offset = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    offset.value = withRepeat(
      withSequence(
        withTiming(2, { duration: 50 }),
        withTiming(-2, { duration: 50 }),
        withTiming(0, { duration: 50 }),
        withTiming(0, { duration: 2000 })
      ),
      -1,
      true
    );

    opacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 100 }),
        withTiming(1, { duration: 100 }),
        withTiming(1, { duration: 3000 })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={styles.container}>
      <Animated.Text style={[styles.text, style, animatedStyle]}>
        {text}
      </Animated.Text>
      <Text style={[styles.shadow, style, { position: 'absolute', opacity: 0.3, color: Colors.accentPink }]}>
        {text}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  text: {
    fontFamily: 'JetBrainsMono_700Bold',
    color: Colors.text,
    fontSize: 24,
  },
  shadow: {
    fontFamily: 'JetBrainsMono_700Bold',
    fontSize: 24,
  },
});