import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Alert,
  Image
} from 'react-native'
import React, { useState, useCallback, useEffect, useMemo } from 'react'
import AgentBanner from '@/components/Home/AgentBanner'
import { getAgentsApi, deleteAgentApi } from '@/share/GlobalApi'
import { useRouter, useFocusEffect } from 'expo-router'
import { Bot, Sparkles, MessageSquare, Pencil, Trash2 } from 'lucide-react-native'
import { useNavigation } from '@react-navigation/native'
import { useTheme, ThemeColors } from '@/share/ThemeContext'

type AgentItem = {
  id: number;
  agentName: string;
  instruction: string;
  icon?: string;
  createdAt?: string;
}

export default function Explore() {
  const router = useRouter();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const [agents, setAgents] = useState<AgentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchUserAgents = async () => {
    try {
      const res = await getAgentsApi();
      if (res && res.success && Array.isArray(res.agents)) {
        setAgents(res.agents);
      }
    } catch (error) {
      console.error('Error loading custom agents:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchUserAgents();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchUserAgents();
  };

  const handleAgentPress = (agent: AgentItem) => {
    router.push({
      pathname: '/chat',
      params: {
        agentName: agent.agentName,
        agentPrompt: agent.instruction,
        agentId: `custom_${agent.id}`,
      },
    });
  };

  const handleEditAgent = (agent: AgentItem) => {
    router.push({
      pathname: '/pages/CreateAgent',
      params: {
        id: agent.id.toString(),
        agentName: agent.agentName,
        instruction: agent.instruction,
        icon: agent.icon || '🤖',
      },
    });
  };

  const handleDeleteAgent = (agentId: number) => {
    Alert.alert(
      'Delete Agent',
      'Are you sure you want to delete this custom agent?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setAgents((prev) => prev.filter((a) => a.id !== agentId));
            await deleteAgentApi(agentId);
          },
        },
      ]
    );
  };

  const renderAgentCard = ({ item }: { item: AgentItem }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => handleAgentPress(item)}
    >
      <View style={styles.cardHeader}>
        <View style={styles.avatarBadge}>
          <Text style={styles.avatarEmoji}>{item.icon || '🤖'}</Text>
        </View>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.agentTitle} numberOfLines={1}>
            {item.agentName}
          </Text>
          <View style={styles.tagBadge}>
            <Sparkles size={11} color={colors.PRIMARY} />
            <Text style={styles.tagText}>Custom Agent</Text>
          </View>
        </View>

        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => handleEditAgent(item)}
          >
            <Pencil size={17} color={colors.PRIMARY} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => handleDeleteAgent(item.id)}
          >
            <Trash2 size={17} color={colors.ERROR} />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.instructionText} numberOfLines={3}>
        {item.instruction}
      </Text>

      <View style={styles.cardFooter}>
        <Text style={styles.chatActionText}>Start Conversation</Text>
        <View style={styles.chatIconBadge}>
          <MessageSquare size={14} color={colors.WHITE} />
        </View>
      </View>
    </TouchableOpacity>
  );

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
            <Sparkles size={16} color={colors.PRIMARY} />
          </View>
          <Text style={{ color: colors.TEXT, fontWeight: '800', fontSize: 19, letterSpacing: -0.3 }}>Explore</Text>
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
      <FlatList
        data={agents}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderAgentCard}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.PRIMARY]}
            tintColor={colors.PRIMARY}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            {/* Header Banner */}
            <AgentBanner />

            {/* Section Header */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Bot size={20} color={colors.PRIMARY} />
                <Text style={styles.sectionTitle}>My Created Agents</Text>
              </View>
              <Text style={styles.agentCountBadge}>{agents.length} Active</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.PRIMARY} />
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>🤖</Text>
              <Text style={styles.emptyTitle}>No Custom Agents Yet</Text>
              <Text style={styles.emptySubtitle}>
                Tap "Create Now" on the banner above to build your customized AI assistant!
              </Text>
            </View>
          )
        }
      />
    </View>
  )
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
    },
    listContent: {
      padding: 20,
      paddingBottom: 100,
    },
    headerContainer: {
      marginBottom: 16,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 24,
      marginBottom: 14,
    },
    sectionTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.TEXT,
      letterSpacing: -0.3,
    },
    agentCountBadge: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.PRIMARY,
      backgroundColor: colors.CARD_ALT,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.BORDER,
    },
    card: {
      backgroundColor: colors.SURFACE,
      borderRadius: 20,
      padding: 16,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 14,
      elevation: 3,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    avatarBadge: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.CARD_ALT,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: colors.PRIMARY_LIGHT,
      marginRight: 12,
    },
    avatarEmoji: {
      fontSize: 26,
    },
    cardTitleContainer: {
      flex: 1,
      justifyContent: 'center',
    },
    agentTitle: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.TEXT,
      letterSpacing: -0.2,
    },
    tagBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 2,
    },
    tagText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.PRIMARY,
    },
    actionButtonsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginLeft: 8,
    },
    actionBtn: {
      padding: 6,
      borderRadius: 8,
      backgroundColor: colors.CARD_ALT,
    },
    instructionText: {
      fontSize: 13,
      color: colors.TEXT_SECONDARY,
      lineHeight: 19,
      marginBottom: 14,
    },
    cardFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.DIVIDER,
    },
    chatActionText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.PRIMARY,
    },
    chatIconBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.PRIMARY,
      alignItems: 'center',
      justifyContent: 'center',
    },
    loadingContainer: {
      paddingVertical: 40,
      alignItems: 'center',
    },
    emptyCard: {
      backgroundColor: colors.SURFACE,
      borderRadius: 20,
      padding: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 10,
      borderWidth: 1,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 10,
      elevation: 2,
    },
    emptyEmoji: {
      fontSize: 40,
      marginBottom: 8,
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.TEXT,
      marginBottom: 4,
    },
    emptySubtitle: {
      fontSize: 13,
      color: colors.TEXT_SECONDARY,
      textAlign: 'center',
      lineHeight: 18,
    },
  });