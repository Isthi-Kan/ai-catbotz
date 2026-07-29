import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator
} from 'react-native'
import React, { useEffect, useState, useMemo } from 'react'
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import EmojiPicker from 'rn-emoji-keyboard'
import { createAgentApi, editAgentApi } from '@/share/GlobalApi';
import { useTheme, ThemeColors } from '@/share/ThemeContext';

export default function CreateAgent() {
  const navigation = useNavigation();
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const isEditing = !!params.id;
  const agentId = params.id ? String(params.id) : null;

  const [emoji, setEmoji] = useState<string>(params.icon ? String(params.icon) : '🤖');
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [agentName, setAgentName] = useState<string>(params.agentName ? String(params.agentName) : '');
  const [instruction, setInstruction] = useState<string>(params.instruction ? String(params.instruction) : '');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      headerTitle: isEditing ? 'Edit Agent' : 'Create Agent',
      headerBackTitle: '',
      headerStyle: {
        backgroundColor: colors.SURFACE,
      },
      headerTitleStyle: {
        fontWeight: '700',
        color: colors.TEXT,
      },
      headerShadowVisible: false,
    });
  }, [navigation, isEditing, colors]);

  const handleSubmitAgent = async () => {
    if (!agentName.trim()) {
      Alert.alert('Validation Error', 'Please enter an agent name.');
      return;
    }
    if (!instruction.trim()) {
      Alert.alert('Validation Error', 'Please enter agent instructions.');
      return;
    }

    setLoading(true);
    try {
      let res;
      if (isEditing && agentId) {
        res = await editAgentApi(agentId, {
          agentName: agentName.trim(),
          instruction: instruction.trim(),
          icon: emoji,
        });
      } else {
        res = await createAgentApi({
          agentName: agentName.trim(),
          instruction: instruction.trim(),
          icon: emoji,
        });
      }

      if (res && res.success) {
        Alert.alert(
          'Success',
          isEditing ? 'Agent updated successfully!' : 'Agent created successfully!',
          [{ text: 'OK', onPress: () => router.back() }]
        );
      } else {
        Alert.alert('Error', res?.message || (isEditing ? 'Failed to update agent' : 'Failed to create agent'));
      }
    } catch (error: any) {
      console.error('Submit agent error:', error);
      Alert.alert('Error', 'An error occurred while saving the agent.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* Avatar Picker Card */}
        <View style={styles.avatarCard}>
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={() => setIsOpen(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.emojiText}>{emoji}</Text>
            <View style={styles.editBadge}>
              <Text style={styles.editBadgeText}>✏️</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setIsOpen(true)}
            style={styles.changeAvatarBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.changeAvatarText}>Choose Avatar Emoji</Text>
          </TouchableOpacity>

          <EmojiPicker
            onEmojiSelected={(event) => setEmoji(event.emoji)}
            open={isOpen}
            onClose={() => setIsOpen(false)}
          />
        </View>

        {/* Form Input Card */}
        <View style={styles.formCard}>
          {/* Agent Name Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Agent Name</Text>
            <TextInput
              placeholder="e.g. Travel Planner"
              placeholderTextColor={colors.PLACEHOLDER}
              style={styles.input}
              value={agentName}
              onChangeText={(v) => setAgentName(v)}
              editable={!loading}
            />
          </View>

          {/* Instruction Input */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Instructions</Text>
              <Text style={styles.labelHint}>System Prompt</Text>
            </View>
            <TextInput
              placeholder="e.g. You are a helpful assistant that provides travel recommendations."
              placeholderTextColor={colors.PLACEHOLDER}
              style={[styles.input, styles.multilineInput]}
              multiline={true}
              numberOfLines={5}
              textAlignVertical="top"
              value={instruction}
              onChangeText={(v) => setInstruction(v)}
              editable={!loading}
            />

          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, loading && { opacity: 0.7 }]}
          activeOpacity={0.85}
          onPress={handleSubmitAgent}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.WHITE} />
          ) : (
            <Text style={styles.submitButtonText}>
              {isEditing ? 'Update Agent' : 'Create Agent'}
            </Text>
          )}
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
    },
    scrollContent: {
      padding: 20,
      paddingBottom: 40,
    },
    headerSection: {
      marginBottom: 20,
    },
    pageTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.TEXT,
      letterSpacing: -0.5,
    },
    pageSubtitle: {
      fontSize: 14,
      color: colors.TEXT_SECONDARY,
      marginTop: 4,
      lineHeight: 20,
    },
    avatarCard: {
      backgroundColor: colors.SURFACE,
      borderRadius: 24,
      padding: 24,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 16,
      elevation: 3,
      marginBottom: 20,
    },
    avatarContainer: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: colors.CARD_ALT,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: colors.PRIMARY_LIGHT,
      position: 'relative',
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 10,
      elevation: 4,
    },
    emojiText: {
      fontSize: 48,
    },
    editBadge: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      backgroundColor: colors.WHITE,
      borderRadius: 14,
      width: 28,
      height: 28,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: colors.PRIMARY_LIGHT,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 2,
    },
    editBadgeText: {
      fontSize: 12,
    },
    changeAvatarBtn: {
      marginTop: 14,
      backgroundColor: colors.CARD_ALT,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.BORDER,
    },
    changeAvatarText: {
      color: colors.PRIMARY,
      fontSize: 13,
      fontWeight: '700',
    },
    formCard: {
      backgroundColor: colors.SURFACE,
      borderRadius: 24,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 16,
      elevation: 3,
    },
    inputGroup: {
      marginBottom: 18,
    },
    labelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    label: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.TEXT,
      marginBottom: 8,
    },
    labelHint: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.PRIMARY,
    },
    input: {
      backgroundColor: colors.BACKGROUND,
      borderWidth: 1.5,
      borderColor: colors.BORDER,
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 15,
      color: colors.TEXT,
    },
    multilineInput: {
      height: 140,
      paddingTop: 14,
      lineHeight: 22,
    },
    helperText: {
      fontSize: 12,
      color: colors.TEXT_SECONDARY,
      marginTop: 6,
      lineHeight: 16,
    },
    submitButton: {
      backgroundColor: colors.PRIMARY,
      paddingVertical: 16,
      borderRadius: 18,
      marginTop: 44,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 14,
      elevation: 6,
    },
    submitButtonText: {
      color: colors.WHITE,
      fontWeight: '800',
      fontSize: 17,
      letterSpacing: 0.2,
    },
  });
