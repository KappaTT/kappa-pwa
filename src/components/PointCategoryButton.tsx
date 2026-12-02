import React from 'react';
import { StyleSheet, TouchableOpacity, ActivityIndicator, StyleProp, TextStyle, ViewStyle } from 'react-native';

import { theme } from '@constants';
import Text from '@components/Text';

/**
 * A point category total (e.g. "Prof 3") that toggles the list of events behind it.
 */
const PointCategoryButton: React.FC<{
  label: string;
  value: React.ReactText;
  loading: boolean;
  selected: boolean;
  style?: StyleProp<ViewStyle>;
  valueStyle?: StyleProp<TextStyle>;
  onPress(): void;
}> = ({ label, value, loading, selected, style, valueStyle, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.container, style, selected && styles.containerSelected]}
      activeOpacity={0.6}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: selected }}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
      {loading ? (
        <ActivityIndicator style={styles.loader} color={theme.COLORS.DARK_GRAY} />
      ) : (
        <Text style={[styles.value, valueStyle]}>{value}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 4,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent'
  },
  containerSelected: {
    borderBottomColor: theme.COLORS.PRIMARY
  },
  label: {
    marginTop: 16,
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 13,
    textTransform: 'uppercase',
    color: theme.COLORS.GRAY
  },
  labelSelected: {
    color: theme.COLORS.PRIMARY
  },
  value: {
    marginTop: 4,
    fontFamily: 'OpenSans',
    fontSize: 15
  },
  loader: {
    alignSelf: 'flex-start'
  }
});

export default PointCategoryButton;
