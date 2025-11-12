import * as SQLite from 'expo-sqlite';

// Open database with new API
const db = SQLite.openDatabaseAsync('auth.db');

// Initialize database
export const initDatabase = async () => {
  try {
    console.log('🔄 Starting database initialization...');
    
    // Get database instance
    const database = await db;
    console.log('✅ Database instance obtained:', database);
    
    // Execute SQL to create table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT
      );
    `);
    
    console.log('✅ Users table created successfully');
    return true;
  } catch (error) {
    console.log('❌ Database initialization error:', error);
    throw error;
  }
};


export const registerUser = async (email, password, name) => {
  try {
    const database = await db;
    
    const result = await database.runAsync(
      'INSERT INTO users (email, password, name) VALUES (?, ?, ?);',
      [email, password, name]
    );
    
    console.log('✅ User registered successfully:', email);
    
    // Return the inserted user data including the ID
    return {
      id: result.lastInsertRowId,
      email,
      name,
      password // Note: In production, don't return password
    };
  } catch (error) {
    console.log('❌ Registration error:', error);
    
    if (error.message.includes('UNIQUE constraint failed')) {
      throw new Error('User with this email already exists');
    }
    
    throw error;
  }
};

// Login user
export const loginUser = async (email, password) => {
  try {
    const database = await db;
    
    const result = await database.getAllAsync(
      'SELECT * FROM users WHERE email = ? AND password = ?;',
      [email, password]
    );
    
    if (result.length > 0) {
      console.log('✅ Login successful');
      return result[0];
    } else {
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    console.log('❌ Login error:', error);
    throw error;
  }
};

// Check if user exists
export const checkUserExists = async (email) => {
  try {
    const database = await db;
    
    const result = await database.getAllAsync(
      'SELECT * FROM users WHERE email = ?;',
      [email]
    );
    
    return result.length > 0;
  } catch (error) {
    console.log('❌ Check user exists error:', error);
    throw error;
  }
};

// Get all users (for debugging)
export const getAllUsers = async () => {
  try {
    const database = await db;
    const result = await database.getAllAsync('SELECT * FROM users;');
    return result;
  } catch (error) {
    console.log('❌ Get all users error:', error);
    return [];
  }
};