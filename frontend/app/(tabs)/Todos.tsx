import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
  Animated,
  PanResponder,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bell,
  Calendar,
  Users,
  Palette,
  Utensils,
  Terminal,
  Star,
  Plus,
  Sparkles,
  Trash2,
  Circle,
  CheckCircle2,
} from 'lucide-react-native';
import Colors from '@/share/Colors';
import { useNavigation } from '@react-navigation/native';
import AddTask from '../pages/AddTask';
import Calender, { ScheduleSelection } from '../pages/Calender';
import { createTaskApi, getTasksApi, editTaskApi, deleteTaskApi } from '@/share/GlobalApi';
import { scheduleTaskReminder } from '@/share/notifications';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = 62;
const CARD_GAP = 10;
const SIDE_COUNT = 5;
const SWIPE_THRESHOLD = -60; // px to reveal delete button
const DELETE_BTN_WIDTH = 72;

const categoryColors: Record<string, { activeBg: string }> = {
  work: { activeBg: '#58afeeff' },
  personal: { activeBg: '#9e74ffff' },
  important: { activeBg: '#d63f3fff' },
  study: { activeBg: '#24c597ff' },
};

/** Parse 'HH:MM' or 'HH:MM AM/PM' → minutes from midnight for sorting */
function timeToMinutes(t: string): number {
  if (!t || t === 'None') return 9999;
  const ampm = /([AP]M)/i.exec(t);
  const nums = t.replace(/[^0-9:]/g, '').split(':');
  if (nums.length < 2) return 9999;
  let h = parseInt(nums[0], 10);
  const m = parseInt(nums[1], 10);
  if (ampm) {
    if (ampm[1].toUpperCase() === 'PM' && h !== 12) h += 12;
    if (ampm[1].toUpperCase() === 'AM' && h === 12) h = 0;
  }
  return h * 60 + m;
}

/** Build an array of 11 Date objects: 5 before, center, 5 after */
function buildDateStrip(center: Date): Date[] {
  return Array.from({ length: SIDE_COUNT * 2 + 1 }, (_, i) => {
    const d = new Date(center);
    d.setDate(center.getDate() + (i - SIDE_COUNT));
    return d;
  });
}

/** Returns 'YYYY-MM-DD' for a Date */
function toDateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}


type TaskItem = {
  id: string;
  category: string;
  categoryType: 'work' | 'personal' | 'important' | 'break' | 'study';
  title: string;
  startTime: string;
  taskDate?: string;
  icon: any;
  starred?: boolean;
  avatars?: string[];
  priority?: 'High' | 'Medium' | 'Low';
  isCompleted?: boolean;
};

import { useTheme, ThemeColors } from '@/share/ThemeContext';

export default function ToDos() {
  const navigation = useNavigation();
  const { colors, colorTheme, isDark } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const getCatAvatar = (theme: string) => {
    switch (theme) {
      case 'blue':
        return require('./../../assets/images/cat7.png');
      case 'pink':
        return require('./../../assets/images/cat4.png');
      case 'purple':
        return require('./../../assets/images/cat3.png');
      case 'green':
        return require('./../../assets/images/cat6.png');
      default:
        return require('./../../assets/images/cat7.png');
    }
  };
  const today = new Date();
  const [selectedDateObj, setSelectedDateObj] = useState<Date>(today);
  const [calendarPickerVisible, setCalendarPickerVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const dateStripRef = useRef<ScrollView>(null);

  // Dynamic 11-day strip centred on selectedDateObj
  const dateStrip = buildDateStrip(selectedDateObj);
  const selectedKey = toDateKey(selectedDateObj);

  // Scroll so the center card is horizontally centred on screen
  const scrollToCenter = (animated = false) => {
    const offset =
      SIDE_COUNT * (CARD_WIDTH + CARD_GAP) -
      (SCREEN_WIDTH - CARD_WIDTH) / 2 +
      20; // account for paddingHorizontal
    dateStripRef.current?.scrollTo({ x: Math.max(0, offset), animated });
  };

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Load tasks from Neon Database
  const loadTasksFromDb = async () => {
    const res = await getTasksApi();
    if (res?.success && Array.isArray(res.tasks)) {
      const dbTasks: TaskItem[] = res.tasks.map((t: any) => ({
        id: String(t.id),
        category: t.category ? t.category.toUpperCase() : 'WORK',
        categoryType: (t.category?.toLowerCase() || 'work') as any,
        title: t.title,
        startTime: t.taskTime && t.taskTime !== 'None' ? t.taskTime : '',
        taskDate: t.taskDate ? toDateKey(new Date(t.taskDate)) : undefined,
        icon: t.category === 'work' ? Users : t.category === 'important' ? Terminal : Palette,
        starred: false,
        isCompleted: !!t.isCompleted,
      }));
      setTasks(dbTasks);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTasksFromDb();
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadTasksFromDb();
  }, []);

  // Tasks visible for the selected date – sorted by time, completed at bottom
  const tasksForDate = tasks
    .filter((t) => !t.taskDate || t.taskDate === selectedKey)
    .sort((a, b) => {
      if (!!a.isCompleted !== !!b.isCompleted) return a.isCompleted ? 1 : -1;
      return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
    });

  const handleToggleComplete = async (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const newVal = !task.isCompleted;
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, isCompleted: newVal } : t))
    );
    await editTaskApi(taskId, { isCompleted: newVal });
  };

  const handleDeleteTask = async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    await deleteTaskApi(taskId);
  };

  const toggleStar = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, starred: !t.starred } : t))
    );
  };

  const handleAddTask = async (
    title: string,
    category: 'work' | 'personal' | 'important' | 'study',
    scheduleDetails?: ScheduleSelection | null
  ) => {
    // Save to Neon Database via API
    const res = await createTaskApi({
      title,
      category,
      taskDate: scheduleDetails?.date,
      taskTime: scheduleDetails?.time,
      reminder: scheduleDetails?.reminder,
      repeat: scheduleDetails?.repeat,
    });

    if (res?.success && res?.task) {
      const dbTask = res.task;
      const newTask: TaskItem = {
        id: String(dbTask.id),
        category: category.toUpperCase(),
        categoryType: category,
        title: title,
        startTime: dbTask.taskTime && dbTask.taskTime !== 'None' ? dbTask.taskTime : '',
        taskDate: scheduleDetails?.date ? toDateKey(new Date(scheduleDetails.date)) : toDateKey(today),
        icon: category === 'work' ? Users : category === 'important' ? Terminal : Palette,
      };

      setTasks((prev) => [newTask, ...prev]);

      // Schedule local push notification if user set a reminder
      if (
        scheduleDetails?.reminder &&
        scheduleDetails.reminder !== 'None' &&
        scheduleDetails?.time &&
        scheduleDetails.time !== 'None' &&
        scheduleDetails?.date
      ) {
        scheduleTaskReminder({
          taskId: String(dbTask.id),
          title,
          category,
          taskDate: new Date(scheduleDetails.date),
          taskTime: scheduleDetails.time,
          reminder: scheduleDetails.reminder,
          repeat: scheduleDetails.repeat,
        }).then((notifId) => {
          if (notifId) {
            console.log(`[Todos] Reminder scheduled for "${title}" (notifId: ${notifId})`);
          }
        });
      }
    } else {
      // Local fallback
      const newTask: TaskItem = {
        id: String(Date.now()),
        category: category.toUpperCase(),
        categoryType: category,
        title: title,
        startTime: scheduleDetails?.time && scheduleDetails.time !== 'None' ? scheduleDetails.time : '',
        taskDate: scheduleDetails?.date ? toDateKey(new Date(scheduleDetails.date)) : toDateKey(today),
        icon: category === 'work' ? Users : category === 'important' ? Terminal : Palette,
      };

      setTasks((prev) => [newTask, ...prev]);
    }
  }  // Header Codes
  useEffect(() => {
    navigation.setOptions({
      headerTransparent: true,
      headerStyle: {
        backgroundColor: 'transparent',
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 0,
      },
      headerBackground: () => (
        <View />
      ),
      headerShadowVisible: false,
      headerTitleAlign: 'left',
      headerTitle: () => (
        <View style={styles.headerTitleContainer}>
          <View style={styles.greetingBadge}>
            <Sparkles size={12} color={colors.PRIMARY} />
            <Text style={styles.greetingText}>Good Morning</Text>
          </View>
          <View style={styles.titleRow}>
            <Text style={styles.pageTitle}>My Tasks</Text>
            <View style={styles.taskCountBadge}>
              <Text style={styles.taskCountText}>{tasks.length} Active</Text>
            </View>
          </View>
        </View>
      ),
      headerRight: () => (
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconButton} activeOpacity={0.75}>
            <Bell size={18} color={colors.TEXT} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.avatarButton} activeOpacity={0.85}>
            <Image
              source={getCatAvatar(colorTheme)}
              style={styles.avatarImage}
            />
            <View style={styles.onlineIndicator} />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, tasks.length, colors, styles, colorTheme]);


  return (
    <SafeAreaView style={styles.screenContainer}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent={true} />


      {/* Fixed Top Section: Date Selector Header & Date Strip */}
      <View style={styles.fixedHeaderSection}>
        {/* Date Selector Header */}
        <View style={styles.dateHeaderRow}>
          <Text style={styles.monthTitle}>
            {MONTH_NAMES[selectedDateObj.getMonth()]} {selectedDateObj.getFullYear()}
          </Text>
          <TouchableOpacity
            style={styles.calendarIconBtn}
            activeOpacity={0.7}
            onPress={() => setCalendarPickerVisible(true)}>
            <Calendar size={20} color={colors.PRIMARY} />
          </TouchableOpacity>
        </View>

        {/* Date Strip – 11 days, selected card always centred */}
        <ScrollView
          ref={dateStripRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dateStripContent}
          onLayout={() => scrollToCenter(false)}>
          {dateStrip.map((d) => {
            const key = toDateKey(d);
            const isSelected = key === selectedKey;
            const isToday = key === toDateKey(today);
            return (
              <TouchableOpacity
                key={key}
                activeOpacity={0.8}
                onPress={() => {
                  setSelectedDateObj(new Date(d));
                  // Re-centre after state update rebuilds the strip
                  setTimeout(() => scrollToCenter(true), 50);
                }}
                style={[
                  styles.dateCard,
                  isSelected && styles.dateCardSelected,
                  isToday && !isSelected && styles.dateCardToday,
                ]}>
                <Text
                  style={[
                    styles.dateDayText,
                    isSelected && styles.dateDayTextSelected,
                  ]}>
                  {DAY_NAMES[d.getDay()]}
                </Text>
                <Text
                  style={[
                    styles.dateNumText,
                    isSelected && styles.dateNumTextSelected,
                  ]}>
                  {d.getDate()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Vertically Scrollable Task List Section */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.PRIMARY]}
            tintColor={colors.PRIMARY}
          />
        }>
        <View style={styles.timelineSection}>

          {/* Right Content Column */}
          <View style={styles.contentColumn}>

            {/* Task List Cards */}
            <View style={styles.taskListContainer}>
              {tasksForDate.length === 0 && (
                <Text style={styles.emptyText}>No tasks for this day</Text>
              )}
              {tasksForDate.map((task) => {
                const IconComp = task.icon || Users;
                const completed = !!task.isCompleted;

                const catKey = (task.categoryType || task.category || 'work').toLowerCase();
                const catTheme = categoryColors[catKey] || categoryColors.work;

                const COMPLETED_COLOR = '#48785A';
                const leftBorderColor = completed ? COMPLETED_COLOR : catTheme.activeBg;
                const categoryColor = completed ? COMPLETED_COLOR : catTheme.activeBg;

                return (
                  <SwipeableTaskCard
                    key={task.id}
                    onDelete={() => handleDeleteTask(task.id)}>
                    <View
                      style={[
                        styles.taskCard,
                        { borderLeftColor: leftBorderColor },
                        completed && styles.taskCardCompleted,
                      ]}>
                      <View style={styles.taskCardHeader}>
                        {/* Radio Button */}
                        <TouchableOpacity
                          onPress={() => handleToggleComplete(task.id)}
                          style={styles.radioBtn}
                          activeOpacity={0.7}>
                          {completed ? (
                            <CheckCircle2 size={22} color="#FFFFFF" fill={COMPLETED_COLOR} />
                          ) : (
                            <Circle size={22} color={colors.TEXT_SECONDARY} />
                          )}
                        </TouchableOpacity>

                        <View style={[styles.taskTitleSection, { opacity: completed ? 0.65 : 1 }]}>
                          <View style={styles.categoryRow}>
                            <IconComp size={16} color={categoryColor} />
                            <Text
                              style={[
                                styles.categoryTagText,
                                { color: categoryColor },
                              ]}>
                              {task.category}
                            </Text>
                          </View>

                          <Text
                            style={[
                              styles.taskTitle,
                              completed && styles.taskTitleCompleted,
                            ]}>
                            {task.title}
                          </Text>
                          {task.startTime ? (
                            <Text style={styles.taskTimeText}>{task.startTime}</Text>
                          ) : null}
                        </View>

                        {/* Right: star / badge */}
                        <View style={styles.taskRightContainer}>
                          {task.priority === 'High' ? (
                            <View style={styles.highPriorityBadge}>
                              <Text style={styles.highPriorityText}>High</Text>
                            </View>
                          ) : task.avatars ? (
                            <View style={styles.avatarStackRow}>
                              {task.avatars.map((initials, idx) => (
                                <View
                                  key={idx}
                                  style={[
                                    styles.avatarBubble,
                                    idx > 0 && { marginLeft: -8 },
                                    {
                                      backgroundColor:
                                        idx === 0 ? colors.PRIMARY_LIGHT : colors.ACCENT,
                                    },
                                  ]}>
                                  <Text style={styles.avatarBubbleText}>{initials}</Text>
                                </View>
                              ))}
                            </View>
                          ) : (
                            <TouchableOpacity
                              onPress={() => toggleStar(task.id)}
                              style={[
                                styles.starButton,
                                task.starred && styles.starButtonActive,
                              ]}>
                              <Star
                                size={18}
                                color={task.starred ? colors.WARNING : colors.PRIMARY}
                                fill={task.starred ? colors.WARNING : 'transparent'}
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    </View>
                  </SwipeableTaskCard>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Floating Add Task Button */}
      <TouchableOpacity
        style={styles.fabButton}
        activeOpacity={0.85}
        onPress={() => setModalVisible(true)}>
        <Plus size={22} color={colors.WHITE} />
        <Text style={styles.fabText}>Add Task</Text>
      </TouchableOpacity>

      {/* Add Task Modal */}
      <AddTask
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAddTask={handleAddTask}
      />

      {/* Calendar Date Picker – dateOnly hides Time/Reminder/Repeat */}
      <Calender
        visible={calendarPickerVisible}
        onClose={() => setCalendarPickerVisible(false)}
        dateOnly
        onSelectDate={(date) => {
          setSelectedDateObj(date);
          setTimeout(() => scrollToCenter(true), 100);
        }}
        initialDate={selectedDateObj}
      />
    </SafeAreaView>
  );
}

/* ─────────────────────────────────────────────────────────
   SwipeableTaskCard – smooth, responsive, premium swipe UX
───────────────────────────────────────────────────────── */
function SwipeableTaskCard({
  children,
  onDelete,
}: {
  children: React.ReactNode;
  onDelete: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);
  const translateX = useRef(new Animated.Value(0)).current;
  const itemOpacity = useRef(new Animated.Value(1)).current;
  const isOpen = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: () => {
        translateX.stopAnimation();
      },
      onPanResponderMove: (_, g) => {
        const base = isOpen.current ? -DELETE_BTN_WIDTH : 0;
        let x = g.dx + base;

        // Rubber-band resistance past delete button width & right pull
        if (x < -DELETE_BTN_WIDTH) {
          const excess = x - (-DELETE_BTN_WIDTH);
          x = -DELETE_BTN_WIDTH + excess * 0.35;
        } else if (x > 0) {
          x = x * 0.15;
        }

        translateX.setValue(x);
      },
      onPanResponderRelease: (_, g) => {
        const velocityThreshold = g.vx < -0.35;
        const distanceThreshold = g.dx < SWIPE_THRESHOLD;
        const shouldOpen =
          velocityThreshold || distanceThreshold || (isOpen.current && g.dx < 10);

        isOpen.current = shouldOpen;
        Animated.spring(translateX, {
          toValue: shouldOpen ? -DELETE_BTN_WIDTH : 0,
          useNativeDriver: true,
          damping: 18,
          mass: 0.7,
          stiffness: 180,
          velocity: g.vx,
        }).start();
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateX, {
          toValue: isOpen.current ? -DELETE_BTN_WIDTH : 0,
          useNativeDriver: true,
          damping: 18,
          mass: 0.7,
          stiffness: 180,
        }).start();
      },
    })
  ).current;

  const handleDelete = () => {
    // Smooth exit animation before calling onDelete
    Animated.parallel([
      Animated.timing(itemOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: -SCREEN_WIDTH,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onDelete();
    });
  };

  // Interpolated trash icon animations
  const iconScale = translateX.interpolate({
    inputRange: [-DELETE_BTN_WIDTH, -20, 0],
    outputRange: [1.1, 0.6, 0.2],
    extrapolate: 'clamp',
  });

  const iconOpacity = translateX.interpolate({
    inputRange: [-DELETE_BTN_WIDTH + 15, -15, 0],
    outputRange: [1, 0.5, 0],
    extrapolate: 'clamp',
  });

  const iconRotate = translateX.interpolate({
    inputRange: [-DELETE_BTN_WIDTH * 1.4, -DELETE_BTN_WIDTH, 0],
    outputRange: ['-15deg', '0deg', '25deg'],
    extrapolate: 'clamp',
  });

  const iconTranslateX = translateX.interpolate({
    inputRange: [-DELETE_BTN_WIDTH * 1.4, -DELETE_BTN_WIDTH, 0],
    outputRange: [-4, 0, 16],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View style={[styles.swipeWrapper, { opacity: itemOpacity }]}>
      {/* Delete button revealed behind the card */}
      <View style={[styles.deleteActionBg, { backgroundColor: colors.ERROR }]}>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={handleDelete}
          activeOpacity={0.75}>
          <Animated.View
            style={{
              transform: [
                { scale: iconScale },
                { rotate: iconRotate },
                { translateX: iconTranslateX },
              ],
              opacity: iconOpacity,
            }}>
            <Trash2 size={22} color={colors.WHITE} />
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* The card slides left */}
      <Animated.View
        style={{ transform: [{ translateX }] }}
        {...panResponder.panHandlers}>
        {children}
      </Animated.View>
    </Animated.View>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    screenContainer: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
    },
    fixedHeaderSection: {
      backgroundColor: colors.BACKGROUND,
      zIndex: 10,
    },
    scrollView: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
    },
    scrollContent: {
      paddingBottom: 110,
    },
    headerTitleContainer: {
      justifyContent: 'center',
      paddingLeft: 2,
      marginTop: 16,
    },
    greetingBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: `${colors.PRIMARY}14`,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 12,
      alignSelf: 'flex-start',
      borderWidth: 1,
      borderColor: `${colors.PRIMARY}30`,
      marginBottom: 4,
    },
    greetingText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.PRIMARY,
      letterSpacing: 0.3,
      textTransform: 'uppercase',
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 1
    },
    pageTitle: {
      fontSize: 25,
      fontWeight: '800',
      color: colors.TEXT,
      letterSpacing: -0.4,
    },
    taskCountBadge: {
      backgroundColor: 'rgba(34, 197, 94, 0.12)',
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: 'rgba(34, 197, 94, 0.25)',
    },
    taskCountText: {
      fontSize: 11,
      fontWeight: '800',
      color: colors.SUCCESS,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingRight: 10,
    },
    iconButton: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: colors.SURFACE,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
      borderWidth: 1,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 3,
      marginTop: 12
    },
    notificationDot: {
      position: 'absolute',
      top: 9,
      right: 9,
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.ERROR,
      borderWidth: 1.5,
      borderColor: colors.WHITE,
    },
    avatarButton: {
      width: 42,
      height: 42,
      borderRadius: 14,
      position: 'relative',
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.22,
      shadowRadius: 6,
      elevation: 4,
      marginTop: 12
    },
    avatarImage: {
      width: '100%',
      height: '100%',
      borderRadius: 14,
      borderWidth: 2,
      borderColor: colors.PRIMARY,
    },
    onlineIndicator: {
      position: 'absolute',
      bottom: -1,
      right: -1,
      width: 11,
      height: 11,
      borderRadius: 6,
      backgroundColor: colors.SUCCESS,
      borderWidth: 2,
      borderColor: colors.WHITE,
    },
    dateHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      marginTop: 67,
      marginBottom: 6,
    },
    monthTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.TEXT,
    },
    calendarIconBtn: {
      padding: 4,
    },
    dateStripContent: {
      paddingHorizontal: 20,
      gap: 10,
      paddingBottom: 8,
    },
    dateCard: {
      width: 62,
      height: 82,
      borderRadius: 18,
      backgroundColor: colors.SURFACE,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 2,
    },
    dateCardSelected: {
      backgroundColor: colors.PRIMARY,
      borderColor: colors.PRIMARY,
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 5,
      transform: [{ scale: 1.05 }],
    },
    dateCardToday: {
      borderColor: colors.PRIMARY,
      borderWidth: 2,
    },
    dateDayText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.TEXT_SECONDARY,
      marginBottom: 4,
    },
    dateDayTextSelected: {
      color: 'rgba(255, 255, 255, 0.85)',
    },
    dateNumText: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.TEXT,
    },
    dateNumTextSelected: {
      color: colors.WHITE,
    },
    timelineSection: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      marginTop: 10,
    },
    timeColumn: {
      width: 48,
      alignItems: 'flex-end',
      paddingRight: 10,
      gap: 44,
      paddingTop: 10,
    },
    timeLabelText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.TEXT_SECONDARY,
    },
    contentColumn: {
      flex: 1,
      position: 'relative',
      paddingLeft: 12,
    },
    verticalGuideLine: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: 1.5,
      backgroundColor: colors.DIVIDER,
    },
    currentTimeLineWrapper: {
      position: 'absolute',
      top: 146,
      left: -5,
      right: 0,
      flexDirection: 'row',
      alignItems: 'center',
      zIndex: 10,
    },
    currentTimeDotPulse: {
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor: `${colors.PRIMARY}40`,
      justifyContent: 'center',
      alignItems: 'center',
    },
    currentTimeDotInner: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: colors.PRIMARY,
      borderWidth: 1.5,
      borderColor: colors.WHITE,
    },
    currentTimeLine: {
      flex: 1,
      height: 2,
      backgroundColor: colors.PRIMARY,
    },
    currentTimeBadge: {
      backgroundColor: colors.CARD_ALT,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.PRIMARY_LIGHT,
      marginLeft: 6,
    },
    currentTimeBadgeText: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.PRIMARY,
    },
    taskListContainer: {
      gap: 16,
    },
    swipeWrapper: {
      position: 'relative',
      overflow: 'hidden',
      borderRadius: 20,
    },
    deleteActionBg: {
      position: 'absolute',
      right: 0,
      top: 0,
      bottom: 0,
      width: DELETE_BTN_WIDTH,
      backgroundColor: colors.ERROR,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    deleteBtn: {
      width: DELETE_BTN_WIDTH,
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    emptyText: {
      textAlign: 'center',
      color: colors.TEXT_SECONDARY,
      fontSize: 14,
      fontWeight: '600',
      marginTop: 30,
      marginBottom: 10,
    },
    taskCard: {
      backgroundColor: colors.SURFACE,
      borderRadius: 20,
      padding: 16,
      borderLeftWidth: 6,
      borderWidth: 1,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 2,
    },
    taskCardCompleted: {
      backgroundColor: '#F0F5F2',
      borderColor: 'rgba(72, 120, 90, 0.22)',
      borderLeftColor: '#48785A',
      shadowColor: '#48785A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 1,
    },
    taskCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    radioBtn: {
      marginRight: 10,
      padding: 2,
    },
    taskTitleSection: {
      flex: 1,
      marginRight: 8,
    },
    categoryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 4,
    },
    categoryTagText: {
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 0.6,
    },
    taskTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.TEXT,
      marginBottom: 4,
    },
    taskTitleCompleted: {
      textDecorationLine: 'line-through',
      textDecorationColor: '#48785A',
      color: '#48785A',
      fontWeight: '600',
    },
    taskTimeText: {
      fontSize: 12,
      color: colors.TEXT_SECONDARY,
    },
    taskRightContainer: {
      alignItems: 'flex-end',
    },
    starButton: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: colors.CARD_ALT,
      justifyContent: 'center',
      alignItems: 'center',
    },
    starButtonActive: {
      backgroundColor: '#FEF3C7',
    },
    avatarStackRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    avatarBubble: {
      width: 28,
      height: 28,
      borderRadius: 14,
      borderWidth: 2,
      borderColor: colors.WHITE,
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarBubbleText: {
      fontSize: 10,
      fontWeight: '800',
      color: colors.WHITE,
    },
    highPriorityBadge: {
      backgroundColor: '#FEE2E2',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 10,
    },
    highPriorityText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.ERROR,
    },
    breakCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.CARD_ALT,
      borderRadius: 20,
      padding: 14,
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: colors.PRIMARY_LIGHT,
      gap: 12,
    },
    breakIconCircle: {
      width: 40,
      height: 40,
      borderRadius: 14,
      backgroundColor: colors.SURFACE,
      justifyContent: 'center',
      alignItems: 'center',
    },
    breakTextContainer: {
      flex: 1,
    },
    breakTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.TEXT,
    },
    breakTimeText: {
      fontSize: 12,
      color: colors.TEXT_SECONDARY,
      marginTop: 2,
    },
    fabButton: {
      position: 'absolute',
      bottom: 95,
      right: 20,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.PRIMARY,
      paddingHorizontal: 20,
      paddingVertical: 14,
      borderRadius: 30,
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 14,
      elevation: 6,
      zIndex: 99,
    },
    fabText: {
      color: colors.WHITE,
      fontSize: 15,
      fontWeight: '800',
    },
  });