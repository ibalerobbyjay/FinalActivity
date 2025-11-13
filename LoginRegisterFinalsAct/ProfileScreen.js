import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  TextInput,
  Alert,
  FlatList
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { getUserPosts, createPost, updateUserProfile } from './db';

const ProfileScreen = ({ route, navigation }) => {
  const { user } = route.params;
  const [posts, setPosts] = useState([]);
  const [showAddPost, setShowAddPost] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUser, setCurrentUser] = useState(user); // Add this state

  // Load user's posts
  const loadPosts = async () => {
    try {
      const userPosts = await getUserPosts(user.id);
      setPosts(userPosts);
    } catch (error) {
      console.log('Error loading posts:', error);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  // Update user data when returning from EditProfile
  useEffect(() => {
    if (route.params?.updatedUser) {
      setCurrentUser(route.params.updatedUser);
    }
  }, [route.params?.updatedUser]);

  // Add a new post with image
  const handleAddPost = async () => {
    if (!newPostContent.trim()) {
      Alert.alert('Error', 'Please enter some content for your post');
      return;
    }

    try {
      await createPost(currentUser.id, newPostContent, selectedImage);
      setNewPostContent('');
      setSelectedImage(null);
      setShowAddPost(false);
      await loadPosts(); // Reload posts
      Alert.alert('Success', 'Post created successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to create post');
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Render each post item
  const renderPostItem = ({ item }) => (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <Image
          source={currentUser.profile_picture ? { uri: currentUser.profile_picture } : { uri: 'https://via.placeholder.com/120x120/007AFF/FFFFFF?text=Profile' }}
          style={styles.postProfilePic}
        />
        <View>
          <Text style={styles.postUserName}>{currentUser.name}</Text>
          <Text style={styles.postDate}>{formatDate(item.created_at)}</Text>
        </View>
      </View>
      <Text style={styles.postContent}>{item.content}</Text>
      {item.image && (
        <Image source={{ uri: item.image }} style={styles.postImage} />
      )}
      <View style={styles.postActions}>
        <TouchableOpacity style={styles.postAction}>
          <Text style={styles.postActionText}>Like</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.postAction}
          onPress={() => navigation.navigate('Comments', { post: item, user: currentUser })}
        >
          <Text style={styles.postActionText}>Comment</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.postAction}>
          <Text style={styles.postActionText}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Pick image for post
  const pickImageForPost = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'We need camera roll permissions to add images!');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header with Messenger Icon */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity 
          style={styles.messengerButton}
          onPress={() => navigation.navigate('Messenger', { user: currentUser })}
        >
          <Text style={styles.messengerIcon}>💬</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Cover Photo */}
        <View style={styles.coverPhotoContainer}>
          <Image
            source={currentUser.cover_photo ? { uri: currentUser.cover_photo } : { uri: 'https://via.placeholder.com/400x200/1877f2/FFFFFF?text=Cover+Photo' }}
            style={styles.coverPhoto}
          />
          <TouchableOpacity 
            style={styles.editCoverButton}
            onPress={() => navigation.navigate('EditProfile', { 
              user: currentUser, 
              onProfileUpdate: (updatedUser) => {
                setCurrentUser(updatedUser);
                loadPosts();
              }
            })}
          >
            <Text style={styles.editCoverText}>Edit Cover</Text>
          </TouchableOpacity>
        </View>

        {/* Profile Info */}
        <View style={styles.profileInfo}>
          <Image
            source={currentUser.profile_picture ? { uri: currentUser.profile_picture } : { uri: 'https://via.placeholder.com/120x120/007AFF/FFFFFF?text=Profile' }}
            style={styles.profilePicture}
          />
          <Text style={styles.userName}>{currentUser.name}</Text>
          <Text style={styles.userEmail}>{currentUser.email}</Text>
          {currentUser.bio && <Text style={styles.userBio}>{currentUser.bio}</Text>}
          {currentUser.location && <Text style={styles.userLocation}>📍 {currentUser.location}</Text>}
          
          <View style={styles.profileStats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{posts.length}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>150</Text>
              <Text style={styles.statLabel}>Friends</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.addPostButton}
              onPress={() => setShowAddPost(true)}
            >
              <Text style={styles.addPostButtonText}>+ Add Post</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.editProfileButton}
              onPress={() => navigation.navigate('EditProfile', { 
                user: currentUser, 
                onProfileUpdate: (updatedUser) => {
                  setCurrentUser(updatedUser);
                  loadPosts();
                }
              })}
            >
              <Text style={styles.editProfileButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Add Post Input */}
        {showAddPost && (
          <View style={styles.addPostContainer}>
            <TextInput
              style={styles.postInput}
              placeholder="What's on your mind?"
              value={newPostContent}
              onChangeText={setNewPostContent}
              multiline
              numberOfLines={4}
            />
            
            {/* Selected Image Preview */}
            {selectedImage && (
              <View style={styles.imagePreviewContainer}>
                <Image source={{ uri: selectedImage }} style={styles.imagePreview} />
                <TouchableOpacity 
                  style={styles.removeImageButton}
                  onPress={() => setSelectedImage(null)}
                >
                  <Text style={styles.removeImageText}>✕</Text>
                </TouchableOpacity>
              </View>
            )}
            
            {/* Add Image Button */}
            <TouchableOpacity 
              style={styles.addImageButton}
              onPress={pickImageForPost}
            >
              <Text style={styles.addImageText}>📷 Add Image</Text>
            </TouchableOpacity>
            
            <View style={styles.postActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => {
                setShowAddPost(false);
                setSelectedImage(null);
                setNewPostContent('');
              }}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleAddPost}>
                <Text style={styles.submitButtonText}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Posts Feed */}
        <View style={styles.postsSection}>
          <Text style={styles.postsTitle}>Your Posts</Text>
          {posts.length === 0 ? (
            <View style={styles.noPosts}>
              <Text style={styles.noPostsText}>No posts yet. Create your first post!</Text>
            </View>
          ) : (
            <FlatList
              data={posts}
              renderItem={renderPostItem}
              keyExtractor={item => item.id.toString()}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>
    </View>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  messengerButton: {
    padding: 8,
  },
  messengerIcon: {
    fontSize: 24,
  },
  scrollView: {
    flex: 1,
  },
  coverPhotoContainer: {
    position: 'relative',
    height: 200,
  },
  coverPhoto: {
    width: '100%',
    height: '100%',
    backgroundColor: '#ddd',
  },
  editCoverButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 8,
    borderRadius: 5,
  },
  editCoverText: {
    color: 'white',
    fontSize: 12,
  },
  profileInfo: {
    backgroundColor: 'white',
    padding: 20,
    alignItems: 'center',
  },
  profilePicture: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: 'white',
    marginTop: -60,
    backgroundColor: '#ddd',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
    color: '#333',
  },
  userEmail: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  userBio: {
    fontSize: 16,
    color: '#333',
    marginTop: 10,
    textAlign: 'center',
  },
  userLocation: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  profileStats: {
    flexDirection: 'row',
    marginTop: 20,
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    marginHorizontal: 20,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  addPostButton: {
    backgroundColor: '#1877f2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  addPostButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  editProfileButton: {
    backgroundColor: '#e4e6eb',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  editProfileButtonText: {
    color: '#333',
    fontWeight: 'bold',
  },
  addPostContainer: {
    backgroundColor: 'white',
    margin: 10,
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  postInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  imagePreviewContainer: {
    position: 'relative',
    marginVertical: 10,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImageText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
    gap: 10,
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#e4e6eb',
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: 'bold',
  },
  submitButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#1877f2',
  },
  submitButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  postsSection: {
    backgroundColor: 'white',
    marginTop: 10,
    padding: 15,
  },
  postsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  noPosts: {
    alignItems: 'center',
    padding: 40,
  },
  noPostsText: {
    color: '#666',
    fontSize: 16,
  },
  postCard: {
    backgroundColor: 'white',
    marginBottom: 10,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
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
    marginBottom: 10,
  },
  postImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 10,
  },
  postActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 10,
  },
  postAction: {
    flex: 1,
    alignItems: 'center',
    padding: 8,
  },
  postActionText: {
    color: '#666',
    fontWeight: 'bold',
  },
  addImageButton: {
    backgroundColor: '#e4e6eb',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  addImageText: {
    color: '#333',
    fontWeight: 'bold',
    fontSize: 14,
  },  
});

export default ProfileScreen;