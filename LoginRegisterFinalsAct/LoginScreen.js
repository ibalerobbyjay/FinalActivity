import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { initDatabase, loginUser, getAllUsers } from './db';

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
      console.log('🔄 Initializing database...');
      await initDatabase();
      setDbReady(true);
      console.log('✅ Database ready!');
      
      // Debug: Check if there are any users
      const users = await getAllUsers();
      console.log('📊 Current users in database:', users);
    } catch (error) {
      console.log('❌ Database initialization failed:', error);
      Alert.alert('Database Error', `Failed to initialize database: ${error.message}`);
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
      
      // Navigate to Welcome screen instead of showing alert
      navigation.navigate('Welcome', { user });
      
      // Clear fields after successful login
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
        <Text style={[styles.statusText, dbReady ? styles.statusReady : styles.statusLoading]}>
          {dbReady ? '✅ Database Ready' : '🔄 Initializing Database...'}
        </Text>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        editable={dbReady && !loading}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Password"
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
          <ActivityIndicator color="white" />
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

// ... keep your existing styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f0f0f0',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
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
    color: 'green',
  },
  statusLoading: {
    color: 'orange',
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  link: {
    color: '#007AFF',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  linkDisabled: {
    color: '#ccc',
  },
});

export default LoginScreen;