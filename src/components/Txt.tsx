import React from 'react';
import { StyleProp, Text, TextProps, TextStyle } from 'react-native';
import { typography, TypographyVariant } from '@/theme';

/** Convenience text component bound to the typography scale. */
export function Txt({
  variant = 'body',
  color,
  style,
  children,
  ...rest
}: TextProps & {
  variant?: TypographyVariant;
  color?: string;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text {...rest} style={[typography[variant] as TextStyle, color ? { color } : null, style]}>
      {children}
    </Text>
  );
}
