import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { apiClient } from '@/api/client';
import { Tag } from '@/types';

interface TagListProps {
  taskId: number;
  items: Tag[];
  onTagAdded: (tag: Tag) => void;
}

export default function TagList({ taskId, items, onTagAdded }: TagListProps) {
  const [newTagName, setNewTagName] = useState('');

  const handleAddTag = async () => {
    if (!newTagName.trim()) return;

    try {
      const newTag = await apiClient<Tag>(`/api/tasks/${taskId}/tags`, {
        method: 'POST',
        body: JSON.stringify({ name: newTagName.trim() }),
      });
      onTagAdded(newTag);
      setNewTagName('');
    } catch (error) {
      console.error('Error adding tag:', error);
    }
  };

  const getTagColor = (tag: Tag) => {
    // Use tag color if available, otherwise generate a color based on name
    if (tag.color) return tag.color;
    
    // Simple hash-based color generation
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE'];
    const hash = tag.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={[styles.tagPill, { backgroundColor: getTagColor(item) }]}>
            <Text style={styles.tagText}>{item.name}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No tags</Text>
        }
        contentContainerStyle={styles.tagList}
      />
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Add tag..."
          value={newTagName}
          onChangeText={setNewTagName}
          onSubmitEditing={handleAddTag}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAddTag}>
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
  },
  tagList: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  tagPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
    fontSize: 14,
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});

