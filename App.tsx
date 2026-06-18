import { useEffect, useState } from 'react';
import {
  SafeAreaView,
  Text,
  View,
  Button,
  FlatList,
  StyleSheet,
  Pressable,
} from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const API_URL = 'http://localhost:3001';

const Stack = createNativeStackNavigator();

function HomeScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>ChessGabonAdminApp</Text>
      <Text style={styles.subtitle}>Application mobile de consultation</Text>

      <View style={styles.buttons}>
        <Button
          title="Voir les classements"
          onPress={() => navigation.navigate('Rankings')}
        />

        <Button
          title="Voir les membres"
          onPress={() => navigation.navigate('Members')}
        />
      </View>
    </SafeAreaView>
  );
}

function RankingsScreen({ navigation }: any) {
  const [rankings, setRankings] = useState<any[]>([]);
  const [title, setTitle] = useState('Classement général');

  async function loadRankings(url: string, newTitle: string) {
    const response = await fetch(url);
    const data = await response.json();

    setRankings(Array.isArray(data) ? data : []);
    setTitle(newTitle);
  }

  useEffect(() => {
    loadRankings(`${API_URL}/rankings`, 'Classement général');
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Classements</Text>
      <Text style={styles.subtitle}>{title}</Text>

      <View style={styles.buttons}>
        <Button
          title="Général"
          onPress={() =>
            loadRankings(`${API_URL}/rankings`, 'Classement général')
          }
        />

        <Button
          title="Blitz"
          onPress={() =>
            loadRankings(
              `${API_URL}/rankings?timeControl=BLITZ`,
              'Classement Blitz'
            )
          }
        />

        <Button
          title="Rapide"
          onPress={() =>
            loadRankings(
              `${API_URL}/rankings?timeControl=RAPID`,
              'Classement Rapide'
            )
          }
        />
      </View>

      <FlatList
        data={rankings}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => navigation.navigate('Member', { memberId: item.id })}
          >
            <Text style={styles.rank}>#{item.rank}</Text>

            <View>
              <Text style={styles.pseudo}>{item.pseudo}</Text>
              <Text>{item.fullName}</Text>
              <Text>
                {item.points} pts championnat · {item.tournaments} tournois
              </Text>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

function MembersScreen({ navigation }: any) {
  const [members, setMembers] = useState<any[]>([]);

  useEffect(() => {
    async function loadMembers() {
      const response = await fetch(`${API_URL}/members`);
      const data = await response.json();

      setMembers(Array.isArray(data) ? data : []);
    }

    loadMembers();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Liste des membres</Text>

      <FlatList
        data={members}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => navigation.navigate('Member', { memberId: item.id })}
          >
            <View>
              <Text style={styles.pseudo}>{item.pseudo}</Text>
              <Text>
                {item.firstName} {item.lastName}
              </Text>
              <Text>
                Lichess : {item.lichess || '-'} · Chess.com :{' '}
                {item.chesscom || '-'}
              </Text>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

function MemberScreen({ route }: any) {
  const { memberId } = route.params;

  const [details, setDetails] = useState<any>(null);

  useEffect(() => {
    async function loadMember() {
      const response = await fetch(`${API_URL}/members/${memberId}/results`);
      const data = await response.json();

      setDetails(data);
    }

    loadMember();
  }, []);

  if (!details) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Chargement...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{details.pseudo}</Text>

      <Text style={styles.subtitle}>
        {details.firstName} {details.lastName}
      </Text>

      <View style={styles.card}>
        <Text>Tournois joués : {details.tournamentsPlayed}</Text>
        <Text>Score total : {details.totalPoints}</Text>
        <Text>Lichess : {details.lichess || '-'}</Text>
        <Text>Chess.com : {details.chesscom || '-'}</Text>
      </View>

      <Text style={styles.sectionTitle}>Historique</Text>

      <FlatList
        data={details.results}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View>
              <Text style={styles.pseudo}>{item.tournament.name}</Text>
              <Text>{item.tournament.platform}</Text>
              <Text>{item.tournament.timeControl}</Text>
              <Text>Rang : {item.rank ?? '-'}</Text>
              <Text>Score : {item.points}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Accueil' }}
        />

        <Stack.Screen
          name="Rankings"
          component={RankingsScreen}
          options={{ title: 'Classements' }}
        />

        <Stack.Screen
          name="Members"
          component={MembersScreen}
          options={{ title: 'Membres' }}
        />

        <Stack.Screen
          name="Member"
          component={MemberScreen}
          options={{ title: 'Fiche joueur' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 20,
    marginBottom: 15,
  },
  buttons: {
    gap: 10,
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 15,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  rank: {
    fontSize: 18,
    fontWeight: 'bold',
    width: 45,
  },
  pseudo: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  card: {
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
  },
  sectionTitle: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: 'bold',
  },
});