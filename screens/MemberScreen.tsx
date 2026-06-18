import { View, Text } from 'react-native';

export default function MemberScreen({ route }: any) {
  const { member } = route.params;

  return (
    <View style={{ padding: 20 }}>
      <Text
        style={{
          fontSize: 28,
          fontWeight: 'bold',
        }}
      >
        {member.pseudo}
      </Text>

      <Text>
        {member.fullName}
      </Text>

      <Text>
        {member.points} points championnat
      </Text>

      <Text>
        {member.tournaments} tournois joués
      </Text>
    </View>
  );
}