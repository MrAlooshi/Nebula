import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { apiClient } from '@/api/client';
import { ChecklistItem } from '@/types';

interface ChecklistProps {
  taskId: number;
  items: ChecklistItem[];
  onItemAdded: (item: ChecklistItem) => void;
}

export default function Checklist({ taskId, items, onItemAdded }: ChecklistProps) {
  const [newItemText, setNewItemText] = useState('');

  const handleAddItem = async () => {
    if (!newItemText.trim()) return;

    try {
      const newItem = await apiClient<ChecklistItem>(
        `/api/tasks/${taskId}/checklist-items`,
        {
          method: 'POST',
          body: JSON.stringify({ text: newItemText }),
        }
      );
      onItemAdded(newItem);
      setNewItemText('');
    } catch (error) {
      console.error('Error adding checklist item:', error);
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={[styles.checkbox, item.checked && styles.checked]}>
              {item.checked ? '✓' : '○'}
            </Text>
            <Text style={[styles.itemText, item.checked && styles.itemTextChecked]}>
              {item.text}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No checklist items</Text>
        }
      />
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Add checklist item..."
          value={newItemText}
          onChangeText={setNewItemText}
          onSubmitEditing={handleAddItem}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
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
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  checkbox: {
    fontSize: 20,
    marginRight: 12,
    color: '#666',
  },
  checked: {
    color: '#007AFF',
  },
  itemText: {
    fontSize: 16,
    flex: 1,
  },
  itemTextChecked: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    paddingVertical: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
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

