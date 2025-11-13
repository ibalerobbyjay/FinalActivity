import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { updateUserProfile } from './db';

const EditProfileScreen = ({ route, navigation }) => {
  const { user, onProfileUpdate } = route.params;
  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [bio, setBio] = useState(user.bio || '');
  const [location, setLocation] = useState(user.location || '');
  const [profilePicture, setProfilePicture] = useState(user.profile_picture || '');
  const [coverPhoto, setCoverPhoto] = useState(user.cover_photo || '');
  const [loading, setLoading] = useState(false);

  // Request permissions and pick image
  const pickImage = async (type) => {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Sorry, we need camera roll permissions to make this work!');
      return;
    }

    // Launch image picker
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: type === 'profile' ? [1, 1] : [4, 2],
      quality: 0.8,
    });

    if (!result.canceled) {
      if (type === 'profile') {
        setProfilePicture(result.assets[0].uri);
      } else {
        setCoverPhoto(result.assets[0].uri);
      }
    }
  };

  // Take photo with camera
  const takePhoto = async (type) => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Sorry, we need camera permissions to make this work!');
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: type === 'profile' ? [1, 1] : [4, 2],
      quality: 0.8,
    });

    if (!result.canceled) {
      if (type === 'profile') {
        setProfilePicture(result.assets[0].uri);
      } else {
        setCoverPhoto(result.assets[0].uri);
      }
    }
  };

  const changeProfilePicture = () => {
    Alert.alert(
      'Change Profile Picture',
      'Choose an option',
      [
        {
          text: 'Choose from Gallery',
          onPress: () => pickImage('profile')
        },
        {
          text: 'Take Photo',
          onPress: () => takePhoto('profile')
        },
        {
          text: 'Cancel',
          style: 'cancel'
        }
      ]
    );
  };

  const changeCoverPhoto = () => {
    Alert.alert(
      'Change Cover Photo',
      'Choose an option',
      [
        {
          text: 'Choose from Gallery',
          onPress: () => pickImage('cover')
        },
        {
          text: 'Take Photo',
          onPress: () => takePhoto('cover')
        },
        {
          text: 'Cancel',
          style: 'cancel'
        }
      ]
    );
  };

  const handleSaveProfile = async () => {
  if (!name.trim()) {
    Alert.alert('Error', 'Please enter your name');
    return;
  }

  setLoading(true);
  try {
    await updateUserProfile(user.id, {
      name: name.trim(),
      email: email.trim(),
      bio: bio.trim(),
      location: location.trim(),
      profile_picture: profilePicture,
      cover_photo: coverPhoto
    });

    // Create updated user object
    const updatedUser = {
      ...user,
      name: name.trim(),
      email: email.trim(),
      bio: bio.trim(),
      location: location.trim(),
      profile_picture: profilePicture,
      cover_photo: coverPhoto
    };

    Alert.alert('Success', 'Profile updated successfully!', [
      {
        text: 'OK',
        onPress: () => {
          if (onProfileUpdate) {
            onProfileUpdate(updatedUser); // Pass the updated user back
          }
          navigation.goBack();
        }
      }
    ]);
  } catch (error) {
    Alert.alert('Error', 'Failed to update profile');
  } finally {
    setLoading(false);
  }
};
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSaveProfile} disabled={loading}>
          <Text style={styles.saveButton}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Cover Photo */}
        <View style={styles.coverPhotoContainer}>
          <Image
            source={{ uri: coverPhoto || 'https://via.placeholder.com/400x200/1877f2/FFFFFF?text=Cover+Photo' }}
            style={styles.coverPhoto}
          />
          <TouchableOpacity style={styles.changeCoverButton} onPress={changeCoverPhoto}>
            <Text style={styles.changeButtonText}>Change Cover Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Profile Picture */}
        <View style={styles.profilePictureContainer}>
          <Image
            source={{ uri: profilePicture || 'https://via.placeholder.com/120x120/007AFF/FFFFFF?text=Profile' }}
            style={styles.profilePicture}
          />
          <TouchableOpacity style={styles.changeProfileButton} onPress={changeProfilePicture}>
            <Text style={styles.changeButtonText}>Change Profile Picture</Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={bio}
              onChangeText={setBio}
              placeholder="Tell something about yourself"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Location</Text>
            <TextInput
              style={styles.input}
              value={location}
              onChangeText={setLocation}
              placeholder="Where do you live?"
            />
          </View>

          <TouchableOpacity 
            style={[styles.saveButtonLarge, loading && styles.buttonDisabled]} 
            onPress={handleSaveProfile}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.saveButtonLargeText}>Save Changes</Text>
            )}
          </TouchableOpacity>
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
  cancelButton: {
    color: '#1877f2',
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  saveButton: {
    color: '#1877f2',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  coverPhotoContainer: {
    position: 'relative',
    height: 150,
  },
  coverPhoto: {
    width: '100%',
    height: '100%',
    backgroundColor: '#ddd',
  },
  changeCoverButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    borderRadius: 5,
  },
  profilePictureContainer: {
    alignItems: 'center',
    marginTop: -40,
    marginBottom: 20,
  },
  profilePicture: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: 'white',
    backgroundColor: '#ddd',
  },
  changeProfileButton: {
    marginTop: 10,
    backgroundColor: '#1877f2',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  changeButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  form: {
    backgroundColor: 'white',
    margin: 10,
    padding: 20,
    borderRadius: 10,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  saveButtonLarge: {
    backgroundColor: '#1877f2',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonLargeText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default EditProfileScreen;