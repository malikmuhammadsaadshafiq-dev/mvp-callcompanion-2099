import React from 'react';
import { View, StyleSheet } from 'react-native';

interface ClayCardProps {
  children: React.ReactNode;
  style?: any;
}

export const ClayCard: React.FC<ClayCardProps> = ({ children, style }) => {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
    borderTopWidth: 4,
    borderTopColor: 'rgba(255,255,255,0.4)',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
});