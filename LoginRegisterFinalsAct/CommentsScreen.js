import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { getPostComments, addComment } from './db';

const CommentsScreen = ({ route, navigation }) => {
  const { post, user } = route.params;
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  // Load comments for this post
  const loadComments = async () => {
    try {
      const postComments = await getPostComments(post.id);
      setComments(postComments);
    } catch (error) {
      console.log('Error loading comments:', error);
      Alert.alert('Error', 'Failed to load comments');
    }
  };

  useEffect(() => {
    loadComments();
  }, []);

  // Add a new comment
  const handleAddComment = async () => {
    if (!newComment.trim()) {
      Alert.alert('Error', 'Please enter a comment');
      return;
    }

    setLoading(true);
    try {
      await addComment(post.id, user.id, newComment);
      setNewComment('');
      await loadComments(); // Reload comments
    } catch (error) {
      Alert.alert('Error', 'Failed to add comment');
    } finally {
      setLoading(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffMinutes < 1) return 'Now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  // Render each comment
  const renderCommentItem = ({ item }) => (
    <View style={styles.commentItem}>
      <Image
        source={{ uri: item.profile_picture || 'https://via.placeholder.com/40x40/34C759/FFFFFF?text=U' }}
        style={styles.commentProfilePic}
        defaultSource={{ uri: 'https://via.placeholder.com/40x40/34C759/FFFFFF?text=U' }}
      />
      <View style={styles.commentContent}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentUserName}>{item.name}</Text>
          <Text style={styles.commentDate}>{formatDate(item.created_at)}</Text>
        </View>
        <Text style={styles.commentText}>{item.content}</Text>
        <TouchableOpacity style={styles.replyButton}>
          <Text style={styles.replyText}>Reply</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Comments</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Post Preview */}
      <View style={styles.postPreview}>
        <View style={styles.postHeader}>
          <Image
            source={{ uri: user.profile_picture || 'https://via.placeholder.com/40x40/34C759/FFFFFF?text=U' }}
            style={styles.postProfilePic}
            defaultSource={{ uri: 'https://via.placeholder.com/40x40/34C759/FFFFFF?text=U' }}
          />
          <View style={styles.postUserInfo}>
            <Text style={styles.postUserName}>{user.name}</Text>
            <Text style={styles.postDate}>{formatDate(post.created_at)}</Text>
          </View>
        </View>
        <Text style={styles.postContent}>{post.content}</Text>
      </View>

      {/* Comments List */}
      <FlatList
        data={comments}
        renderItem={renderCommentItem}
        keyExtractor={item => item.id.toString()}
        style={styles.commentsList}
        contentContainerStyle={styles.commentsContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No comments yet</Text>
            <Text style={styles.emptyStateSubtext}>Be the first to comment!</Text>
          </View>
        }
      />

      {/* Add Comment Input */}
      <View style={styles.addCommentContainer}>
        <TextInput
          style={styles.commentInput}
          placeholder="Write a comment..."
          placeholderTextColor="#666"
          value={newComment}
          onChangeText={setNewComment}
          multiline
          maxLength={500}
          editable={!loading}
        />
        <TouchableOpacity 
          style={[styles.sendButton, (!newComment.trim() || loading) && styles.sendButtonDisabled]} 
          onPress={handleAddComment}
          disabled={!newComment.trim() || loading}
        >
          <Text style={styles.sendButtonText}>
            {loading ? '...' : 'Post'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    paddingTop: Platform.OS === 'ios' ? 50 : 15,
    backgroundColor: '#1E1E1E',
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  backButton: {
    color: '#34C759',
    fontSize: 16,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 60,
  },
  postPreview: {
    backgroundColor: '#1E1E1E',
    padding: 15,
    marginBottom: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  postProfilePic: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: '#2C2C2E',
  },
  postUserInfo: {
    flex: 1,
  },
  postUserName: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 2,
  },
  postDate: {
    color: '#666',
    fontSize: 12,
  },
  postContent: {
    fontSize: 16,
    lineHeight: 22,
    color: '#FFFFFF',
  },
  commentsList: {
    flex: 1,
    backgroundColor: '#121212',
  },
  commentsContent: {
    paddingBottom: 10,
  },
  commentItem: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#1E1E1E',
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  commentProfilePic: {
    width: 35,
    height: 35,
    borderRadius: 18,
    marginRight: 12,
    backgroundColor: '#2C2C2E',
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  commentUserName: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#FFFFFF',
  },
  commentDate: {
    color: '#666',
    fontSize: 11,
  },
  commentText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
    color: '#FFFFFF',
  },
  replyButton: {
    alignSelf: 'flex-start',
  },
  replyText: {
    color: '#34C759',
    fontSize: 12,
    fontWeight: 'bold',
  },
  addCommentContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#1E1E1E',
    borderTopWidth: 1,
    borderTopColor: '#2C2C2E',
    alignItems: 'flex-end',
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#2C2C2E',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginRight: 10,
    maxHeight: 100,
    textAlignVertical: 'center',
    backgroundColor: '#2C2C2E',
    color: '#FFFFFF',
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: '#34C759',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    minWidth: 60,
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#2C2C2E',
  },
  sendButtonText: {
    color: '#121212',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    paddingHorizontal: 20,
  },
  emptyStateText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default CommentsScreen;