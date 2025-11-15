import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, SafeAreaView, TextInput, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import { apiClient } from '@/api/client';
import { ReviewNote } from '@/types';

export default function ReviewScreen() {
  const [reviews, setReviews] = useState<ReviewNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const data = await apiClient<ReviewNote[]>('/api/reviews');
      setReviews(data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveReview = async () => {
    if (!reviewTitle.trim() && !reviewContent.trim()) return;

    const title = reviewTitle.trim() || `Review - ${new Date().toLocaleDateString()}`;

    try {
      const newReview = await apiClient<ReviewNote>('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({
          title,
          content: reviewContent || undefined,
          review_date: new Date().toISOString(),
        }),
      });
      setReviews([newReview, ...reviews]);
      setReviewTitle('');
      setReviewContent('');
    } catch (error) {
      console.error('Error saving review:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Daily Review</Text>

      <View style={styles.inputSection}>
        <TextInput
          style={styles.titleInput}
          placeholder="Review title (optional)"
          value={reviewTitle}
          onChangeText={setReviewTitle}
        />
        <TextInput
          style={styles.contentInput}
          placeholder="Write your daily review here..."
          value={reviewContent}
          onChangeText={setReviewContent}
          multiline
          textAlignVertical="top"
        />
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveReview}>
          <Text style={styles.saveButtonText}>Save Today's Review</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.pastReviewsSection}>
        <Text style={styles.sectionTitle}>Past Reviews</Text>
        {loading ? (
          <Text>Loading...</Text>
        ) : (
          <FlatList
            data={reviews}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.reviewItem}>
                <Text style={styles.reviewTitle}>{item.title}</Text>
                <Text style={styles.reviewDate}>
                  {new Date(item.review_date).toLocaleDateString()}
                </Text>
                {item.content && (
                  <Text style={styles.reviewContent}>{item.content}</Text>
                )}
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No past reviews</Text>
              </View>
            }
          />
        )}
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
  inputSection: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  titleInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  contentInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    height: 200,
    marginBottom: 12,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  pastReviewsSection: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  reviewItem: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
  },
  reviewTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  reviewDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  reviewContent: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
});

