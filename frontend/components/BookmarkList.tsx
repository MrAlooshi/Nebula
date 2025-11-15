import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Linking } from 'react-native';
import { apiClient } from '@/api/client';
import { Bookmark } from '@/types';

interface BookmarkListProps {
  taskId: number;
  items: Bookmark[];
  onBookmarkAdded: (bookmark: Bookmark) => void;
}

export default function BookmarkList({ taskId, items, onBookmarkAdded }: BookmarkListProps) {
  const [newBookmarkUrl, setNewBookmarkUrl] = useState('');

  const handleAddBookmark = async () => {
    if (!newBookmarkUrl.trim()) return;

    try {
      const newBookmark = await apiClient<Bookmark>(
        `/api/tasks/${taskId}/bookmarks`,
        {
          method: 'POST',
          body: JSON.stringify({ url: newBookmarkUrl }),
        }
      );
      onBookmarkAdded(newBookmark);
      setNewBookmarkUrl('');
    } catch (error) {
      console.error('Error adding bookmark:', error);
    }
  };

  const handleOpenUrl = (url: string) => {
    Linking.openURL(url).catch((err) => console.error('Error opening URL:', err));
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.bookmarkItem}
            onPress={() => handleOpenUrl(item.url)}
          >
            <Text style={styles.bookmarkTitle}>{item.title || item.url}</Text>
            {item.description && (
              <Text style={styles.bookmarkDescription}>{item.description}</Text>
            )}
            <Text style={styles.bookmarkUrl}>{item.url}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No bookmarks</Text>
        }
      />
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Paste URL here..."
          value={newBookmarkUrl}
          onChangeText={setNewBookmarkUrl}
          keyboardType="url"
          autoCapitalize="none"
          onSubmitEditing={handleAddBookmark}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAddBookmark}>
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
  bookmarkItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  bookmarkTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 4,
  },
  bookmarkDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  bookmarkUrl: {
    fontSize: 12,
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

