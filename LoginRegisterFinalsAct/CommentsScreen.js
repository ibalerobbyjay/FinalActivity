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
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Render each comment
  const renderCommentItem = ({ item }) => (
    <View style={styles.commentItem}>
      <Image
        source={{ uri: item.profile_picture || 'https://via.placeholder.com/40x40/007AFF/FFFFFF?text=U' }}
        style={styles.commentProfilePic}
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
            source={{ uri: user.profile_picture || 'https://via.placeholder.com/40x40/007AFF/FFFFFF?text=U' }}
            style={styles.postProfilePic}
          />
          <View>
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
      />

      {/* Add Comment Input */}
      <View style={styles.addCommentContainer}>
        <TextInput
          style={styles.commentInput}
          placeholder="Write a comment..."
          value={newComment}
          onChangeText={setNewComment}
          multiline
        />
        <TouchableOpacity 
          style={[styles.sendButton, (!newComment.trim() || loading) && styles.sendButtonDisabled]} 
          onPress={handleAddComment}
          disabled={!newComment.trim() || loading}
        >
          <Text style={styles.sendButtonText}>Post</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  backButton: {
    color: '#1877f2',
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 60,
  },
  postPreview: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  postProfilePic: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: '#ddd',
  },
  postUserName: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  postDate: {
    color: '#666',
    fontSize: 12,
  },
  postContent: {
    fontSize: 16,
    lineHeight: 20,
  },
  commentsList: {
    flex: 1,
  },
  commentsContent: {
    paddingBottom: 10,
  },
  commentItem: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  commentProfilePic: {
    width: 35,
    height: 35,
    borderRadius: 18,
    marginRight: 10,
    backgroundColor: '#ddd',
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  commentUserName: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  commentDate: {
    color: '#666',
    fontSize: 11,
  },
  commentText: {
    fontSize: 14,
    lineHeight: 18,
    marginBottom: 5,
  },
  replyButton: {
    alignSelf: 'flex-start',
  },
  replyText: {
    color: '#1877f2',
    fontSize: 12,
    fontWeight: 'bold',
  },
  addCommentContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    alignItems: 'flex-end',
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
    textAlignVertical: 'center',
  },
  sendButton: {
    backgroundColor: '#1877f2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default CommentsScreen;