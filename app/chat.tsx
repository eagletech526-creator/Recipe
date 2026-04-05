import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useColorScheme } from '../hooks/useAppTheme';

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(process.env.EXPO_PUBLIC_GEMINI_API_KEY || "");
// gemini-2.5-flash is the current recommended performance model
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });


interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

export default function ChatScreen() {
  const router = useRouter();
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  
  // Ref to hold the persistent chat session
  const chatSession = useRef<any>(null);

  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'ai', text: 'Hello! I am Recipie Assistant 👋 Have any ingredients in your fridge you want to cook with today?' }
  ]);

  const isDark = useColorScheme() === 'dark';
  const theme = {
    background: isDark ? "#121212" : "#FAF9F6",
    surface: isDark ? "#1C1C1E" : "#FFFFFF",
    text: isDark ? "#FFFFFF" : "#1C1C1E",
    secondaryText: isDark ? "#A1A1A6" : "#8E8E93",
    border: isDark ? "#2C2C2E" : "#EAEAEC",
    sendDisabled: isDark ? "#2C2C2E" : "#EAEAEC",
  };

  useEffect(() => {
    // Start the chat on mount and feed it initial system context silently to prime the conversation
    chatSession.current = model.startChat({
      history: [
        {
          role: "user",
          parts: [{ text: "You are the 'Recipie Assistant'. You provide wonderful recipe ideas, cooking tips, and culinary inspiration. Be helpful, concise, and enthusiastic." }],
        },
        {
          role: "model",
          parts: [{ text: "Understood! I am the Recipie Assistant. I am ready to help!" }],
        },
      ],
    });
  }, []);

  const handleSend = async () => {
    const textToSend = inputText.trim();
    if (!textToSend || loading) return;
    
    setInputText('');
    setLoading(true);

    // 1. Immediately render the user's message locally
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);

    try {
      // 2. Dispatch to Gemini
      if (!chatSession.current) throw new Error("Chat session not initialized");
      const result = await chatSession.current.sendMessage(textToSend);
      const responseText = result.response.text();

      // 3. Render Gemini's response
      const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'ai', text: responseText };
      setMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      console.error('LLM Fetch Error:', e);
      
      // Use a unique ID like Date.now() instead of just 'err'
      const errorId = `err-${Date.now()}`; 
      
      setMessages(prev => [
        ...prev, 
        { 
          id: errorId, 
          role: 'ai', 
          text: "I'm sorry, my systems are currently taking a break. Please try again soon." 
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleLongPress = (messageId: string, role: string) => {
    // Don't allow deleting the initial AI greeting (id: '1') to keep context
    if (messageId === '1') return;
    Alert.alert(
      'Delete Message',
      'Are you sure you want to delete this message?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setMessages(prev => prev.filter(m => m.id !== messageId));
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.background, borderBottomColor: theme.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <MaterialCommunityIcons name="robot-outline" size={24} color="#FF6B00" />
          <Text style={[styles.headerTitle, { color: theme.text }]}>Recipie AI</Text>
        </View>
        <View style={{ width: 24 }} />{/* Spacer */}
      </View>

      {/* Chat History */}
      <KeyboardAvoidingView 
        style={styles.keyboardView} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView 
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          keyboardDismissMode="on-drag"
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <TouchableOpacity
                key={msg.id}
                activeOpacity={0.85}
                onLongPress={() => handleLongPress(msg.id, msg.role)}
                delayLongPress={400}
                style={[
                  styles.messageWrapper, 
                  isUser ? styles.messageWrapperUser : styles.messageWrapperAI
                ]}
              >
                {!isUser && (
                  <View style={styles.avatarAI}>
                    <MaterialCommunityIcons name="robot-outline" size={16} color="#FFFFFF" />
                  </View>
                )}
                <View style={[styles.messageBubble, isUser ? styles.bubbleUser : [styles.bubbleAI, { backgroundColor: theme.surface, borderColor: theme.border }]]}>
                  <Text style={[styles.messageText, isUser ? styles.textUser : [styles.textAI, { color: theme.text }]]}>
                    {msg.text}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
          
          {loading && (
             <View style={[styles.messageWrapper, styles.messageWrapperAI]}>
                <View style={styles.avatarAI}>
                  <MaterialCommunityIcons name="robot-outline" size={16} color="#FFFFFF" />
                </View>
                <View style={[styles.messageBubble, styles.bubbleAI, { backgroundColor: theme.surface, borderColor: theme.border }, { paddingHorizontal: 24, paddingVertical: 14 }]}>
                   <ActivityIndicator size="small" color="#FF6B00" />
                </View>
             </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={[styles.inputWrapper, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
          <View style={[styles.inputContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <TextInput 
              style={[styles.input, { color: theme.text }]}
              placeholder="Ask for a recipe..."
              placeholderTextColor={theme.secondaryText}
              value={inputText}
              onChangeText={setInputText}
              multiline
              editable={!loading}
            />
            <TouchableOpacity 
              style={[styles.sendButton, (!inputText.trim() || loading) && { backgroundColor: theme.sendDisabled }]}
              onPress={handleSend}
              disabled={!inputText.trim() || loading}
            >
              <Feather name="send" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6', 
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FAF9F6',
    borderBottomWidth: 1,
    borderBottomColor: '#EAEAEC',
  },
  backButton: { padding: 4 },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1C1C1E',
  },
  keyboardView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 24,
    gap: 16,
  },
  messageWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  messageWrapperUser: { justifyContent: 'flex-end' },
  messageWrapperAI: { justifyContent: 'flex-start' },
  avatarAI: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FF6B00',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  bubbleUser: {
    backgroundColor: '#FF6B00',
    borderBottomRightRadius: 4,
  },
  bubbleAI: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EAEAEC',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  textUser: { color: '#FFFFFF', fontWeight: '500' },
  textAI: { color: '#1C1C1E' },
  inputWrapper: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FAF9F6',
    borderTopWidth: 1,
    borderTopColor: '#EAEAEC',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#EAEAEC',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    minHeight: 36,
    fontSize: 16,
    color: '#1C1C1E',
    paddingTop: 8,
    paddingBottom: 8,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF6B00',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    marginBottom: 4,
  },
  sendButtonDisabled: { backgroundColor: '#EAEAEC' }
});
