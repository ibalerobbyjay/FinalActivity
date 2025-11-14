import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  RefreshControl
} from 'react-native';
import { getAllUsers, getMessages, sendMessage } from './db';

const MessengerScreen = ({ route, navigation }) => {
  const { user } = route.params;
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const flatListRef = useRef(null);

  const loadConversations = async () => {
    try {
      const users = await getAllUsers(user.id);
      const conversationsWithLastMessage = await Promise.all(
        users.map(async (otherUser) => {
          const userMessages = await getMessages(user.id, otherUser.id);
          const lastMessage = userMessages[userMessages.length - 1];
          return {
            ...otherUser,
            lastMessage: lastMessage ? lastMessage.content : "Start a conversation",
            lastMessageTime: lastMessage ? formatMessageTime(lastMessage.created_at) : "",
            unread: hasUnreadMessages(userMessages, user.id)
          };
        })
      );
      setConversations(conversationsWithLastMessage);
    } catch (error) {
      console.log('Error loading conversations:', error);
      Alert.alert('Error', 'Failed to load conversations');
    }
  };

  const hasUnreadMessages = (messages, currentUserId) => {
    if (messages.length === 0) return false;
    const lastMessage = messages[messages.length - 1];
    return lastMessage.sender_id !== currentUserId && !lastMessage.read;
  };

  const formatMessageTime = (dateString) => {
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

  const loadMessages = async (otherUser) => {
    try {
      const conversationMessages = await getMessages(user.id, otherUser.id);
      setMessages(conversationMessages);
      setSelectedUser(otherUser);
      
      // Scroll to bottom when messages load
      setTimeout(() => {
        if (flatListRef.current && conversationMessages.length > 0) {
          flatListRef.current.scrollToEnd({ animated: false });
        }
      }, 100);
    } catch (error) {
      console.log('Error loading messages:', error);
      Alert.alert('Error', 'Failed to load messages');
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedUser) return;
    
    setLoading(true);
    try {
      await sendMessage(user.id, selectedUser.id, newMessage);
      setNewMessage('');
      await loadMessages(selectedUser);
      await loadConversations();
      
      // Scroll to bottom after sending message
      setTimeout(() => {
        if (flatListRef.current) {
          flatListRef.current.scrollToEnd({ animated: true });
        }
      }, 100);
    } catch (error) {
      Alert.alert('Error', 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadConversations();
    if (selectedUser) {
      await loadMessages(selectedUser);
    }
    setRefreshing(false);
  };

  // Filter conversations based on search query
  const filteredConversations = conversations.filter(conversation =>
    conversation.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conversation.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    loadConversations();
  }, []);

  const renderConversationItem = ({ item }) => (
    <TouchableOpacity
      style={styles.conversationItem}
      onPress={() => loadMessages(item)}
    >
      <Image
        source={{
          uri: item.profile_picture || 'https://via.placeholder.com/50x50/34C759/FFFFFF?text=U'
        }}
        style={styles.conversationProfilePic}
        defaultSource={{ uri: 'https://via.placeholder.com/50x50/34C759/FFFFFF?text=U' }}
      />
      <View style={styles.conversationInfo}>
        <Text style={styles.conversationName}>{item.name}</Text>
        <Text style={styles.lastMessage} numberOfLines={1}>
          {item.lastMessage}
        </Text>
      </View>
      <View style={styles.conversationMeta}>
        <Text style={styles.lastMessageTime}>{item.lastMessageTime}</Text>
        {item.unread && <View style={styles.unreadBadge} />}
      </View>
    </TouchableOpacity>
  );

  const renderMessageItem = ({ item }) => {
    const isMyMessage = item.sender_id === user.id;
    return (
      <View
        style={[
          styles.messageContainer,
          isMyMessage ? styles.myMessage : styles.theirMessage
        ]}
      >
        {!isMyMessage && selectedUser && (
          <Image
            source={{
              uri: selectedUser.profile_picture || 'https://via.placeholder.com/35x35/0A84FF/FFFFFF?text=U'
            }}
            style={styles.messageProfilePic}
            defaultSource={{ uri: 'https://via.placeholder.com/35x35/0A84FF/FFFFFF?text=U' }}
          />
        )}
        <View
          style={[
            styles.messageBubble,
            isMyMessage ? styles.myMessageBubble : styles.theirMessageBubble
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isMyMessage ? styles.myMessageText : styles.theirMessageText
            ]}
          >
            {item.content}
          </Text>
          <Text style={styles.messageTime}>
            {new Date(item.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Text>
        </View>
      </View>
    );
  };

  if (selectedUser) {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.chatHeader}>
          <TouchableOpacity onPress={() => setSelectedUser(null)} style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Image
            source={{
              uri: selectedUser.profile_picture || 'https://via.placeholder.com/40x40/34C759/FFFFFF?text=U'
            }}
            style={styles.chatProfilePic}
            defaultSource={{ uri: 'https://via.placeholder.com/40x40/34C759/FFFFFF?text=U' }}
          />
          <View style={styles.chatUserInfo}>
            <Text style={styles.chatUserName}>{selectedUser.name}</Text>
            <Text style={styles.chatStatus}>Online</Text>
          </View>
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessageItem}
          keyExtractor={(item) => item.id.toString()}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
          onContentSizeChange={() => {
            if (flatListRef.current && messages.length > 0) {
              flatListRef.current.scrollToEnd({ animated: false });
            }
          }}
        />

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.messageInput}
            placeholder="Type a message..."
            placeholderTextColor="#999"
            value={newMessage}
            onChangeText={setNewMessage}
            multiline
            maxLength={500}
            editable={!loading}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!newMessage.trim() || loading) && styles.sendButtonDisabled
            ]}
            onPress={handleSendMessage}
            disabled={!newMessage.trim() || loading}
          >
            <Text style={styles.sendButtonText}>
              {loading ? '...' : 'Send'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => navigation.navigate('Profile', { user })}
        >
          <Text style={styles.profileButtonText}>👤</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Messenger</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search messages..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <FlatList
        data={filteredConversations}
        renderItem={renderConversationItem}
        keyExtractor={(item) => item.id.toString()}
        style={styles.conversationsList}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            colors={['#34C759']}
            tintColor="#34C759"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              {searchQuery ? 'No conversations found' : 'No conversations yet'}
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try a different search term' : 'Register more users to start chatting!'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#121212' 
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    paddingTop: Platform.OS === 'ios' ? 50 : 15,
    backgroundColor: '#1E1E1E',
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E'
  },
  headerTitle: { 
    color: '#fff', 
    fontSize: 22, 
    fontWeight: 'bold' 
  },
  profileButton: {
    padding: 5
  },
  profileButtonText: { 
    fontSize: 22, 
    color: '#34C759' 
  },
  placeholder: {
    width: 30
  },
  searchContainer: {
    padding: 15,
    backgroundColor: '#1E1E1E',
    borderBottomColor: '#2C2C2E',
    borderBottomWidth: 1
  },
  searchInput: {
    backgroundColor: '#2C2C2E',
    color: '#fff',
    padding: 12,
    borderRadius: 20,
    fontSize: 16
  },
  conversationsList: {
    flex: 1
  },
  conversationItem: {
    flexDirection: 'row',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
    alignItems: 'center'
  },
  conversationProfilePic: {
    width: 55,
    height: 55,
    borderRadius: 30,
    marginRight: 15
  },
  conversationInfo: {
    flex: 1
  },
  conversationName: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#fff' 
  },
  lastMessage: { 
    color: '#aaa', 
    marginTop: 2,
    fontSize: 14
  },
  conversationMeta: {
    alignItems: 'flex-end'
  },
  lastMessageTime: { 
    color: '#666', 
    fontSize: 12 
  },
  unreadBadge: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#34C759',
    marginTop: 5
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    padding: 15,
    paddingTop: Platform.OS === 'ios' ? 50 : 15,
    borderBottomColor: '#2C2C2E',
    borderBottomWidth: 1
  },
  backButton: {
    padding: 5,
    marginRight: 10
  },
  backButtonText: { 
    fontSize: 22, 
    color: '#34C759' 
  },
  chatProfilePic: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10
  },
  chatUserInfo: {
    flex: 1
  },
  chatUserName: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  chatStatus: { 
    color: '#34C759', 
    fontSize: 12 
  },
  messagesList: { 
    flex: 1, 
    backgroundColor: '#121212' 
  },
  messagesContent: {
    padding: 15
  },
  messageContainer: { 
    flexDirection: 'row', 
    marginBottom: 12,
    alignItems: 'flex-end'
  },
  myMessage: {
    justifyContent: 'flex-end'
  },
  theirMessage: {
    justifyContent: 'flex-start'
  },
  messageProfilePic: {
    width: 35,
    height: 35,
    borderRadius: 18,
    marginRight: 8
  },
  messageBubble: {
    maxWidth: '70%',
    padding: 12,
    borderRadius: 18
  },
  myMessageBubble: {
    backgroundColor: '#34C759',
    borderBottomRightRadius: 4
  },
  theirMessageBubble: {
    backgroundColor: '#2C2C2E',
    borderBottomLeftRadius: 4
  },
  messageText: { 
    fontSize: 16,
    lineHeight: 20
  },
  myMessageText: { 
    color: '#fff' 
  },
  theirMessageText: { 
    color: '#fff' 
  },
  messageTime: { 
    fontSize: 10, 
    color: 'rgba(255,255,255,0.7)', 
    marginTop: 4, 
    textAlign: 'right' 
  },
  inputContainer: {
    flexDirection: 'row',
    backgroundColor: '#1E1E1E',
    padding: 10,
    borderTopColor: '#2C2C2E',
    borderTopWidth: 1,
    alignItems: 'flex-end'
  },
  messageInput: {
    flex: 1,
    backgroundColor: '#2C2C2E',
    color: '#fff',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    fontSize: 16,
    maxHeight: 100
  },
  sendButton: {
    backgroundColor: '#34C759',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },
  sendButtonDisabled: { 
    backgroundColor: '#555' 
  },
  sendButtonText: { 
    color: '#fff', 
    fontWeight: 'bold',
    fontSize: 16
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100
  },
  emptyStateText: { 
    color: '#ccc', 
    fontSize: 18, 
    fontWeight: 'bold',
    marginBottom: 8
  },
  emptyStateSubtext: { 
    color: '#666', 
    fontSize: 14,
    textAlign: 'center'
  }
});

export default MessengerScreen;