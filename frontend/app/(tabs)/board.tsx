import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import { apiClient } from '@/api/client';
import { Task } from '@/types';
import TaskItem from '@/components/TaskItem';

const COLUMNS = [
  { key: 'pending', title: 'Todo' },
  { key: 'in_progress', title: 'In Progress' },
  { key: 'completed', title: 'Done' },
];

export default function BoardScreen() {
  const [todoTasks, setTodoTasks] = useState<Task[]>([]);
  const [inProgressTasks, setInProgressTasks] = useState<Task[]>([]);
  const [doneTasks, setDoneTasks] = useState<Task[]>([]);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const data = await apiClient<Task[]>('/api/tasks');
      // Separate tasks by status
      setTodoTasks(data.filter((task) => task.status === 'pending'));
      setInProgressTasks(data.filter((task) => task.status === 'in_progress'));
      setDoneTasks(data.filter((task) => task.status === 'completed'));
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const updateTaskStatus = async (taskId: number, newStatus: string) => {
    try {
      await apiClient(`/api/tasks/${taskId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ new_status: newStatus }),
      });
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const moveTask = async (task: Task, newStatus: string) => {
    if (task.status === newStatus) return;

    // Update task status in backend
    await updateTaskStatus(task.id, newStatus);

    // Remove from current array
    const removeFromArray = (arr: Task[], id: number) => arr.filter((t) => t.id !== id);
    const updatedTask = { ...task, status: newStatus };

    if (task.status === 'pending') {
      setTodoTasks(removeFromArray(todoTasks, task.id));
    } else if (task.status === 'in_progress') {
      setInProgressTasks(removeFromArray(inProgressTasks, task.id));
    } else if (task.status === 'completed') {
      setDoneTasks(removeFromArray(doneTasks, task.id));
    }

    // Add to new array
    if (newStatus === 'pending') {
      setTodoTasks([...todoTasks, updatedTask]);
    } else if (newStatus === 'in_progress') {
      setInProgressTasks([...inProgressTasks, updatedTask]);
    } else if (newStatus === 'completed') {
      setDoneTasks([...doneTasks, updatedTask]);
    }
  };

  const renderTaskWithActions = (task: Task, currentStatus: string) => {
    const getNextStatus = (status: string) => {
      if (status === 'pending') return 'in_progress';
      if (status === 'in_progress') return 'completed';
      return null;
    };

    const getPrevStatus = (status: string) => {
      if (status === 'completed') return 'in_progress';
      if (status === 'in_progress') return 'pending';
      return null;
    };

    const nextStatus = getNextStatus(currentStatus);
    const prevStatus = getPrevStatus(currentStatus);

    return (
      <View style={styles.taskWrapper}>
        <TaskItem task={task} />
        <View style={styles.taskActions}>
          {prevStatus && (
            <TouchableOpacity
              style={[styles.actionButton, styles.actionButtonLeft]}
              onPress={() => moveTask(task, prevStatus)}
            >
              <Text style={styles.actionButtonText}>←</Text>
            </TouchableOpacity>
          )}
          {nextStatus && (
            <TouchableOpacity
              style={[styles.actionButton, styles.actionButtonRight]}
              onPress={() => moveTask(task, nextStatus)}
            >
              <Text style={styles.actionButtonText}>→</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Kanban Board</Text>
      <View style={styles.columnsContainer}>
        <View style={styles.column}>
          <Text style={styles.columnTitle}>Todo</Text>
          <FlatList
            data={todoTasks}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => renderTaskWithActions(item, 'pending')}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No tasks</Text>
              </View>
            }
            style={styles.taskList}
          />
        </View>
        <View style={styles.column}>
          <Text style={styles.columnTitle}>In Progress</Text>
          <FlatList
            data={inProgressTasks}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => renderTaskWithActions(item, 'in_progress')}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No tasks</Text>
              </View>
            }
            style={styles.taskList}
          />
        </View>
        <View style={styles.column}>
          <Text style={styles.columnTitle}>Done</Text>
          <FlatList
            data={doneTasks}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => renderTaskWithActions(item, 'completed')}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No tasks</Text>
              </View>
            }
            style={styles.taskList}
          />
        </View>
      </View>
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
  columnsContainer: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 8,
  },
  column: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: '#e5e5e5',
    borderRadius: 8,
    padding: 8,
  },
  columnTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  taskWrapper: {
    marginVertical: 4,
    position: 'relative',
  },
  taskActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#f0f0f0',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: '#007AFF',
  },
  actionButtonLeft: {
    marginRight: 'auto',
  },
  actionButtonRight: {
    marginLeft: 'auto',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  taskList: {
    flex: 1,
  },
  emptyContainer: {
    padding: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
});

