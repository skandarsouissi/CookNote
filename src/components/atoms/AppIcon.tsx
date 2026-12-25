import { StyleSheet, View } from 'react-native';

type Point = readonly [number, number];
type Stroke = readonly Point[];

const paths = {
  discover: [[[7, 14], [9, 9], [14, 6], [12, 11], [7, 14]]],
  recipes: [[[3, 4], [8, 3], [10, 5], [10, 17], [7, 15], [3, 16], [3, 4]], [[10, 5], [13, 3], [17, 4], [17, 16], [13, 15], [10, 17]]],
  shopping: [[[3, 7], [17, 7], [15, 17], [5, 17], [3, 7]], [[6, 7], [8, 3], [12, 3], [14, 7]]],
  journal: [[[5, 3], [16, 3], [16, 17], [5, 17], [5, 3]], [[3, 6], [7, 6]], [[3, 10], [7, 10]], [[3, 14], [7, 14]]],
  profile: [[[3, 18], [4, 15], [7, 12], [13, 12], [16, 15], [17, 18]]],
  search: [[[13, 13], [18, 18]]],
  clock: [[[10, 5], [10, 10], [14, 12]]],
  leaf: [[[3, 17], [5, 9], [10, 5], [17, 3], [16, 11], [12, 16], [7, 17], [3, 17]], [[3, 18], [12, 9]]],
  shuffle: [[[2, 5], [6, 5], [14, 15], [18, 15]], [[15, 12], [18, 15], [15, 18]], [[2, 15], [6, 15], [14, 5], [18, 5]], [[15, 2], [18, 5], [15, 8]]],
  heart: [[[10, 17], [3, 10], [2, 6], [5, 3], [8, 3], [10, 6], [12, 3], [15, 3], [18, 6], [17, 10], [10, 17]]],
  plus: [[[10, 3], [10, 17]], [[3, 10], [17, 10]]],
  back: [[[12, 4], [5, 10], [12, 16]], [[5, 10], [18, 10]]],
  filter: [[[3, 5], [17, 5]], [[3, 10], [17, 10]], [[3, 15], [17, 15]], [[7, 3], [7, 7]], [[13, 8], [13, 12]], [[8, 13], [8, 17]]],
} satisfies Record<string, readonly Stroke[]>;

export type AppIconName = keyof typeof paths;

const circles: Partial<Record<AppIconName, readonly [number, number, number]>> = {
  discover: [10, 10, 8],
  clock: [10, 10, 8],
  search: [9, 8.5, 5.5],
  profile: [10, 6, 4],
};

interface AppIconProps {
  name: AppIconName;
  color: string;
  size?: number;
}

export function AppIcon({ name, color, size = 24 }: AppIconProps) {
  const scale = size / 20;
  const circle = circles[name];
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}>
      {circle ? (
        <View style={{
          position: 'absolute',
          left: (circle[0] - circle[2]) * scale,
          top: (circle[1] - circle[2]) * scale,
          width: circle[2] * 2 * scale,
          height: circle[2] * 2 * scale,
          borderRadius: circle[2] * scale,
          borderWidth: 1.65 * scale,
          borderColor: color,
        }} />
      ) : null}
      {paths[name].flatMap((stroke, strokeIndex) =>
        stroke.slice(1).map((end, index) => {
          const start = stroke[index];
          if (!start) return null;
          const dx = (end[0] - start[0]) * scale;
          const dy = (end[1] - start[1]) * scale;
          const length = Math.sqrt(dx * dx + dy * dy);
          return (
            <View
              key={`${strokeIndex}-${index}`}
              style={[
                styles.stroke,
                {
                  backgroundColor: color,
                  width: length + scale,
                  height: 1.65 * scale,
                  left: (start[0] + end[0]) * scale / 2 - (length + scale) / 2,
                  top: (start[1] + end[1]) * scale / 2 - 0.825 * scale,
                  transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
                },
              ]}
            />
          );
        }),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stroke: { position: 'absolute', borderRadius: 4 },
});
