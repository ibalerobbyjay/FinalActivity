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
  FlatList,
  Modal,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { getUserPosts, createPost, deletePost } from './db';

// Import your actual photo - make sure to add this file to your project
// Replace './assets/my-photo.jpg' with the actual path to your photo
const myPhoto = require('./assets/adaptive-icon.jpg');

const ProfileScreen = ({ route, navigation }) => {
  const { user } = route.params;
  const [posts, setPosts] = useState([]);
  const [showAddPost, setShowAddPost] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentUser, setCurrentUser] = useState(user);
  const [showInfoModal, setShowInfoModal] = useState(false);

  // Your personal information
  const developerInfo = {
    fullName: "Ibale_R",
    name: "Robby Jay Ibale",
    submittedTo: "Jay Ian Camelotes",
    bio: "Mobile App Developer passionate about creating amazing user experiences with React Native. Love coding, problem-solving, and building innovative solutions.",
    address: "Humayhumay, Ubay, Bohol",
    photo: myPhoto, // Using the imported local image
  };

  // Default images as base64 or local resources
  const defaultImages = {
    profilePicture: 'default_profile',
    coverPhoto: 'default_cover',
    developerPhoto: 'developer_photo',
  };

  useEffect(() => {
    loadPosts();
  }, []);

  useEffect(() => {
    if (route.params?.updatedUser) {
      setCurrentUser(route.params.updatedUser);
    }
  }, [route.params?.updatedUser]);

  const loadPosts = async () => {
    try {
      const userPosts = await getUserPosts(user.id);
      setPosts(userPosts);
    } catch (error) {
      console.log('Error loading posts:', error);
    }
  };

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
      await loadPosts();
      Alert.alert('Success', 'Post created successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to create post');
    }
  };

  const handleDeletePost = (postId) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePost(postId);
              await loadPosts();
              Alert.alert('Success', 'Post deleted successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete post');
            }
          },
        },
      ]
    );
  };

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

  // Custom Image Component with fallback
  const CustomImage = ({ source, style, type = 'profile' }) => {
    if (source && typeof source === 'object' && source.uri) {
      return <Image source={source} style={style} />;
    }
    
    // Fallback to styled View with initial
    return (
      <View style={[style, styles.defaultImage]}>
        <Text style={styles.defaultImageText}>
          {type === 'developer' ? 'RJ' : 'User'}
        </Text>
      </View>
    );
  };

  // Info Modal Component with actual photo
  const InfoModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showInfoModal}
      onRequestClose={() => setShowInfoModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Developer Information</Text>
          
          {/* Developer Photo - Using actual image */}
          <View style={styles.developerImageContainer}>
            <Image source={developerInfo.photo} style={styles.developerImage} />
          </View>
          
          {/* Author/Submitted by */}
          <View style={styles.infoSection}>
            <Text style={styles.infoLabel}>Author/Submitted by:</Text>
            <Text style={styles.infoText}>{developerInfo.name}</Text>
          </View>
          
          {/* Submitted To */}
          <View style={styles.infoSection}>
            <Text style={styles.infoLabel}>Submitted To:</Text>
            <Text style={styles.infoText}>{developerInfo.submittedTo}</Text>
          </View>
          
          {/* Short Bio */}
          <View style={styles.infoSection}>
            <Text style={styles.infoLabel}>Short Bio:</Text>
            <Text style={styles.infoText}>{developerInfo.bio}</Text>
          </View>
          
          {/* Address */}
          <View style={styles.infoSection}>
            <Text style={styles.infoLabel}>Address:</Text>
            <Text style={styles.infoText}>{developerInfo.address}</Text>
          </View>
          
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setShowInfoModal(false)}
          >
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderPostItem = ({ item }) => (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={styles.postHeaderLeft}>
          <CustomImage
            source={
              currentUser.profile_picture
                ? { uri: currentUser.profile_picture }
                : defaultImages.profilePicture
            }
            style={styles.postProfilePic}
          />
          <View style={styles.postUserInfo}>
            <Text style={styles.postUserName}>{currentUser.name}</Text>
            <Text style={styles.postDate}>{formatDate(item.created_at)}</Text>
          </View>
        </View>
        
        {/* Delete Button */}
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => handleDeletePost(item.id)}
        >
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.postContent}>{item.content}</Text>
      
      {item.image && (
        <View style={styles.postImageContainer}>
          <Image source={{ uri: item.image }} style={styles.postImage} />
        </View>
      )}

      <View style={styles.postActions}>
        <TouchableOpacity style={styles.postAction}>
          <Text style={styles.postActionText}>Like</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.postAction}
          onPress={() =>
            navigation.navigate('Comments', { post: item, user: currentUser })
          }
        >
          <Text style={styles.postActionText}>Comment</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.postAction}>
          <Text style={styles.postActionText}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.headerButtons}>
          {/* Information Button */}
          <TouchableOpacity
            style={styles.infoButton}
            onPress={() => setShowInfoModal(true)}
          >
            <Text style={styles.infoButtonText}>About</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.messengerButton}
            onPress={() => navigation.navigate('Messenger', { user: currentUser })}
          >
            <Text style={styles.messengerIcon}>Message</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Cover */}
        <View style={styles.coverPhotoContainer}>
          <View style={styles.coverPhoto}>
            <CustomImage 
              source={
                currentUser.cover_photo
                  ? { uri: currentUser.cover_photo }
                  : defaultImages.coverPhoto
              }
              style={styles.coverPhoto}
              type="cover"
            />
          </View>
          <TouchableOpacity
            style={styles.editCoverButton}
            onPress={() =>
              navigation.navigate('EditProfile', {
                user: currentUser,
                onProfileUpdate: (updatedUser) => {
                  setCurrentUser(updatedUser);
                  loadPosts();
                },
              })
            }
          >
            <Text style={styles.editCoverText}>Edit Cover</Text>
          </TouchableOpacity>
        </View>

        {/* Profile Info */}
        <View style={styles.profileInfo}>
          <CustomImage
            source={
              currentUser.profile_picture
                ? { uri: currentUser.profile_picture }
                : defaultImages.profilePicture
            }
            style={styles.profilePicture}
          />
          <Text style={styles.userName}>{currentUser.name}</Text>
          <Text style={styles.userEmail}>{currentUser.email}</Text>
          {currentUser.bio && <Text style={styles.userBio}>{currentUser.bio}</Text>}
          {currentUser.location && (
            <Text style={styles.userLocation}>... {currentUser.location}</Text>
          )}

          {/* Stats */}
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

          {/* Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.addPostButton}
              onPress={() => setShowAddPost(true)}
            >
              <Text style={styles.addPostButtonText}>+ Add Post</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.editProfileButton}
              onPress={() =>
                navigation.navigate('EditProfile', {
                  user: currentUser,
                  onProfileUpdate: (updatedUser) => {
                    setCurrentUser(updatedUser);
                    loadPosts();
                  },
                })
              }
            >
              <Text style={styles.editProfileButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Add Post */}
        {showAddPost && (
          <View style={styles.addPostContainer}>
            <TextInput
              style={styles.postInput}
              placeholder="What's on your mind?"
              placeholderTextColor="#666"
              value={newPostContent}
              onChangeText={setNewPostContent}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            {selectedImage && (
              <View style={styles.imagePreviewContainer}>
                <Image source={{ uri: selectedImage }} style={styles.imagePreview} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => setSelectedImage(null)}
                >
                  <Text style={styles.removeImageText}>...</Text>
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity
              style={styles.addImageButton}
              onPress={pickImageForPost}
            >
              <Text style={styles.addImageText}>Add Image</Text>
            </TouchableOpacity>

            <View style={styles.postActionsContainer}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowAddPost(false);
                  setSelectedImage(null);
                  setNewPostContent('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.submitButton, !newPostContent.trim() && styles.submitButtonDisabled]} 
                onPress={handleAddPost}
                disabled={!newPostContent.trim()}
              >
                <Text style={styles.submitButtonText}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Posts */}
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
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>

      {/* Info Modal */}
      <InfoModal />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    paddingTop: 50,
    backgroundColor: '#1E1E1E',
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  infoButton: {
    backgroundColor: '#34C759',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 60,
    alignItems: 'center',
  },
  infoButtonText: {
    color: '#121212',
    fontWeight: 'bold',
    fontSize: 14,
  },
  messengerButton: {
    padding: 5,
  },
  messengerIcon: { fontSize: 24, color: '#34C759' },
  scrollView: {
    flex: 1,
  },
  coverPhotoContainer: { 
    position: 'relative', 
    height: 200 
  },
  coverPhoto: { 
    width: '100%', 
    height: '100%',
    backgroundColor: '#2C2C2E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editCoverButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(44, 44, 46, 0.8)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#34C759',
  },
  editCoverText: { 
    color: '#34C759', 
    fontSize: 12,
    fontWeight: 'bold'
  },
  profileInfo: { 
    alignItems: 'center', 
    backgroundColor: '#1E1E1E', 
    padding: 20,
    paddingTop: 0,
  },
  profilePicture: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginTop: -60,
    borderWidth: 4,
    borderColor: '#1E1E1E',
  },
  userName: { 
    color: '#fff', 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginTop: 10 
  },
  userEmail: { 
    color: '#aaa', 
    marginTop: 5 
  },
  userBio: { 
    color: '#ccc', 
    textAlign: 'center', 
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
  },
  userLocation: { 
    color: '#999', 
    marginTop: 5 
  },
  profileStats: { 
    flexDirection: 'row', 
    marginTop: 15, 
    marginBottom: 15 
  },
  statItem: { 
    alignItems: 'center', 
    marginHorizontal: 20 
  },
  statNumber: { 
    color: '#fff', 
    fontWeight: 'bold', 
    fontSize: 18 
  },
  statLabel: { 
    color: '#aaa', 
    fontSize: 13 
  },
  actionButtons: { 
    flexDirection: 'row', 
    gap: 10 
  },
  addPostButton: {
    backgroundColor: '#34C759',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addPostButtonText: { 
    color: '#121212', 
    fontWeight: 'bold',
    fontSize: 14,
  },
  editProfileButton: {
    backgroundColor: '#2C2C2E',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#34C759',
  },
  editProfileButtonText: { 
    color: '#34C759', 
    fontWeight: 'bold',
    fontSize: 14,
  },
  addPostContainer: {
    backgroundColor: '#1E1E1E',
    margin: 10,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  postInput: {
    backgroundColor: '#2C2C2E',
    color: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 80,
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
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  addImageButton: {
    backgroundColor: '#2C2C2E',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 5,
    borderWidth: 1,
    borderColor: '#34C759',
  },
  addImageText: { 
    color: '#34C759', 
    fontWeight: 'bold',
    fontSize: 14,
  },
  postActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
  },
  cancelButton: {
    backgroundColor: '#2C2C2E',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  cancelButtonText: { 
    color: '#ccc', 
    fontWeight: 'bold' 
  },
  submitButton: {
    backgroundColor: '#34C759',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  submitButtonDisabled: {
    backgroundColor: '#2C2C2E',
  },
  submitButtonText: { 
    color: '#121212', 
    fontWeight: 'bold' 
  },
  postsSection: { 
    backgroundColor: '#1E1E1E', 
    marginTop: 10, 
    padding: 15,
    flex: 1,
  },
  postsTitle: { 
    color: '#fff', 
    fontSize: 18, 
    fontWeight: 'bold', 
    marginBottom: 15 
  },
  noPosts: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noPostsText: { 
    color: '#666', 
    textAlign: 'center',
    fontSize: 16,
  },
  postCard: {
    backgroundColor: '#2C2C2E',
    marginBottom: 15,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
   },
  postHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  postUserInfo: {
    flex: 1,
  },
  postProfilePic: { 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    marginRight: 12,
  },
  postUserName: { 
    color: '#fff', 
    fontWeight: 'bold',
    fontSize: 16,
  },
  postDate: { 
    color: '#888', 
    fontSize: 12,
    marginTop: 2,
  },
  deleteButton: {
    padding: 5,
  },
  deleteButtonText: {
    color: '#888',
    fontSize: 18,
    fontWeight: 'bold',
  },
  postContent: { 
    color: '#fff', 
    marginBottom: 12,
    fontSize: 15,
    lineHeight: 20,
  },
  postImageContainer: {
    marginBottom: 12,
  },
  postImage: { 
    width: '100%', 
    height: 200, 
    borderRadius: 8,
    backgroundColor: '#1E1E1E',
  },
  postActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#333',
    paddingTop: 12,
    marginTop: 8,
  },
  postAction: { 
    flex: 1, 
    alignItems: 'center' 
  },
  postActionText: { 
    color: '#34C759', 
    fontWeight: 'bold',
    fontSize: 14,
  },
  // Default Image Styles
  defaultImage: {
    backgroundColor: '#34C759',
    justifyContent: 'center',
    alignItems: 'center',
  },
  defaultImageText: {
    color: '#121212',
    fontWeight: 'bold',
    fontSize: 16,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
    borderWidth: 1,
    borderColor: '#34C759',
  },
  modalTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  developerImageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  developerImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 3,
    borderColor: '#34C759',
  },
  infoSection: {
    marginBottom: 15,
    backgroundColor: '#2C2C2E',
    padding: 12,
    borderRadius: 8,
  },
  infoLabel: {
    color: '#34C759',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  infoText: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
  },
  closeButton: {
    backgroundColor: '#34C759',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  closeButtonText: {
    color: '#121212',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default ProfileScreen;