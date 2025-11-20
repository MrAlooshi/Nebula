import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, SafeAreaView } from 'react-native';
import { useState, useEffect } from 'react';
import { apiClient } from '@/api/client';
import { Task } from '@/types';
import TaskItem from '@/components/TaskItem';
import { Colors } from '@/constants/theme';

export default function TodayScreen() {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 1,
      title: 'First task',
      notes: 'This is a sample note for the second task.',
      priority: 'Medium',
      due_date: new Date().toLocaleDateString('en-GB'),
      project_id: 1,
      is_today: true,
      status: 'pending',
    },
    {
      id: 2,
      title: 'Second task',
      notes: 'This is a sample note for the second task.',
      priority: 'Medium',
      due_date: new Date().toLocaleDateString('en-GB'),
      project_id: 1,
      is_today: true,
      status: 'pending',
    },
  ]);

  useEffect(() => {
    // Fetch tasks from the backend API
    apiClient<Task[]>('/api/tasks')
      .then((data) => {
        setTasks(data);
      })
      .catch((error) => {
        console.error('Error fetching tasks:', error);
      });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Today</Text>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <TaskItem task={item} />}
        style={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No tasks for you</Text>
          </View>
        }
      />
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
    alignItems: 'center',
  },
  header: {
    fontSize: 60,
    fontWeight: 'bold',
    padding: 16,
    color: Colors.light.text,
    fontFamily: 'system-ui',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  list: {
    flex: 1,
    flexDirection: 'column',
    minWidth: '50%',
  },
});