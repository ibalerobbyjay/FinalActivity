import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { initDatabase, loginUser } from './db';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    initializeDatabase();
  }, []);

  const initializeDatabase = async () => {
    try {
      await initDatabase();
      setDbReady(true);
    } catch (error) {
      Alert.alert('Database Error', 'Failed to initialize database.');
    }
  };

  const handleLogin = async () => {
    if (!dbReady) {
      Alert.alert('Please wait', 'Database is still initializing...');
      return;
    }

    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    setLoading(true);
    try {
      const user = await loginUser(email, password);
      navigation.navigate('Profile', { user });
      setEmail('');
      setPassword('');
    } catch (error) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <View style={styles.statusContainer}>
        <Text
          style={[
            styles.statusText,
            dbReady ? styles.statusReady : styles.statusLoading,
          ]}
        >
          {dbReady ? '  ' : 'Initializing Database...'}
        </Text>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#aaa"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        editable={dbReady && !loading}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#aaa"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        editable={dbReady && !loading}
      />

      <TouchableOpacity
        style={[styles.button, (!dbReady || loading) && styles.buttonDisabled]}
        onPress={handleLogin}
        disabled={!dbReady || loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {dbReady ? 'Login' : 'Initializing...'}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate('Register')}
        disabled={!dbReady}
      >
        <Text style={[styles.link, !dbReady && styles.linkDisabled]}>
          Create new account
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#121212', // dark background
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#fff', // white text
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusReady: {
    color: '#4CAF50', // green
  },
  statusLoading: {
    color: '#FFC107', // yellow-orange
  },
  input: {
    backgroundColor: '#1E1E1E', // dark input field
    color: '#fff', // white text
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#0A84FF', // iOS blue
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: '#444',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  link: {
    color: '#0A84FF',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  linkDisabled: {
    color: '#666',
  },
});

export default LoginScreen;
