import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useRouter, useFocusEffect } from 'expo-router';
import { MessageSquare, Trash2, ChevronRight, Clock, Filter } from 'lucide-react-native';
import { deleteChatApi, getChatsApi, getAgentsApi } from '@/share/GlobalApi';
import { Agents } from '@/share/AgentList';
import { useNavigation } from '@react-navigation/native'
import { useTheme, ThemeColors } from '@/share/ThemeContext';

type Message = {
  id: number;
  role: string;
  content: string;
  image?: string | null;
  createdAt: string;
};

type ChatItem = {
  id: number;
  title: string;
  agentId?: string | null;
  image?: string | null;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
};

type CustomAgent = {
  id: number;
  agentName: string;
  instruction: string;
  icon?: string | null;
};

export default function History() {
  const router = useRouter();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const [chats, setChats] = useState<ChatItem[]>([]);
  const [customAgents, setCustomAgents] = useState<CustomAgent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [selectedAgent, setSelectedAgent] = useState<string>('All');

  const fetchHistoryData = async () => {
    try {
      const [chatsRes, agentsRes] = await Promise.all([
        getChatsApi(),
        getAgentsApi(),
      ]);

      if (agentsRes?.success && Array.isArray(agentsRes.agents)) {
        setCustomAgents(agentsRes.agents);
      }

      if (chatsRes?.success && Array.isArray(chatsRes.chats)) {
        setChats(chatsRes.chats);
      }
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchHistoryData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistoryData();
  };

  const handleDeleteChat = (chatId: number) => {
    Alert.alert(
      'Delete Conversation',
      'Are you sure you want to delete this chat history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setChats((prev) => prev.filter((c) => c.id !== chatId));
            await deleteChatApi(chatId);
          },
        },
      ]
    );
  };

  const getAgentForChat = useCallback(
    (chat: ChatItem) => {
      const imageStr = chat.image || '';
      const agentIdStr = chat.agentId ? String(chat.agentId) : '';

      // 1. Check if chat image or agentId directly specifies a custom agent
      if (imageStr.includes('custom_') || agentIdStr.includes('custom_')) {
        const rawCustomId = (imageStr || agentIdStr)
          .replace('agent_custom_', '')
          .replace('custom_', '')
          .replace('agent_', '');
        const foundCustom = customAgents.find((a) => String(a.id) === String(rawCustomId));
        if (foundCustom) {
          return {
            id: `custom_${foundCustom.id}`,
            name: foundCustom.agentName,
            icon: foundCustom.icon || '🤖',
            prompt: foundCustom.instruction,
            isCustom: true,
          };
        }
      }

      // 2. Check by cleaned ID prefix 'agent_'
      let cleanId = '';
      if (imageStr.startsWith('agent_')) {
        cleanId = imageStr.replace('agent_', '');
      } else if (agentIdStr) {
        cleanId = agentIdStr.replace('agent_', '');
      }

      if (cleanId) {
        if (cleanId.startsWith('custom_')) {
          const rawId = cleanId.replace('custom_', '');
          const foundCustom = customAgents.find((a) => String(a.id) === String(rawId));
          if (foundCustom) {
            return {
              id: `custom_${foundCustom.id}`,
              name: foundCustom.agentName,
              icon: foundCustom.icon || '🤖',
              prompt: foundCustom.instruction,
              isCustom: true,
            };
          }
        }

        // Try static agents first
        const foundStatic = Agents.find((a) => String(a.id) === String(cleanId));
        if (foundStatic) {
          return {
            id: foundStatic.id,
            name: foundStatic.name,
            image: foundStatic.image,
            prompt: foundStatic.prompt,
            isCustom: false,
          };
        }

        // Try custom agents
        const foundCustom = customAgents.find((a) => String(a.id) === String(cleanId));
        if (foundCustom) {
          return {
            id: `custom_${foundCustom.id}`,
            name: foundCustom.agentName,
            icon: foundCustom.icon || '🤖',
            prompt: foundCustom.instruction,
            isCustom: true,
          };
        }
      }

      // 3. Fallback: match by title against custom agents, then static agents
      if (chat.title) {
        const lowerTitle = chat.title.toLowerCase();
        const foundCustomByTitle = customAgents.find(
          (a) =>
            lowerTitle.includes(a.agentName.toLowerCase()) ||
            a.agentName.toLowerCase().includes(lowerTitle)
        );
        if (foundCustomByTitle) {
          return {
            id: `custom_${foundCustomByTitle.id}`,
            name: foundCustomByTitle.agentName,
            icon: foundCustomByTitle.icon || '🤖',
            prompt: foundCustomByTitle.instruction,
            isCustom: true,
          };
        }

        const foundStaticByTitle = Agents.find(
          (a) =>
            lowerTitle.includes(a.name.toLowerCase()) ||
            a.name.toLowerCase().includes(lowerTitle)
        );
        if (foundStaticByTitle) {
          return {
            id: foundStaticByTitle.id,
            name: foundStaticByTitle.name,
            image: foundStaticByTitle.image,
            prompt: foundStaticByTitle.prompt,
            isCustom: false,
          };
        }
      }

      // 4. Default fallback: first static agent
      return {
        id: Agents[0].id,
        name: Agents[0].name,
        image: Agents[0].image,
        prompt: Agents[0].prompt,
        isCustom: false,
      };
    },
    [customAgents]
  );

  // Extract unique Agent names from history chats
  const availableFilterOptions = useMemo(() => {
    const agentNamesSet = new Set<string>();
    chats.forEach((chat) => {
      const agent = getAgentForChat(chat);
      if (agent?.name) {
        agentNamesSet.add(agent.name);
      }
    });
    return ['All', ...Array.from(agentNamesSet)];
  }, [chats, getAgentForChat]);

  // Filter chats by selected Agent name
  const filteredChats = useMemo(() => {
    if (selectedAgent === 'All') return chats;
    return chats.filter((chat) => getAgentForChat(chat).name === selectedAgent);
  }, [chats, selectedAgent, getAgentForChat]);

  const openChat = (chat: ChatItem, agent?: any) => {
    const activeAgent = agent || getAgentForChat(chat);
    router.push({
      pathname: '/chat',
      params: {
        chatId: chat.id.toString(),
        agentName: activeAgent?.name || 'AI Assistant',
        agentId: activeAgent?.id ? String(activeAgent.id) : (chat.agentId || ''),
        agentPrompt: activeAgent?.prompt || '',
      },
    });
  };

  const formatTime = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMins = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMins < 1) return 'Just now';
    if (diffInMins < 60) return `${diffInMins}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays}d ago`;

    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const renderChatItem = ({ item }: { item: ChatItem }) => {
    const agent = getAgentForChat(item);
    const lastMessage = item.messages?.length > 0 ? item.messages[item.messages.length - 1] : null;
    const previewText = lastMessage?.content || (lastMessage?.image ? '📷 Image attachment' : 'No messages yet');

    return (
      <TouchableOpacity
        style={styles.chatCard}
        activeOpacity={0.7}
        onPress={() => openChat(item, agent)}>
        <View style={styles.cardHeader}>
          <View style={styles.agentInfoRow}>
            {agent?.isCustom || agent?.icon ? (
              <View style={styles.customAvatarBadge}>
                <Text style={styles.customAvatarEmoji}>{agent.icon || '🤖'}</Text>
              </View>
            ) : agent?.image ? (
              <Image source={agent.image} style={styles.agentAvatar} />
            ) : (
              <View style={styles.defaultAvatar}>
                <MessageSquare size={20} color={colors.PRIMARY} />
              </View>
            )}
            <View style={styles.headerTextContainer}>
              <Text style={styles.agentNameText}>{agent?.name || 'AI Assistant'}</Text>
              <View style={styles.timeRow}>
                <Clock size={12} color={colors.TEXT_SECONDARY} />
                <Text style={styles.timeText}>{formatTime(item.updatedAt || item.createdAt)}</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.deleteButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={() => handleDeleteChat(item.id)}>
            <Trash2 size={18} color={colors.ERROR} />
          </TouchableOpacity>
        </View>

        <Text style={styles.chatTitle} numberOfLines={2}>
          {item.title || 'Untitled Conversation'}
        </Text>

        <View style={styles.cardFooter}>
          <Text style={styles.previewText} numberOfLines={1}>
            {previewText}
          </Text>
          <ChevronRight size={18} color={colors.PLACEHOLDER} />
        </View>
      </TouchableOpacity>
    );
  };

  useEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            backgroundColor: colors.CARD_ALT,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: colors.BORDER,
          }}>
            <Clock size={16} color={colors.PRIMARY} />
          </View>
          <Text style={{ color: colors.TEXT, fontWeight: '800', fontSize: 19, letterSpacing: -0.3 }}>Chat History</Text>
        </View>
      ),
      headerTitleAlign: 'center',
      headerShadowVisible: false,
      headerStyle: {
        backgroundColor: colors.BACKGROUND,
      },
    });
  }, [navigation, colors]);

  return (
    <View style={styles.container}>

      {/* Filter Options Bar */}
      {chats.length > 0 && availableFilterOptions.length > 1 && (
        <View style={styles.filterBarWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScrollContent}>
            {availableFilterOptions.map((agentName) => {
              const isSelected = selectedAgent === agentName;
              return (
                <TouchableOpacity
                  key={agentName}
                  style={[styles.filterChip, isSelected && styles.filterChipSelected]}
                  onPress={() => setSelectedAgent(agentName)}
                  activeOpacity={0.7}>
                  <Text style={[styles.filterChipText, isSelected && styles.filterChipTextSelected]}>
                    {agentName}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.PRIMARY} />
          <Text style={styles.loadingText}>Loading chat history...</Text>
        </View>
      ) : chats.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <MessageSquare size={44} color={colors.PRIMARY} />
          </View>
          <Text style={styles.emptyTitle}>No Chat History Yet</Text>
          <Text style={styles.emptySubtitle}>
            Conversations with AI Agents will be saved here so you can continue anytime.
          </Text>
          <TouchableOpacity style={styles.exploreButton} onPress={() => router.push('/')}>
            <Text style={styles.exploreButtonText}>Explore AI Agents</Text>
          </TouchableOpacity>
        </View>
      ) : filteredChats.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Filter size={40} color={colors.PRIMARY} />
          </View>
          <Text style={styles.emptyTitle}>No Chats for {selectedAgent}</Text>
          <Text style={styles.emptySubtitle}>
            You don't have any saved conversations with {selectedAgent}.
          </Text>
          <TouchableOpacity style={styles.exploreButton} onPress={() => setSelectedAgent('All')}>
            <Text style={styles.exploreButtonText}>Show All Chats</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredChats}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderChatItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.PRIMARY]}
              tintColor={colors.PRIMARY}
            />
          }
        />
      )}
    </View>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
    },
    headerBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 10,
      gap: 8,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: '700',
      color: colors.TEXT,
    },
    badgeContainer: {
      backgroundColor: colors.PRIMARY_LIGHT,
      paddingHorizontal: 10,
      paddingVertical: 2,
      borderRadius: 12,
    },
    badgeText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.PRIMARY,
    },
    filterBarWrapper: {
      paddingBottom: 12,
    },
    filterScrollContent: {
      paddingHorizontal: 20,
      gap: 8,
      alignItems: 'center',
    },
    filterChip: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.SURFACE,
      borderWidth: 1,
      borderColor: colors.BORDER,
    },
    filterChipSelected: {
      backgroundColor: colors.PRIMARY,
      borderColor: colors.PRIMARY,
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.18,
      shadowRadius: 3,
      elevation: 2,
    },
    filterChipText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.TEXT_SECONDARY,
    },
    filterChipTextSelected: {
      color: colors.WHITE,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      marginTop: 12,
      fontSize: 15,
      color: colors.TEXT_SECONDARY,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingBottom: 100,
    },
    chatCard: {
      backgroundColor: colors.SURFACE,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    agentInfoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    agentAvatar: {
      width: 38,
      height: 38,
      borderRadius: 19,
    },
    customAvatarBadge: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.CARD_ALT,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.PRIMARY_LIGHT,
    },
    customAvatarEmoji: {
      fontSize: 20,
    },
    defaultAvatar: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.CARD_ALT,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTextContainer: {
      justifyContent: 'center',
    },
    agentNameText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.PRIMARY,
    },
    timeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 2,
    },
    timeText: {
      fontSize: 12,
      color: colors.TEXT_SECONDARY,
    },
    deleteButton: {
      padding: 6,
    },
    chatTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.TEXT,
      marginBottom: 8,
    },
    cardFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 6,
      borderTopWidth: 1,
      borderTopColor: colors.DIVIDER,
    },
    previewText: {
      flex: 1,
      fontSize: 13,
      color: colors.TEXT_SECONDARY,
      marginRight: 8,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 32,
    },
    emptyIconCircle: {
      width: 84,
      height: 84,
      borderRadius: 42,
      backgroundColor: colors.CARD_ALT,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.TEXT,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: colors.TEXT_SECONDARY,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: 24,
    },
    exploreButton: {
      backgroundColor: colors.PRIMARY,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 24,
    },
    exploreButtonText: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.WHITE,
    },
  });