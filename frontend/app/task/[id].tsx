import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { apiClient } from '@/api/client';
import { Task, SubTask, Bookmark, ChecklistItem, FileAttachment, Tag } from '@/types';
import PomodoroTimer from '@/components/PomodoroTimer';
import Checklist from '@/components/Checklist';
import BookmarkList from '@/components/BookmarkList';
import FileAttachmentList from '@/components/FileAttachmentList';
import TagList from '@/components/TagList';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchTask();
    }
  }, [id]);

  const fetchTask = async () => {
    try {
      const data = await apiClient<Task>(`/api/tasks/${id}`);
      setTask(data);
    } catch (error) {
      console.error('Error fetching task:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChecklistItemAdded = (item: ChecklistItem) => {
    if (task) {
      setTask({
        ...task,
        checklist_items: [...(task.checklist_items || []), item],
      });
    }
  };

  const handleBookmarkAdded = (bookmark: Bookmark) => {
    if (task) {
      setTask({
        ...task,
        bookmarks: [...(task.bookmarks || []), bookmark],
      });
    }
  };

  const handleFileAdded = (file: FileAttachment) => {
    if (task) {
      setTask({
        ...task,
        file_attachments: [...(task.file_attachments || []), file],
      });
    }
  };

  const handleTagAdded = (tag: Tag) => {
    if (task) {
      setTask({
        ...task,
        tags: [...(task.tags || []), tag],
      });
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Loading...</Text>
      </SafeAreaView>
    );
  }

  if (!task) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Task not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.content}>
          <Text style={styles.title}>{task.title}</Text>
          {task.description && (
            <Text style={styles.description}>{task.description}</Text>
          )}
          
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pomodoro Timer</Text>
            <PomodoroTimer taskId={task.id} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Checklist</Text>
            <Checklist
              taskId={task.id}
              items={task.checklist_items || []}
              onItemAdded={handleChecklistItemAdded}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bookmarks</Text>
            <BookmarkList
              taskId={task.id}
              items={task.bookmarks || []}
              onBookmarkAdded={handleBookmarkAdded}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>File Attachments</Text>
            <FileAttachmentList
              taskId={task.id}
              items={task.file_attachments || []}
              onFileAdded={handleFileAdded}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tags</Text>
            <TagList
              taskId={task.id}
              items={task.tags || []}
              onTagAdded={handleTagAdded}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Subtasks</Text>
            {task.subtasks && task.subtasks.length > 0 ? (
              task.subtasks.map((subtask) => (
                <View key={subtask.id} style={styles.subtaskItem}>
                  <Text style={styles.subtaskText}>
                    {subtask.completed ? '✓' : '○'} {subtask.title}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.placeholder}>No subtasks yet</Text>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.placeholder}>
              {task.description || 'No additional notes'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  placeholder: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  subtaskItem: {
    paddingVertical: 8,
    paddingLeft: 8,
  },
  subtaskText: {
    fontSize: 16,
    color: '#333',
  },
});

