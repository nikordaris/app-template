import type { ComponentType } from 'react';
import { useRef } from 'react';
import { Image, Text, View } from 'react-native';

const id = <T,>(value: T) => value;

export type SharedValue<T> = { value: T };

export function useSharedValue<T>(init: T): SharedValue<T> {
  const ref = useRef<SharedValue<T>>({ value: init });
  return ref.current;
}

export function useAnimatedStyle<T>(factory: () => T): T {
  return factory();
}

export function withSpring<T>(
  toValue: T,
  _config?: unknown,
  callback?: (finished: boolean) => void,
): T {
  callback?.(true);
  return toValue;
}

export function withTiming<T>(
  toValue: T,
  _config?: unknown,
  callback?: (finished: boolean) => void,
): T {
  callback?.(true);
  return toValue;
}

export const withRepeat = id;
export const withSequence = (...values: unknown[]) => values[values.length - 1];

export function interpolate(
  value: number,
  inputRange: readonly number[],
  outputRange: readonly number[],
): number {
  const inMin = inputRange[0] ?? 0;
  const inMax = inputRange[inputRange.length - 1] ?? inMin;
  const outMin = outputRange[0] ?? value;
  const outMax = outputRange[outputRange.length - 1] ?? outMin;
  if (inMax === inMin) return outMin;
  if (value <= inMin) return outMin;
  if (value >= inMax) return outMax;
  const t = (value - inMin) / (inMax - inMin);
  return outMin + t * (outMax - outMin);
}

export const runOnJS = <T extends (...args: never[]) => unknown>(fn: T) => fn;

export const Easing = {
  linear: id,
  ease: id,
  in: id,
  out: id,
  inOut: (fn: (t: number) => number) => fn,
};

function createAnimatedComponent<P>(Component: ComponentType<P>) {
  return Component;
}

const Animated = {
  View,
  Text,
  Image,
  ScrollView: View,
  createAnimatedComponent,
};

export default Animated;
