import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';

type Style = ViewStyle | TextStyle | ImageStyle;
type StyleMap = Record<string, Style>;

/**
 * Creates a StyleSheet from theme- or layout-dependent values.
 * Use with useMemo so styles are only rebuilt when inputs change.
 */
export function createThemedStyles<T extends StyleMap>(styles: T): T {
  return StyleSheet.create(styles);
}
