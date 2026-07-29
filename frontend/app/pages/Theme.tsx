import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Sun,
  Moon,
  Check,
  Palette,
  Sparkles,
  CheckCircle2,
  Bot,
  MessageCircle,
} from 'lucide-react-native';
import { useTheme, BrightnessMode, ColorTheme } from '@/share/ThemeContext';

export default function ThemeScreen() {
  const router = useRouter();
  const { mode, colorTheme, colors, isDark, setMode, setColorTheme } = useTheme();

  const brightnessOptions: { id: BrightnessMode; label: string; icon: React.ReactNode; desc: string }[] = [
    {
      id: 'light',
      label: 'Light Mode',
      desc: 'Clean & bright appearance',
      icon: <Sun size={24} color={mode === 'light' ? colors.PRIMARY : colors.TEXT_SECONDARY} />,
    },
    {
      id: 'dark',
      label: 'Dark Mode',
      desc: 'Comfortable dark appearance',
      icon: <Moon size={24} color={mode === 'dark' ? colors.PRIMARY : colors.TEXT_SECONDARY} />,
    },
  ];

  const colorOptions: { id: ColorTheme; label: string; primaryColor: string; lightColor: string; desc: string }[] = [
    {
      id: 'blue',
      label: 'Blue',
      primaryColor: '#1ba7ff',
      lightColor: '#93C5FD',
      desc: 'Default tech cyan',
    },
    {
      id: 'pink',
      label: 'Pink',
      primaryColor: '#EC4899',
      lightColor: '#FBCFE8',
      desc: 'Vibrant rose pink',
    },
    {
      id: 'purple',
      label: 'Purple',
      primaryColor: '#8B5CF6',
      lightColor: '#DDD6FE',
      desc: 'Modern violet',
    },
    {
      id: 'green',
      label: 'Green',
      primaryColor: '#10B981',
      lightColor: '#A7F3D0',
      desc: 'Fresh emerald',
    },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.BACKGROUND }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.BACKGROUND}
      />

      {/* Screen Header */}
      <View style={[styles.header, { backgroundColor: colors.BACKGROUND, borderColor: colors.BORDER }]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.SURFACE, borderColor: colors.BORDER }]}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color={colors.TEXT} />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.TEXT }]}>Theme Settings</Text>
          <Text style={[styles.headerSubtitle, { color: colors.TEXT_SECONDARY }]}>Customize your app experience</Text>
        </View>

        <View style={styles.headerRightSpacer} />
      </View>

      <ScrollView
        style={[styles.container, { backgroundColor: colors.BACKGROUND }]}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Section 1: Brightness Theme */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Palette size={18} color={colors.PRIMARY} />
            <Text style={[styles.sectionTitle, { color: colors.TEXT }]}>Brightness Theme</Text>
          </View>
          <Text style={[styles.sectionDesc, { color: colors.TEXT_SECONDARY }]}>
            Switch between crisp light mode and sleek dark mode.
          </Text>

          <View style={styles.brightnessGrid}>
            {brightnessOptions.map((item) => {
              const isSelected = mode === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.brightnessCard,
                    {
                      backgroundColor: colors.SURFACE,
                      borderColor: isSelected ? colors.PRIMARY : colors.BORDER,
                      borderWidth: isSelected ? 2 : 1,
                    },
                    isSelected && {
                      shadowColor: colors.PRIMARY,
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.15,
                      shadowRadius: 8,
                      elevation: 4,
                    },
                  ]}
                  onPress={() => setMode(item.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.brightnessCardHeader}>
                    <View
                      style={[
                        styles.iconBadge,
                        {
                          backgroundColor: isSelected
                            ? `${colors.PRIMARY}18`
                            : colors.CARD_ALT,
                        },
                      ]}
                    >
                      {item.icon}
                    </View>

                    {isSelected ? (
                      <CheckCircle2 size={22} color={colors.PRIMARY} />
                    ) : (
                      <View style={[styles.unselectedRadio, { borderColor: colors.BORDER }]} />
                    )}
                  </View>

                  <Text style={[styles.brightnessLabel, { color: colors.TEXT }]}>
                    {item.label}
                  </Text>
                  <Text style={[styles.brightnessDesc, { color: colors.TEXT_SECONDARY }]}>
                    {item.desc}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Section 2: Color Theme */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Sparkles size={18} color={colors.PRIMARY} />
            <Text style={[styles.sectionTitle, { color: colors.TEXT }]}>Color Theme</Text>
          </View>
          <Text style={[styles.sectionDesc, { color: colors.TEXT_SECONDARY }]}>
            Select your preferred accent color for buttons, tags, and highlights.
          </Text>

          <View style={styles.colorList}>
            {colorOptions.map((item) => {
              const isSelected = colorTheme === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.colorCard,
                    {
                      backgroundColor: colors.SURFACE,
                      borderColor: isSelected ? item.primaryColor : colors.BORDER,
                      borderWidth: isSelected ? 2 : 1,
                    },
                    isSelected && {
                      shadowColor: item.primaryColor,
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.18,
                      shadowRadius: 8,
                      elevation: 4,
                    },
                  ]}
                  onPress={() => setColorTheme(item.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.colorCardLeft}>
                    {/* Circle Color Preview */}
                    <View style={[styles.colorCircleWrapper, { borderColor: `${item.primaryColor}40` }]}>
                      <View style={[styles.colorCircleInner, { backgroundColor: item.primaryColor }]} />
                    </View>

                    <View style={styles.colorTextGroup}>
                      <View style={styles.colorTitleRow}>
                        <Text style={[styles.colorLabel, { color: colors.TEXT }]}>{item.label}</Text>
                        {item.id === 'blue' ? (
                          <View style={[styles.defaultBadge, { backgroundColor: `${item.primaryColor}18` }]}>
                            <Text style={[styles.defaultBadgeText, { color: item.primaryColor }]}>Default</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={[styles.colorDesc, { color: colors.TEXT_SECONDARY }]}>{item.desc}</Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.checkCircle,
                      {
                        backgroundColor: isSelected ? item.primaryColor : 'transparent',
                        borderColor: isSelected ? item.primaryColor : colors.BORDER,
                        borderWidth: isSelected ? 0 : 1.5,
                      },
                    ]}
                  >
                    {isSelected ? <Check size={14} color="#FFFFFF" strokeWidth={3} /> : null}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Section 3: Live Preview Card */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.TEXT, marginBottom: 4 }]}>Theme Preview</Text>
          <Text style={[styles.sectionDesc, { color: colors.TEXT_SECONDARY }]}>
            Live demonstration of your current selection.
          </Text>

          <View style={[styles.previewBox, { backgroundColor: colors.SURFACE, borderColor: colors.BORDER }]}>
            <View style={styles.previewHeader}>
              <View style={[styles.previewBotBadge, { backgroundColor: `${colors.PRIMARY}18` }]}>
                <Bot size={20} color={colors.PRIMARY} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.previewBotTitle, { color: colors.TEXT }]}>CatBotz Assistant</Text>
                <Text style={[styles.previewBotSub, { color: colors.TEXT_SECONDARY }]}>Theme Preview Active</Text>
              </View>
              <View style={[styles.previewTag, { backgroundColor: colors.CARD_ALT }]}>
                <Text style={[styles.previewTagText, { color: colors.PRIMARY }]}>PRO</Text>
              </View>
            </View>

            <View style={[styles.previewChatBubble, { backgroundColor: colors.CARD_ALT, borderColor: colors.BORDER }]}>
              <MessageCircle size={16} color={colors.PRIMARY} style={{ marginRight: 8, marginTop: 2 }} />
              <Text style={[styles.previewChatText, { color: colors.TEXT }]}>
                Hello! Your app looks stunning with the <Text style={{ fontWeight: '800', color: colors.PRIMARY }}>{colorTheme.toUpperCase()}</Text> accent in <Text style={{ fontWeight: '800', color: colors.PRIMARY }}>{mode.toUpperCase()}</Text> mode.
              </Text>
            </View>

            <TouchableOpacity style={[styles.previewButton, { backgroundColor: colors.PRIMARY }]} activeOpacity={0.9}>
              <Text style={styles.previewButtonText}>Primary Action Button</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 20 : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  headerRightSpacer: {
    width: 40,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 28,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sectionDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  brightnessGrid: {
    flexDirection: 'row',
    gap: 14,
  },
  brightnessCard: {
    flex: 1,
    borderRadius: 18,
    padding: 16,
  },
  brightnessCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unselectedRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
  },
  brightnessLabel: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  brightnessDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  colorList: {
    gap: 12,
  },
  colorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    padding: 14,
    paddingHorizontal: 16,
  },
  colorCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  colorCircleWrapper: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorCircleInner: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  colorTextGroup: {
    flex: 1,
  },
  colorTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  colorLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  defaultBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  colorDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewBox: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  previewBotBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewBotTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  previewBotSub: {
    fontSize: 11,
  },
  previewTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  previewTagText: {
    fontSize: 11,
    fontWeight: '800',
  },
  previewChatBubble: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  previewChatText: {
    fontSize: 13,
    lineHeight: 18,
    flex: 1,
  },
  previewButton: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  previewButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
