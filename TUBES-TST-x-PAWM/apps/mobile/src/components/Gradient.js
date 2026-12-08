// Gradasi sederhana memakai react-native-svg (tanpa library tambahan)
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

let seq = 0;

export function LinearGradientBox({ from, to, style, horizontal, children }) {
  const id = `lg${(seq += 1)}`;
  return (
    <View style={style} pointerEvents={children ? 'box-none' : 'none'}>
      <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2={horizontal ? '1' : '0'} y2={horizontal ? '0' : '1'}>
            <Stop offset="0" stopColor={from} stopOpacity={1} />
            <Stop offset="1" stopColor={to} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      {children}
    </View>
  );
}

// Cahaya blencong (lampu wayang) di tengah panggung
export function GlowBox({ stops, cx = '50%', cy = '42%', r = '60%', style, children }) {
  const id = `rg${(seq += 1)}`;
  return (
    <View style={style} pointerEvents={children ? 'box-none' : 'none'}>
      <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
        <Defs>
          <RadialGradient id={id} cx={cx} cy={cy} r={r} fx={cx} fy={cy}>
            {stops.map(([o, c, a = 1]) => <Stop key={o} offset={String(o)} stopColor={c} stopOpacity={a} />)}
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      {children}
    </View>
  );
}
