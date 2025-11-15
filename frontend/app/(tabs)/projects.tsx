import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, SafeAreaView } from 'react-native';
import { Project } from '@/types';

export default function ProjectsScreen() {
  // Placeholder hardcoded projects for now
  const projects: Project[] = [
    {
      id: 1,
      title: 'Sample Project 1',
      description: 'This is a placeholder project',
      created_at: new Date().toISOString(),
    },
    {
      id: 2,
      title: 'Sample Project 2',
      description: 'Another placeholder project',
      created_at: new Date().toISOString(),
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Projects</Text>
      <FlatList
        data={projects}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.projectItem}>
            <Text style={styles.projectTitle}>{item.title}</Text>
            {item.description && (
              <Text style={styles.projectDescription}>{item.description}</Text>
            )}
          </View>
        )}
      />
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    padding: 16,
  },
  projectItem: {
    backgroundColor: '#fff',
    padding: 16,
    marginVertical: 4,
    marginHorizontal: 16,
    borderRadius: 8,
  },
  projectTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  projectDescription: {
    fontSize: 14,
    color: '#666',
  },
});

