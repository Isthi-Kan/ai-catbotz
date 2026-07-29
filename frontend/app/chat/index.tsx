import { View, Text, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Pressable, ToastAndroid, Animated, Keyboard, Image } from 'react-native'
import React, { useEffect, useState, useRef, useMemo } from 'react'
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { Copy, LucideEdit, Plus, SendIcon, X } from 'lucide-react-native';
import { StyleSheet } from 'react-native';
import { AIChatModel, GenerateImageApi, getChatByIdApi, saveChatApi, uploadImageApi } from '@/share/GlobalApi';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { useTheme, ThemeColors } from '@/share/ThemeContext';

type Message = {
  id?: string | number,
  role: string,
  content: string,
  image?: string | null,
  isAnimated?: boolean
}

const BlinkingCursor = ({ style }: { style?: any }) => {
  const { colors } = useTheme();
  const cursorOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(cursorOpacity, {
          toValue: 0.15,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(cursorOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [cursorOpacity]);

  return (
    <Animated.Text
      style={[
        {
          opacity: cursorOpacity,
          color: colors.PRIMARY,
          fontWeight: '700',
          fontSize: 16,
        },
        style,
      ]}>
      {' ▋'}
    </Animated.Text>
  );
};

const TypingIndicator = () => {
  const { colors } = useTheme();
  const [dot1] = useState(new Animated.Value(0.3));
  const [dot2] = useState(new Animated.Value(0.3));
  const [dot3] = useState(new Animated.Value(0.3));

  useEffect(() => {
    let isMounted = true;
    const animate = () => {
      if (!isMounted) return;
      Animated.sequence([
        Animated.timing(dot1, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(dot2, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(dot3, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(dot1, { toValue: 0.3, duration: 250, useNativeDriver: true }),
        Animated.timing(dot2, { toValue: 0.3, duration: 250, useNativeDriver: true }),
        Animated.timing(dot3, { toValue: 0.3, duration: 250, useNativeDriver: true }),
      ]).start(({ finished }) => {
        if (finished && isMounted) animate();
      });
    };
    animate();
    return () => { isMounted = false; };
  }, []);

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 4 }}>
      <Animated.View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.PRIMARY, opacity: dot1 }} />
      <Animated.View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.PRIMARY, opacity: dot2 }} />
      <Animated.View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.PRIMARY, opacity: dot3 }} />
    </View>
  );
};

const renderFormattedInlineText = (text: string, baseStyle: any, isTyping?: boolean) => {
  if (!text && !isTyping) return null;
  const parts = [];
  const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text || '')) !== null) {
    if (match.index > lastIndex) {
      parts.push({
        text: text.substring(lastIndex, match.index),
        bold: false,
        italic: false,
        code: false,
      });
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push({
        text: token.slice(2, -2),
        bold: true,
        italic: false,
        code: false,
      });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push({
        text: token.slice(1, -1),
        bold: false,
        italic: true,
        code: false,
      });
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push({
        text: token.slice(1, -1),
        bold: false,
        italic: false,
        code: true,
      });
    }
    lastIndex = regex.lastIndex;
  }

  if (text && lastIndex < text.length) {
    parts.push({
      text: text.substring(lastIndex),
      bold: false,
      italic: false,
      code: false,
    });
  }

  return (
    <Text style={baseStyle}>
      {parts.map((part, i) => {
        if (part.code) {
          return (
            <Text
              key={i}
              style={{
                fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
                backgroundColor: '#F3F4F6',
                color: '#D97706',
                fontSize: 14,
                paddingHorizontal: 4,
                borderRadius: 4,
              }}>
              {part.text}
            </Text>
          );
        }
        return (
          <Text
            key={i}
            style={[
              part.bold && { fontWeight: '700', color: '#111827' },
              part.italic && { fontStyle: 'italic' },
            ]}>
            {part.text}
          </Text>
        );
      })}
      {isTyping && <BlinkingCursor style={baseStyle} />}
    </Text>
  );
};

const MarkdownRenderer = ({ content, style, isTyping }: { content: string; style?: any; isTyping?: boolean }) => {
  if (!content && !isTyping) return null;

  const blocks: Array<{ type: string; content: string; lang?: string }> = [];
  const lines = (content || '').split('\n');

  let inCodeBlock = false;
  let codeBuffer: string[] = [];
  let codeLang = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        blocks.push({ type: 'code', content: codeBuffer.join('\n'), lang: codeLang });
        codeBuffer = [];
        codeLang = '';
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeLang = line.trim().slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }

    if (trimmed.startsWith('# ')) {
      blocks.push({ type: 'h1', content: trimmed.slice(2) });
    } else if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'h2', content: trimmed.slice(3) });
    } else if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', content: trimmed.slice(4) });
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      blocks.push({ type: 'bullet', content: trimmed.slice(2) });
    } else if (/^\d+\.\s/.test(trimmed)) {
      const contentStr = trimmed.replace(/^\d+\.\s/, '');
      const numMatch = trimmed.match(/^(\d+)\./);
      blocks.push({ type: 'number', content: contentStr, lang: numMatch ? numMatch[1] : '1' });
    } else {
      blocks.push({ type: 'p', content: line });
    }
  }

  if (inCodeBlock && codeBuffer.length > 0) {
    blocks.push({ type: 'code', content: codeBuffer.join('\n'), lang: codeLang });
  }

  if (blocks.length === 0 && isTyping) {
    return (
      <View style={[{ width: '100%' }, style]}>
        <View style={mdStyles.paragraph}>
          <Text style={mdStyles.bodyText}>
            <BlinkingCursor style={mdStyles.bodyText} />
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[{ width: '100%' }, style]}>
      {blocks.map((block, index) => {
        const isLastBlock = index === blocks.length - 1;
        const showCursor = isLastBlock && isTyping;

        if (block.type === 'code') {
          return (
            <View key={index} style={mdStyles.codeBlock}>
              {block.lang ? (
                <View style={mdStyles.codeHeader}>
                  <Text style={mdStyles.codeLang}>{block.lang}</Text>
                </View>
              ) : null}
              <Text style={mdStyles.codeText}>
                {block.content}
                {showCursor && <BlinkingCursor style={mdStyles.codeText} />}
              </Text>
            </View>
          );
        }

        if (block.type === 'h1') {
          return (
            <Text key={index} style={mdStyles.h1}>
              {block.content}
              {showCursor && <BlinkingCursor style={mdStyles.h1} />}
            </Text>
          );
        }

        if (block.type === 'h2') {
          return (
            <Text key={index} style={mdStyles.h2}>
              {block.content}
              {showCursor && <BlinkingCursor style={mdStyles.h2} />}
            </Text>
          );
        }

        if (block.type === 'h3') {
          return (
            <Text key={index} style={mdStyles.h3}>
              {block.content}
              {showCursor && <BlinkingCursor style={mdStyles.h3} />}
            </Text>
          );
        }

        if (block.type === 'bullet') {
          return (
            <View key={index} style={mdStyles.listItem}>
              <Text style={mdStyles.bullet}>•</Text>
              {renderFormattedInlineText(block.content, mdStyles.bodyText, showCursor)}
            </View>
          );
        }

        if (block.type === 'number') {
          return (
            <View key={index} style={mdStyles.listItem}>
              <Text style={mdStyles.number}>{block.lang}.</Text>
              {renderFormattedInlineText(block.content, mdStyles.bodyText, showCursor)}
            </View>
          );
        }

        return (
          <View key={index} style={mdStyles.paragraph}>
            {renderFormattedInlineText(block.content, mdStyles.bodyText, showCursor)}
          </View>
        );
      })}
    </View>
  );
};

const AnimatedAssistantResponse = ({
  item,
  onTypingProgress,
  onTypingComplete,
  onCopy,
}: {
  item: Message;
  onTypingProgress?: () => void;
  onTypingComplete?: () => void;
  onCopy: (content: string) => void;
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);
  const [displayedContent, setDisplayedContent] = useState(item.isAnimated ? '' : item.content);
  const [isTyping, setIsTyping] = useState(!!item.isAnimated);

  const fadeAnim = useRef(new Animated.Value(item.isAnimated ? 0 : 1)).current;
  const translateYAnim = useRef(new Animated.Value(item.isAnimated ? 8 : 0)).current;
  const copyFadeAnim = useRef(new Animated.Value(item.isAnimated ? 0 : 1)).current;

  const lastScrollTime = useRef(0);

  useEffect(() => {
    if (item.isAnimated) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(translateYAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();

      const fullText = item.content;
      let currentIndex = 0;
      const intervalMs = 16;

      const timer = setInterval(() => {
        if (currentIndex < fullText.length) {
          const remaining = fullText.length - currentIndex;
          let step = 1;
          if (remaining > 500) {
            step = 5;
          } else if (remaining > 200) {
            step = 3;
          } else if (remaining > 80) {
            step = 2;
          } else {
            step = 1;
          }

          currentIndex = Math.min(fullText.length, currentIndex + step);
          setDisplayedContent(fullText.slice(0, currentIndex));

          const now = Date.now();
          if (now - lastScrollTime.current > 70 && onTypingProgress) {
            lastScrollTime.current = now;
            onTypingProgress();
          }
        } else {
          clearInterval(timer);
          setIsTyping(false);
          item.isAnimated = false;

          Animated.timing(copyFadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }).start();

          if (onTypingComplete) {
            onTypingComplete();
          }
        }
      }, intervalMs);

      return () => {
        clearInterval(timer);
      };
    } else {
      setDisplayedContent(item.content);
      setIsTyping(false);
    }
  }, [item.content, item.isAnimated]);

  return (
    <Animated.View
      style={[
        styles.assistantResponseContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: translateYAnim }],
        },
      ]}>
      {item.image ? (
        <Image
          source={{ uri: item.image }}
          style={styles.assistantGeneratedImage}
          resizeMode="cover"
        />
      ) : null}
      <MarkdownRenderer content={displayedContent} isTyping={isTyping} />

      <Animated.View style={[styles.assistantActionBar, { opacity: copyFadeAnim }]}>
        <TouchableOpacity
          onPress={() => onCopy(item.content)}
          style={styles.copyButton}
          activeOpacity={0.7}>
          <Copy size={14} color="#6B7280" />
          <Text style={styles.copyButtonText}>Copy</Text>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
};

export default function ChatUI() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const { agentName, agentPrompt, agentId, agentType, initialText, chatId: initialChatId } = useLocalSearchParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>();
  const [loading, setLoading] = useState<boolean>(false);
  const flatListRef = useRef<FlatList>(null);
  const [file, setFile] = useState<string | null>(null);
  const [currentChatId, setCurrentChatId] = useState<string | number | null>(
    initialChatId ? String(initialChatId) : null
  );

  const scrollToBottom = (animated = true) => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated });
    }, 100);
  };

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      headerTitle: agentName || 'AI Chat',
      headerStyle: {
        backgroundColor: colors.BACKGROUND,
      },
      headerTitleStyle: {
        color: colors.TEXT,
      },
      headerShadowVisible: false,
      headerRight: () => (
        <TouchableOpacity style={{ marginRight: 8 }}>
          <LucideEdit size={22} color={colors.PRIMARY} />
        </TouchableOpacity>
      )
    });
  }, [agentName, colors]);

  // Load chat history if opening an existing conversation
  useEffect(() => {
    if (initialChatId) {
      loadChatHistory(initialChatId.toString());
    }
  }, [initialChatId]);

  const loadChatHistory = async (id: string) => {
    setLoading(true);
    try {
      const res = await getChatByIdApi(id);
      if (res?.success && res?.chat?.messages) {
        setMessages(res.chat.messages);
        setCurrentChatId(res.chat.id);
      }
    } catch (err) {
      console.error('Failed to load chat history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialText) {
      setInput(initialText.toString());
    }

    if (agentPrompt && messages.length === 0) {
      setMessages([
        { role: 'system', content: agentPrompt.toString() }
      ]);
    }
  }, [agentPrompt, initialText]);

  useEffect(() => {
    if (messages.length > 0 || loading) {
      scrollToBottom();
    }
  }, [messages.length, loading]);

  const onSendMessage = async () => {
    if ((!input?.trim() && !file) || loading) return;

    Keyboard.dismiss();

    const currentInput = input?.trim() || '';
    const currentFile = file;

    // Optimistically add user message to UI
    const userMsgId = String(Date.now());
    const userMessage: Message = {
      id: userMsgId,
      role: 'user',
      content: currentInput,
      image: currentFile || null,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setFile(null);
    setLoading(true);
    scrollToBottom();

    try {
      // Step 1: Upload image to Cloudinary if user attached an image
      let cloudinaryUrl: string | null = null;
      if (currentFile) {
        cloudinaryUrl = await uploadImageApi(currentFile);
        if (cloudinaryUrl) {
          userMessage.image = cloudinaryUrl;
          setMessages((prev) =>
            prev.map((m) => (m.id === userMsgId ? { ...m, image: cloudinaryUrl } : m))
          );
        }
      }

      // Step 2: Invoke AI model or Image Generator
      let promptContent = currentInput;
      if (cloudinaryUrl && !promptContent) {
        promptContent = 'Describe this image or generate a creative caption for it.';
      }

      let aiResponseText = '';
      let generatedImageUrl: string | null = null;

      const isImageAgent =
        agentType === 'image' ||
        agentName?.toString().toLowerCase().includes('image generator') ||
        agentPrompt?.toString().toLowerCase().includes('image generator');

      if (isImageAgent) {
        generatedImageUrl = await GenerateImageApi(promptContent);
        aiResponseText = `Here is the image generated for: "${promptContent}"`;
      } else {
        // Build payload including system prompt and image URLs
        const aiPayload: any[] = [];

        // Add system prompt for agent context
        const systemMsg = messages.find((m) => m.role === 'system');
        if (systemMsg) {
          aiPayload.push({ role: 'system', content: systemMsg.content });
        } else if (agentPrompt) {
          aiPayload.push({ role: 'system', content: agentPrompt.toString() });
        }

        // Add conversation history with image context
        messages
          .filter((m) => m.role !== 'system')
          .forEach((m) => {
            let contentText = m.content || '';
            if (m.image && !contentText.includes(m.image)) {
              contentText = `${contentText ? contentText + '\n\n' : ''}[Attached Image URL: ${m.image}]`;
            }
            aiPayload.push({ role: m.role, content: contentText });
          });

        // Add current user message with prompt & image reference
        let currentUserContent = promptContent;
        if (cloudinaryUrl) {
          if (!currentInput) {
            currentUserContent = `Please analyze the uploaded image at this URL and generate a creative, catchy caption with hashtags: ${cloudinaryUrl}`;
          } else {
            currentUserContent = `${currentInput}\n\n[Uploaded Image URL: ${cloudinaryUrl}]`;
          }
        }

        aiPayload.push({
          role: 'user',
          content: currentUserContent,
        });

        const aiResult = await AIChatModel(aiPayload);
        aiResponseText =
          aiResult?.aiResponse || aiResult?.content || 'Here is a creative response for your request!';
      }

      const aiMessage: Message = {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: aiResponseText,
        image: generatedImageUrl,
        isAnimated: true,
      };

      setMessages((prev) => [...prev, aiMessage]);

      // Step 3: Save complete turn (User + AI message) to Neon PostgreSQL database
      const saveResult = await saveChatApi({
        chatId: currentChatId,
        agentId: agentId ? String(agentId) : null,
        messages: [
          {
            role: 'user',
            content: currentInput,
            image: cloudinaryUrl,
          },
          {
            role: 'assistant',
            content: aiResponseText,
            image: generatedImageUrl,
          },
        ],
      });

      if (saveResult?.success && saveResult?.chat?.id) {
        setCurrentChatId(saveResult.chat.id);
      }
    } catch (error) {
      console.error('Error in onSendMessage:', error);
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  };

  const CopyToClipboard = async (message: string) => {
    await Clipboard.setStringAsync(message);
    if (Platform.OS === 'android') {
      ToastAndroid.show('Copied to clipboard', ToastAndroid.BOTTOM);
    } else {
      alert('Copied to clipboard');
    }
  };

  const PickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.5,
    });

    if (!result.canceled) {
      setFile(result.assets[0].uri);
    }
  };

  return (
    <KeyboardAvoidingView
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 80}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item, index) => item.id ? String(item.id) : index.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollToBottom(true)}
        onLayout={() => scrollToBottom(false)}
        //@ts-ignore
        renderItem={({ item }) => item.role !== 'system' && (
          item.role === 'user' ? (
            <View style={styles.userMessageContainer}>
              {item.image ? (
                <Image
                  source={{ uri: item.image }}
                  style={styles.userMessageImage}
                  resizeMode="cover"
                />
              ) : null}
              {item.content ? <Text style={styles.userMessageText}>{item.content}</Text> : null}
            </View>
          ) : (
            <AnimatedAssistantResponse
              item={item}
              onTypingProgress={() => scrollToBottom(false)}
              onTypingComplete={() => scrollToBottom(true)}
              onCopy={CopyToClipboard}
            />
          )
        )}
        ListFooterComponent={
          loading ? (
            <View style={styles.assistantResponseContainer}>
              <TypingIndicator />
            </View>
          ) : null
        }
      />

      {/* Input box */}
      <View style={styles.inputContainer}>
        {file && (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: file }} style={styles.previewImage} />
            <TouchableOpacity style={styles.removeImageButton} onPress={() => setFile(null)}>
              <X size={12} color={colors.WHITE} />
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity style={styles.plusButton} onPress={PickImage}>
          <Plus size={24} color={colors.PRIMARY} />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder='Type a message...'
          placeholderTextColor={colors.PLACEHOLDER}
          onChangeText={(v) => setInput(v)}
          value={input}
          multiline={true}
          scrollEnabled={true}
        />
        <TouchableOpacity style={[styles.sendButton, loading && { opacity: 0.6 }]} onPress={onSendMessage} disabled={loading}>
          <SendIcon color={colors.WHITE} size={18} style={{ marginLeft: 2 }} />
        </TouchableOpacity>
      </View>

    </KeyboardAvoidingView>
  )
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
    },
    listContent: {
      paddingHorizontal: 14,
      paddingVertical: 11,
    },
    userMessageContainer: {
      alignSelf: 'flex-end',
      backgroundColor: colors.PRIMARY,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 20,
      borderBottomRightRadius: 4,
      maxWidth: '85%',
      marginVertical: 6,
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.12,
      shadowRadius: 3,
      elevation: 1,
    },
    userMessageImage: {
      width: 200,
      height: 180,
      borderRadius: 12,
      marginBottom: 6,
    },
    userMessageText: {
      color: colors.WHITE,
      fontSize: 16,
      lineHeight: 22,
    },
    assistantResponseContainer: {
      width: '100%',
      alignSelf: 'stretch',
      backgroundColor: colors.SURFACE,
      paddingVertical: 14,
      paddingHorizontal: 16,
      marginVertical: 8,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
      elevation: 1,
    },
    assistantGeneratedImage: {
      width: '100%',
      height: 240,
      borderRadius: 12,
      marginBottom: 12,
      backgroundColor: colors.CARD_ALT,
    },
    assistantActionBar: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      alignItems: 'center',
      marginTop: 10,
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: colors.DIVIDER,
    },
    copyButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingVertical: 4,
      paddingHorizontal: 10,
      borderRadius: 6,
      backgroundColor: colors.CARD_ALT,
      borderWidth: 1,
      borderColor: colors.BORDER,
    },
    copyButtonText: {
      fontSize: 12,
      color: colors.TEXT_SECONDARY,
      fontWeight: '500',
    },
    inputContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-end',
      paddingHorizontal: 10,
      paddingVertical: 6,
      backgroundColor: colors.SURFACE,
      borderWidth: 1,
      borderColor: colors.BORDER,
      borderRadius: 24,
      marginBottom: Platform.OS === 'ios' ? 20 : 15,
      marginHorizontal: 8,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 3,
    },
    plusButton: {
      marginRight: 3,
      padding: 6,
      marginBottom: Platform.OS === 'ios' ? 2 : 0,
      justifyContent: 'center',
      alignItems: 'center',
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: colors.TEXT,
      paddingVertical: 5,
      paddingHorizontal: 2,
      maxHeight: 120,
      minHeight: 40,
      textAlignVertical: 'center',
    },
    sendButton: {
      backgroundColor: colors.PRIMARY,
      borderRadius: 20,
      width: 38,
      height: 38,
      marginBottom: Platform.OS === 'ios' ? 2 : 0,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 3,
      elevation: 2,
      marginLeft: 7
    },
    imagePreviewContainer: {
      width: '100%',
      position: 'relative',
      marginBottom: 8,
      marginTop: 4,
      paddingLeft: 4,
    },
    previewImage: {
      width: 56,
      height: 56,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.BORDER,
    },
    removeImageButton: {
      position: 'absolute',
      top: -6,
      left: 44,
      backgroundColor: colors.ERROR,
      borderRadius: 10,
      width: 20,
      height: 20,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 10,
      elevation: 3,
      shadowColor: colors.BLACK,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
    }
  });

const mdStyles = StyleSheet.create({
  bodyText: {
    fontSize: 16,
    lineHeight: 25,
    color: '#1F2937',
  },
  paragraph: {
    marginBottom: 8,
  },
  h1: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginTop: 12,
    marginBottom: 6,
    lineHeight: 28,
  },
  h2: {
    fontSize: 19,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 10,
    marginBottom: 4,
    lineHeight: 24,
  },
  h3: {
    fontSize: 17,
    fontWeight: '600',
    color: '#374151',
    marginTop: 8,
    marginBottom: 4,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 3,
    paddingLeft: 4,
  },
  bullet: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4B5563',
    marginRight: 8,
    fontWeight: 'bold',
  },
  number: {
    fontSize: 15,
    lineHeight: 24,
    color: '#4B5563',
    marginRight: 8,
    fontWeight: '600',
  },
  codeBlock: {
    backgroundColor: '#1E1E2E',
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
    width: '100%',
  },
  codeHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#313244',
    paddingBottom: 4,
    marginBottom: 6,
  },
  codeLang: {
    fontSize: 12,
    color: '#CDD6F4',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    textTransform: 'lowercase',
  },
  codeText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#F8F8F2',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});