import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Link } from 'expo-router';
import { Task } from '@/types';

interface TaskItemProps {
  task: Task;
}

export default function TaskItem({ task }: TaskItemProps) {
  const [isComplete, setIsComplete] = useState(false);

  const handleToggleComplete = () => {
    setIsComplete(!isComplete);
  };

  return (
    <View style={styles.container}>
      <Pressable
        style={[styles.completeButton, isComplete && styles.completeButtonActive]}
        onPress={handleToggleComplete}
      >
        <Text style={styles.checkmark}>{isComplete ? '✓' : ''}</Text>
      </Pressable>

      <Link
        href={{
          pathname: '/task/[id]',
          params: { id: task.id.toString() },
        }}
        asChild
        style={{ width: '90%' }}
      >
        <Pressable>
          <Text style={styles.title}>{task.title}</Text>
          <View style={{flex:1, flexDirection: 'row', justifyContent: 'space-between'}}>
            <Text>{task.due_date}</Text>
            <Text>{task.priority}</Text>
          </View>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  completeButton: {
    width: 20,
    height: 20,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  completeButtonActive: {
    backgroundColor: '#4caf50',
  },
  checkmark: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
  },
});

