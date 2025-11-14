
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseAsync('social_app.db');

// Function to delete all dummy users
export const deleteDummyUsers = async () => {
  try {
    const database = await db;
    
    // Delete all users with @example.com emails (your dummy users)
    const result = await database.runAsync(
      'DELETE FROM users WHERE email LIKE ?',
      ['%@example.com']
    );
    
    console.log(`Dummy users deleted successfully`);
    return result;
  } catch (error) {
    console.log('Error deleting dummy users:', error);
    throw error;
  }
};

export const initDatabase = async () => {
  try {
    const database = await db;
    
    console.log('Creating database tables...');

    // Users table with profile fields
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT,
        profile_picture TEXT,
        cover_photo TEXT,
        bio TEXT,
        location TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Users table created');

    // Posts table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        content TEXT,
        image TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
      );
    `);
    console.log('Posts table created');

    // Comments table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        post_id INTEGER,
        user_id INTEGER,
        content TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (post_id) REFERENCES posts (id),
        FOREIGN KEY (user_id) REFERENCES users (id)
      );
    `);
    console.log('Comments table created');

    // Messages table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_id INTEGER,
        receiver_id INTEGER,
        content TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (sender_id) REFERENCES users (id),
        FOREIGN KEY (receiver_id) REFERENCES users (id)
      );
    `);
    console.log('Messages table created');

    console.log('All tables created successfully');
    
    // TEMPORARY: Delete existing dummy users
    await deleteDummyUsers();
    
    return true;
  } catch (error) {
    console.log('Database initialization error:', error);
    throw error;
  }
};

// USER FUNCTIONS
export const registerUser = async (email, password, name) => {
  try {
    const database = await db;
    
    const result = await database.runAsync(
      'INSERT INTO users (email, password, name) VALUES (?, ?, ?);',
      [email, password, name]
    );
    
    console.log('User registered successfully:', email);
    
    return {
      id: result.lastInsertRowId,
      email,
      name,
      password
    };
  } catch (error) {
    console.log('Registration error:', error);
    
    if (error.message.includes('UNIQUE constraint failed')) {
      throw new Error('User with this email already exists');
    }
    
    throw error;
  }
};

export const loginUser = async (email, password) => {
  try {
    const database = await db;
    
    const result = await database.getAllAsync(
      'SELECT * FROM users WHERE email = ? AND password = ?;',
      [email, password]
    );
    
    if (result.length > 0) {
      console.log('Login successful');
      return result[0];
    } else {
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    console.log('Login error:', error);
    throw error;
  }
};

export const checkUserExists = async (email) => {
  try {
    const database = await db;
    
    const result = await database.getAllAsync(
      'SELECT * FROM users WHERE email = ?;',
      [email]
    );
    
    return result.length > 0;
  } catch (error) {
    console.log('Check user exists error:', error);
    throw error;
  }
};

// POST FUNCTIONS
export const createPost = async (userId, content, image = null) => {
  try {
    const database = await db;
    
    const result = await database.runAsync(
      'INSERT INTO posts (user_id, content, image) VALUES (?, ?, ?);',
      [userId, content, image]
    );
    
    console.log('Post created successfully');
    
    // Return the full post data including the image
    return {
      id: result.lastInsertRowId,
      user_id: userId,
      content: content,
      image: image,
      created_at: new Date().toISOString()
    };
  } catch (error) {
    console.log('Create post error:', error);
    throw error;
  }
};

export const getUserPosts = async (userId) => {
  try {
    const database = await db;
    
    const result = await database.getAllAsync(
      'SELECT * FROM posts WHERE user_id = ? ORDER BY created_at DESC;',
      [userId]
    );
    
    return result;
  } catch (error) {
    console.log('Get user posts error:', error);
    return [];
  }
};

// PROFILE FUNCTIONS
export const updateUserProfile = async (userId, updates) => {
  try {
    const database = await db;
    
    const fields = [];
    const values = [];
    
    if (updates.name) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.email) {
      fields.push('email = ?');
      values.push(updates.email);
    }
    if (updates.profile_picture) {
      fields.push('profile_picture = ?');
      values.push(updates.profile_picture);
    }
    if (updates.cover_photo) {
      fields.push('cover_photo = ?');
      values.push(updates.cover_photo);
    }
    if (updates.bio) {
      fields.push('bio = ?');
      values.push(updates.bio);
    }
    if (updates.location) {
      fields.push('location = ?');
      values.push(updates.location);
    }
    
    if (fields.length === 0) {
      throw new Error('No fields to update');
    }
    
    values.push(userId);
    
    const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    
    const result = await database.runAsync(query, values);
    console.log('Profile updated successfully');
    return result;
  } catch (error) {
    console.log('Update profile error:', error);
    throw error;
  }
};

// MESSAGE FUNCTIONS
export const getMessages = async (userId, otherUserId) => {
  try {
    const database = await db;
    
    const result = await database.getAllAsync(
      `SELECT * FROM messages 
       WHERE (sender_id = ? AND receiver_id = ?) 
       OR (sender_id = ? AND receiver_id = ?) 
       ORDER BY created_at ASC;`,
      [userId, otherUserId, otherUserId, userId]
    );
    
    return result;
  } catch (error) {
    console.log('Get messages error:', error);
    return [];
  }
};

export const sendMessage = async (senderId, receiverId, content) => {
  try {
    const database = await db;
    
    const result = await database.runAsync(
      'INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?);',
      [senderId, receiverId, content]
    );
    
    console.log('Message sent successfully');
    return result;
  } catch (error) {
    console.log('Send message error:', error);
    throw error;
  }
};

// COMMENT FUNCTIONS
export const addComment = async (postId, userId, content) => {
  try {
    const database = await db;
    
    const result = await database.runAsync(
      'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?);',
      [postId, userId, content]
    );
    
    console.log('Comment added successfully');
    return result;
  } catch (error) {
    console.log('Add comment error:', error);
    throw error;
  }
};

export const getPostComments = async (postId) => {
  try {
    const database = await db;
    
    const result = await database.getAllAsync(
      `SELECT c.*, u.name, u.profile_picture 
       FROM comments c 
       JOIN users u ON c.user_id = u.id 
       WHERE c.post_id = ? 
       ORDER BY c.created_at ASC;`,
      [postId]
    );
    
    return result;
  } catch (error) {
    console.log('Get comments error:', error);
    return [];
  }
};

// Get all users for messenger (excluding current user)
export const getAllUsers = async (excludeUserId) => {
  try {
    const database = await db;
    
    const result = await database.getAllAsync(
      'SELECT id, name, profile_picture FROM users WHERE id != ?;',
      [excludeUserId]
    );
    
    return result;
  } catch (error) {
    console.log('Get all users error:', error);
    return [];
  }



};