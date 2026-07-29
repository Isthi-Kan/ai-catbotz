import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Animated,
  Easing,
  TouchableWithoutFeedback,
} from 'react-native';
import {
  Calendar as CalendarIcon,
  CalendarDays,
  Sun,
  ChevronLeft,
  ChevronRight,
  Clock,
  Bell,
  RefreshCw,
  ChevronsUpDown,
  Check,
  X,
} from 'lucide-react-native';
import { useTheme, ThemeColors } from '@/share/ThemeContext';
import Colors from '@/share/Colors';

export interface ScheduleSelection {
  date: Date;
  dateString: string;
  time: string;
  reminder: string;
  repeat: string;
}

interface CalenderProps {
  visible: boolean;
  onClose: () => void;
  onSelectSchedule?: (selection: ScheduleSelection) => void;
  onSelectDate?: (date: Date) => void;
  initialDate?: Date;
  dateOnly?: boolean; // when true: show only calendar grid, hide time/reminder/repeat
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEK_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const HOURS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'] as const;
const MINUTES = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'] as const;
const AMPM = ['AM', 'PM'] as const;

const REMINDER_OPTIONS = [
  'None',
  'On time',
  '5 minutes early',
  '30 minutes early',
  '1 hour early',
  '1 day early',
];

const REPEAT_OPTIONS = [
  'None',
  'Daily',
  'Weekly',
  'Monthly',
];

const ITEM_HEIGHT = 44;

interface WheelColumnProps<T extends string> {
  data: readonly T[];
  value: T;
  onChange: (val: T) => void;
  header: string;
  isVisible: boolean;
}

function WheelColumn<T extends string>({ data, value, onChange, header, isVisible }: WheelColumnProps<T>) {
  const { colors } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const scrollViewRef = useRef<ScrollView>(null);
  const [selectedIndex, setSelectedIndex] = useState(() => {
    const idx = data.indexOf(value);
    return idx !== -1 ? idx : 0;
  });

  useEffect(() => {
    if (isVisible) {
      const idx = data.indexOf(value);
      const targetIdx = idx !== -1 ? idx : 0;
      setSelectedIndex(targetIdx);
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: targetIdx * ITEM_HEIGHT, animated: false });
      }, 50);
    }
  }, [isVisible]);

  const handleScrollEnd = (e: any) => {
    const offsetY = e.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / ITEM_HEIGHT);
    const clampedIndex = Math.max(0, Math.min(index, data.length - 1));
    setSelectedIndex(clampedIndex);
    onChange(data[clampedIndex]);
  };

  const handleItemPress = (index: number) => {
    setSelectedIndex(index);
    scrollViewRef.current?.scrollTo({ y: index * ITEM_HEIGHT, animated: true });
    onChange(data[index]);
  };

  return (
    <View style={styles.pickerColumn}>
      <Text style={styles.columnHeader}>{header}</Text>
      <View style={styles.wheelWrapper}>
        <ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          onMomentumScrollEnd={handleScrollEnd}
          onScrollEndDrag={(e) => {
            if (e.nativeEvent.velocity?.y === 0) {
              handleScrollEnd(e);
            }
          }}
          contentContainerStyle={{
            paddingTop: ITEM_HEIGHT,
            paddingBottom: ITEM_HEIGHT,
          }}>
          {data.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <TouchableOpacity
                key={item}
                style={styles.pickerItem}
                onPress={() => handleItemPress(idx)}
                activeOpacity={0.7}>
                <Text
                  style={[
                    styles.pickerItemText,
                    isSelected && styles.pickerItemTextSelected,
                  ]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

export default function Calender({ visible, onClose, onSelectSchedule, onSelectDate, initialDate, dateOnly }: CalenderProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const [showModal, setShowModal] = useState(visible);
  const anim = useRef(new Animated.Value(0)).current;

  // Selected date state
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(initialDate ? initialDate.getMonth() : today.getMonth());
  const [currentYear, setCurrentYear] = useState(initialDate ? initialDate.getFullYear() : today.getFullYear());
  const [selectedDate, setSelectedDate] = useState<number>(initialDate ? initialDate.getDate() : today.getDate());

  // Active tab: 'date' | 'duration'
  const [mode, setMode] = useState<'date' | 'duration'>('date');

  // Active shortcut: 'today' | 'tomorrow' | 'nextMonday' | 'morning' | null
  const [activeShortcut, setActiveShortcut] = useState<'today' | 'tomorrow' | 'nextMonday' | 'morning' | null>('today');

  // Options state
  const [timeValue, setTimeValue] = useState('None');
  const [reminderValue, setReminderValue] = useState('None');
  const [repeatValue, setRepeatValue] = useState('None');

  // Sub-modal states
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showRepeatModal, setShowRepeatModal] = useState(false);

  // Time picker scroll temp values
  const [selHour, setSelHour] = useState('09');
  const [selMin, setSelMin] = useState('00');
  const [selAmpm, setSelAmpm] = useState('AM');

  useEffect(() => {
    if (visible) {
      setShowModal(true);
      Animated.timing(anim, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.back(0.8)),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(anim, {
        toValue: 0,
        duration: 240,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        setShowModal(false);
      });
    }
  }, [visible, anim]);

  const handleClose = () => {
    Animated.timing(anim, {
      toValue: 0,
      duration: 240,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      onClose();
    });
  };

  const handleDone = () => {
    const dateObj = new Date(currentYear, currentMonth, selectedDate);
    const dateString = `${MONTH_NAMES[currentMonth].slice(0, 3)} ${selectedDate}, ${currentYear}`;

    const selection: ScheduleSelection = {
      date: dateObj,
      dateString,
      time: timeValue,
      reminder: reminderValue,
      repeat: repeatValue,
    };

    if (onSelectSchedule) {
      onSelectSchedule(selection);
    }
    if (onSelectDate) {
      onSelectDate(dateObj);
    }
    handleClose();
  };

  // Month navigation
  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // Calendar math
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();

  const emptyCells = Array.from({ length: firstDayOfWeek });
  const dateCells = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const isToday = (day: number) => {
    return (
      day === today.getDate() &&
      currentMonth === today.getMonth() &&
      currentYear === today.getFullYear()
    );
  };

  // Shortcut Handlers
  const selectShortcut = (type: 'today' | 'tomorrow' | 'nextMonday' | 'morning') => {
    setActiveShortcut(type);
    const d = new Date();
    if (type === 'today') {
      setCurrentMonth(d.getMonth());
      setCurrentYear(d.getFullYear());
      setSelectedDate(d.getDate());
    } else if (type === 'tomorrow') {
      d.setDate(d.getDate() + 1);
      setCurrentMonth(d.getMonth());
      setCurrentYear(d.getFullYear());
      setSelectedDate(d.getDate());
    } else if (type === 'nextMonday') {
      const dayOfWeek = d.getDay();
      const distanceToNextMonday = ((8 - dayOfWeek) % 7) || 7;
      d.setDate(d.getDate() + distanceToNextMonday);
      setCurrentMonth(d.getMonth());
      setCurrentYear(d.getFullYear());
      setSelectedDate(d.getDate());
    } else if (type === 'morning') {
      d.setDate(d.getDate() + 1);
      setCurrentMonth(d.getMonth());
      setCurrentYear(d.getFullYear());
      setSelectedDate(d.getDate());
      setTimeValue('09:00 AM');
    }
  };

  const confirmTime = () => {
    setTimeValue(`${selHour}:${selMin} ${selAmpm}`);
    setShowTimeModal(false);
  };

  return (
    <Modal
      animationType="none"
      transparent={true}
      visible={showModal}
      onRequestClose={handleClose}>
      <TouchableWithoutFeedback onPress={handleClose}>
        <Animated.View
          style={[
            styles.modalOverlay,
            {
              opacity: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 1],
              }),
            },
          ]}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <Animated.View
              style={[
                styles.modalContent,
                {
                  transform: [
                    {
                      translateY: anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [450, 0],
                      }),
                    },
                    {
                      scale: anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.94, 1],
                      }),
                    },
                  ],
                },
              ]}>
              {/* Drag Handle Pill */}
              <View style={styles.dragHandle} />

              {/* Header Bar */}
              <View style={styles.headerRow}>
                <TouchableOpacity onPress={handleClose} activeOpacity={0.7}>
                  <Text style={styles.headerCancelText}>Cancel</Text>
                </TouchableOpacity>

                {/* Date / Duration Mode Switch – hidden in dateOnly mode */}
                {!dateOnly && (
                  <View style={styles.modeToggleContainer}>
                    <TouchableOpacity
                      style={[styles.modeTab, mode === 'date' && styles.modeTabActive]}
                      onPress={() => setMode('date')}>
                      <Text style={[styles.modeTabText, mode === 'date' && styles.modeTabTextActive]}>
                        Date
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modeTab, mode === 'duration' && styles.modeTabActive]}
                      onPress={() => setMode('duration')}>
                      <Text style={[styles.modeTabText, mode === 'duration' && styles.modeTabTextActive]}>
                        Duration
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                <TouchableOpacity onPress={handleDone} activeOpacity={0.7}>
                  <Text style={styles.headerDoneText}>Done</Text>
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
                {/* Shortcuts Row */}
                <View style={styles.shortcutsRow}>
                  {/* Today */}
                  <TouchableOpacity
                    style={[
                      styles.shortcutCard,
                      activeShortcut === 'today' && styles.shortcutCardActive,
                    ]}
                    onPress={() => selectShortcut('today')}>
                    <View
                      style={[
                        styles.shortcutIconCircle,
                        activeShortcut === 'today' && styles.shortcutIconCircleActive,
                      ]}>
                      <CalendarIcon
                        size={18}
                        color={activeShortcut === 'today' ? colors.WHITE : colors.PRIMARY}
                      />
                    </View>
                    <Text
                      style={[
                        styles.shortcutText,
                        activeShortcut === 'today' && styles.shortcutTextActive,
                      ]}>
                      Today
                    </Text>
                  </TouchableOpacity>

                  {/* Tomorrow */}
                  <TouchableOpacity
                    style={[
                      styles.shortcutCard,
                      activeShortcut === 'tomorrow' && styles.shortcutCardActive,
                    ]}
                    onPress={() => selectShortcut('tomorrow')}>
                    <View
                      style={[
                        styles.shortcutIconCircle,
                        activeShortcut === 'tomorrow' && styles.shortcutIconCircleActive,
                      ]}>
                      <CalendarDays
                        size={18}
                        color={activeShortcut === 'tomorrow' ? colors.WHITE : colors.PRIMARY}
                      />
                    </View>
                    <Text
                      style={[
                        styles.shortcutText,
                        activeShortcut === 'tomorrow' && styles.shortcutTextActive,
                      ]}>
                      Tomorrow
                    </Text>
                  </TouchableOpacity>

                  {/* Next Monday */}
                  <TouchableOpacity
                    style={[
                      styles.shortcutCard,
                      activeShortcut === 'nextMonday' && styles.shortcutCardActive,
                    ]}
                    onPress={() => selectShortcut('nextMonday')}>
                    <View
                      style={[
                        styles.shortcutIconCircle,
                        activeShortcut === 'nextMonday' && styles.shortcutIconCircleActive,
                      ]}>
                      <CalendarDays
                        size={18}
                        color={activeShortcut === 'nextMonday' ? colors.WHITE : colors.PRIMARY}
                      />
                    </View>
                    <Text
                      style={[
                        styles.shortcutText,
                        activeShortcut === 'nextMonday' && styles.shortcutTextActive,
                      ]}
                      numberOfLines={1}>
                      Next Mon
                    </Text>
                  </TouchableOpacity>

                  {/* Tomorrow Morning */}
                  <TouchableOpacity
                    style={[
                      styles.shortcutCard,
                      activeShortcut === 'morning' && styles.shortcutCardActive,
                    ]}
                    onPress={() => selectShortcut('morning')}>
                    <View
                      style={[
                        styles.shortcutIconCircle,
                        activeShortcut === 'morning' && styles.shortcutIconCircleActive,
                      ]}>
                      <Sun
                        size={18}
                        color={activeShortcut === 'morning' ? colors.WHITE : colors.PRIMARY}
                      />
                    </View>
                    <Text
                      style={[
                        styles.shortcutText,
                        activeShortcut === 'morning' && styles.shortcutTextActive,
                      ]}
                      numberOfLines={1}>
                      Morning
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Month Navigator Header */}
                <View style={styles.monthHeader}>
                  <TouchableOpacity style={styles.monthArrowBtn} onPress={prevMonth}>
                    <ChevronLeft size={22} color={colors.TEXT_SECONDARY} />
                  </TouchableOpacity>
                  <Text style={styles.monthTitle}>
                    {MONTH_NAMES[currentMonth]} {currentYear}
                  </Text>
                  <TouchableOpacity style={styles.monthArrowBtn} onPress={nextMonth}>
                    <ChevronRight size={22} color={colors.TEXT_SECONDARY} />
                  </TouchableOpacity>
                </View>

                {/* Day Labels Row */}
                <View style={styles.weekDaysRow}>
                  {WEEK_DAYS.map((day, idx) => (
                    <Text key={idx} style={styles.weekDayText}>
                      {day}
                    </Text>
                  ))}
                </View>

                {/* Calendar Dates Grid */}
                <View style={styles.calendarGrid}>
                  {emptyCells.map((_, idx) => (
                    <View key={`empty-${idx}`} style={styles.dateCell} />
                  ))}
                  {dateCells.map((day) => {
                    const selected = day === selectedDate;
                    const highlightToday = isToday(day) && !selected;
                    return (
                      <TouchableOpacity
                        key={day}
                        style={styles.dateCell}
                        onPress={() => {
                          setSelectedDate(day);
                          setActiveShortcut(null);
                        }}>
                        <View
                          style={[
                            styles.dateNumCircle,
                            selected && styles.dateNumCircleSelected,
                            highlightToday && styles.dateNumCircleToday,
                          ]}>
                          <Text
                            style={[
                              styles.dateNumText,
                              selected && styles.dateNumTextSelected,
                              highlightToday && styles.dateNumTextToday,
                            ]}>
                            {day}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Configuration Card – hidden in dateOnly mode */}
                {!dateOnly && (
                  <View style={styles.configCard}>
                    {/* Time Row */}
                    <TouchableOpacity
                      style={styles.configRow}
                      activeOpacity={0.7}
                      onPress={() => setShowTimeModal(true)}>
                      <View style={styles.configLeft}>
                        <View style={[styles.configIconBox, { backgroundColor: `${colors.PRIMARY}1C` }]}>
                          <Clock size={20} color={colors.PRIMARY} />
                        </View>
                        <Text style={styles.configLabel}>Time</Text>
                      </View>
                      <View style={styles.configRight}>
                        <Text style={[styles.configValue, timeValue !== 'None' && styles.configValueSelected]}>
                          {timeValue}
                        </Text>
                        <ChevronsUpDown size={16} color={colors.TEXT_SECONDARY} />
                      </View>
                    </TouchableOpacity>

                    <View style={styles.configDivider} />

                    {/* Reminder Row */}
                    <TouchableOpacity
                      style={styles.configRow}
                      activeOpacity={0.7}
                      onPress={() => setShowReminderModal(true)}>
                      <View style={styles.configLeft}>
                        <View style={[styles.configIconBox, { backgroundColor: 'rgba(139, 92, 246, 0.12)' }]}>
                          <Bell size={20} color="#8B5CF6" />
                        </View>
                        <Text style={styles.configLabel}>Reminder</Text>
                      </View>
                      <View style={styles.configRight}>
                        <Text style={[styles.configValue, reminderValue !== 'None' && styles.configValueSelected]}>
                          {reminderValue}
                        </Text>
                        <ChevronsUpDown size={16} color={colors.TEXT_SECONDARY} />
                      </View>
                    </TouchableOpacity>

                    <View style={styles.configDivider} />

                    {/* Repeat Row */}
                    <TouchableOpacity
                      style={styles.configRow}
                      activeOpacity={0.7}
                      onPress={() => setShowRepeatModal(true)}>
                      <View style={styles.configLeft}>
                        <View style={[styles.configIconBox, { backgroundColor: 'rgba(16, 185, 129, 0.12)' }]}>
                          <RefreshCw size={20} color="#10B981" />
                        </View>
                        <Text style={styles.configLabel}>Repeat</Text>
                      </View>
                      <View style={styles.configRight}>
                        <Text style={[styles.configValue, repeatValue !== 'None' && styles.configValueSelected]}>
                          {repeatValue}
                        </Text>
                        <ChevronsUpDown size={16} color={colors.TEXT_SECONDARY} />
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>

              {/* ----------------- SUB-MODAL 1: Scrollable Clock/Time Picker ----------------- */}
              <Modal
                transparent={true}
                visible={showTimeModal}
                animationType="fade"
                onRequestClose={() => setShowTimeModal(false)}>
                <TouchableWithoutFeedback onPress={() => setShowTimeModal(false)}>
                  <View style={styles.subModalOverlay}>
                    <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
                      <View style={styles.subModalCard}>
                        <View style={styles.subModalHeader}>
                          <Text style={styles.subModalTitle}>Select Time</Text>
                          <TouchableOpacity onPress={() => setShowTimeModal(false)}>
                            <X size={20} color={colors.TEXT_SECONDARY} />
                          </TouchableOpacity>
                        </View>

                        {/* Live Digital Clock Readout Header */}
                        <View style={styles.timeReadoutContainer}>
                          <Clock size={22} color={colors.PRIMARY} />
                          <Text style={styles.timeReadoutText}>
                            {selHour}<Text style={styles.timeReadoutColon}>:</Text>{selMin}
                          </Text>
                          <View style={styles.timeReadoutPeriodBadge}>
                            <Text style={styles.timeReadoutPeriodText}>{selAmpm}</Text>
                          </View>
                        </View>

                        {/* Scrollable iOS-Style Wheel Picker Columns */}
                        <View style={styles.pickerWheelContainer}>
                          <WheelColumn
                            data={HOURS}
                            value={selHour}
                            onChange={setSelHour}
                            header="Hour"
                            isVisible={showTimeModal}
                          />

                          <Text style={styles.pickerSeparator}>:</Text>

                          <WheelColumn
                            data={MINUTES}
                            value={selMin}
                            onChange={setSelMin}
                            header="Minute"
                            isVisible={showTimeModal}
                          />

                          <WheelColumn
                            data={AMPM}
                            value={selAmpm}
                            onChange={setSelAmpm}
                            header="Period"
                            isVisible={showTimeModal}
                          />
                        </View>

                        <View style={styles.timeModalButtonsRow}>
                          <TouchableOpacity
                            style={styles.timeModalClearBtn}
                            onPress={() => {
                              setTimeValue('None');
                              setShowTimeModal(false);
                            }}>
                            <Text style={styles.timeModalClearText}>Clear</Text>
                          </TouchableOpacity>
                          <TouchableOpacity style={styles.timeModalSetBtn} onPress={confirmTime}>
                            <Text style={styles.timeModalSetText}>Set Time</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </TouchableWithoutFeedback>
                  </View>
                </TouchableWithoutFeedback>
              </Modal>

              {/* ----------------- SUB-MODAL 2: Reminder Options ----------------- */}
              <Modal
                transparent={true}
                visible={showReminderModal}
                animationType="fade"
                onRequestClose={() => setShowReminderModal(false)}>
                <TouchableWithoutFeedback onPress={() => setShowReminderModal(false)}>
                  <View style={styles.subModalOverlay}>
                    <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
                      <View style={styles.subModalCard}>
                        <View style={styles.subModalHeader}>
                          <Text style={styles.subModalTitle}>Set Reminder</Text>
                          <TouchableOpacity onPress={() => setShowReminderModal(false)}>
                            <X size={20} color={colors.TEXT_SECONDARY} />
                          </TouchableOpacity>
                        </View>

                        {REMINDER_OPTIONS.map((opt) => {
                          const isSelected = reminderValue === opt;
                          return (
                            <TouchableOpacity
                              key={opt}
                              style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                              onPress={() => {
                                setReminderValue(opt);
                                setShowReminderModal(false);
                              }}>
                              <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                                {opt}
                              </Text>
                              {isSelected && <Check size={18} color={colors.PRIMARY} />}
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </TouchableWithoutFeedback>
                  </View>
                </TouchableWithoutFeedback>
              </Modal>

              {/* ----------------- SUB-MODAL 3: Repeat Options ----------------- */}
              <Modal
                transparent={true}
                visible={showRepeatModal}
                animationType="fade"
                onRequestClose={() => setShowRepeatModal(false)}>
                <TouchableWithoutFeedback onPress={() => setShowRepeatModal(false)}>
                  <View style={styles.subModalOverlay}>
                    <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
                      <View style={styles.subModalCard}>
                        <View style={styles.subModalHeader}>
                          <Text style={styles.subModalTitle}>Repeat</Text>
                          <TouchableOpacity onPress={() => setShowRepeatModal(false)}>
                            <X size={20} color={colors.TEXT_SECONDARY} />
                          </TouchableOpacity>
                        </View>

                        {REPEAT_OPTIONS.map((opt) => {
                          const isSelected = repeatValue === opt;
                          return (
                            <TouchableOpacity
                              key={opt}
                              style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                              onPress={() => {
                                setRepeatValue(opt);
                                setShowRepeatModal(false);
                              }}>
                              <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                                {opt}
                              </Text>
                              {isSelected && <Check size={18} color={colors.PRIMARY} />}
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </TouchableWithoutFeedback>
                  </View>
                </TouchableWithoutFeedback>
              </Modal>

            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.55)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: colors.SURFACE,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      paddingHorizontal: 20,
      paddingTop: 12,
      maxHeight: '90%',
      shadowColor: colors.BLACK,
      shadowOffset: { width: 0, height: -12 },
      shadowOpacity: 0.25,
      shadowRadius: 28,
      elevation: 24,
      borderTopWidth: 1.5,
      borderColor: colors.BORDER,
    },
    dragHandle: {
      width: 42,
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.BORDER,
      alignSelf: 'center',
      marginBottom: 14,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    headerCancelText: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.PRIMARY,
    },
    headerDoneText: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.PRIMARY,
    },
    modeToggleContainer: {
      flexDirection: 'row',
      backgroundColor: colors.CARD_ALT,
      borderRadius: 20,
      padding: 3,
      width: 170,
    },
    modeTab: {
      flex: 1,
      paddingVertical: 6,
      borderRadius: 17,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modeTabActive: {
      backgroundColor: colors.PRIMARY,
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 3,
    },
    modeTabText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.TEXT_SECONDARY,
    },
    modeTabTextActive: {
      color: colors.WHITE,
      fontWeight: '700',
    },
    scrollBody: {
      paddingBottom: 34,
    },
    shortcutsRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 20,
    },
    shortcutCard: {
      flex: 1,
      backgroundColor: colors.CARD_ALT,
      borderRadius: 16,
      paddingVertical: 10,
      paddingHorizontal: 4,
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: colors.BORDER,
    },
    shortcutCardActive: {
      backgroundColor: `${colors.PRIMARY}14`,
      borderColor: colors.PRIMARY,
    },
    shortcutIconCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: `${colors.PRIMARY}1F`,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 6,
    },
    shortcutIconCircleActive: {
      backgroundColor: colors.PRIMARY,
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 8,
      elevation: 4,
    },
    shortcutText: {
      fontSize: 10,
      fontWeight: '600',
      color: colors.TEXT_SECONDARY,
      textAlign: 'center',
    },
    shortcutTextActive: {
      color: colors.PRIMARY,
      fontWeight: '800',
    },
    monthHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 4,
      marginBottom: 14,
    },
    monthArrowBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.CARD_ALT,
      justifyContent: 'center',
      alignItems: 'center',
    },
    monthTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.TEXT,
    },
    weekDaysRow: {
      flexDirection: 'row',
      marginBottom: 8,
    },
    weekDayText: {
      flex: 1,
      textAlign: 'center',
      fontSize: 12,
      fontWeight: '700',
      color: colors.TEXT_SECONDARY,
    },
    calendarGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: 24,
    },
    dateCell: {
      width: '14.28%',
      height: 44,
      justifyContent: 'center',
      alignItems: 'center',
    },
    dateNumCircle: {
      width: 38,
      height: 38,
      borderRadius: 19,
      justifyContent: 'center',
      alignItems: 'center',
    },
    dateNumCircleSelected: {
      backgroundColor: colors.PRIMARY,
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4,
      shadowRadius: 10,
      elevation: 6,
    },
    dateNumCircleToday: {
      borderWidth: 2,
      borderColor: colors.PRIMARY,
      backgroundColor: 'transparent',
    },
    dateNumText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.TEXT,
    },
    dateNumTextSelected: {
      color: colors.WHITE,
      fontWeight: '800',
    },
    dateNumTextToday: {
      color: colors.PRIMARY,
      fontWeight: '800',
    },
    configCard: {
      backgroundColor: colors.SURFACE,
      borderRadius: 20,
      borderWidth: 1.5,
      borderColor: colors.BORDER,
      shadowColor: colors.SHADOW,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 3,
      overflow: 'hidden',
    },
    configRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 14,
    },
    configLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    configIconBox: {
      width: 38,
      height: 38,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    configLabel: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.TEXT,
    },
    configRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    configValue: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.TEXT_SECONDARY,
    },
    configValueSelected: {
      color: colors.PRIMARY,
      fontWeight: '700',
    },
    configDivider: {
      height: 1,
      backgroundColor: colors.DIVIDER,
      marginLeft: 64,
    },

    /* Sub-Modal Overlay & Card */
    subModalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    subModalCard: {
      width: '100%',
      backgroundColor: colors.SURFACE,
      borderRadius: 24,
      padding: 20,
      shadowColor: colors.BLACK,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 10,
    },
    subModalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    subModalTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.TEXT,
    },
    optionRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderRadius: 12,
      marginBottom: 4,
    },
    optionRowSelected: {
      backgroundColor: colors.CARD_ALT,
    },
    optionText: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.TEXT,
    },
    optionTextSelected: {
      color: colors.PRIMARY,
      fontWeight: '700',
    },

    /* Digital Clock Display Header */
    timeReadoutContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: `${colors.PRIMARY}14`,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 20,
      borderWidth: 1.5,
      borderColor: `${colors.PRIMARY}40`,
      marginBottom: 16,
    },
    timeReadoutText: {
      fontSize: 30,
      fontWeight: '900',
      color: colors.PRIMARY,
      letterSpacing: 1,
    },
    timeReadoutColon: {
      color: colors.PRIMARY,
      fontWeight: '500',
    },
    timeReadoutPeriodBadge: {
      backgroundColor: '#8B5CF6',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 10,
      marginLeft: 6,
    },
    timeReadoutPeriodText: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.WHITE,
      letterSpacing: 0.5,
    },

    /* iOS-Style Wheel Picker Container */
    pickerWheelContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      height: 190,
      marginBottom: 16,
      backgroundColor: colors.CARD_ALT,
      borderRadius: 20,
      paddingHorizontal: 8,
      paddingVertical: 6,
      position: 'relative',
      borderWidth: 1.5,
      borderColor: colors.BORDER,
    },
    centerSelectionBand: {
      position: 'absolute',
      left: 2,
      right: 2,
      top: 44,
      height: 44,
      backgroundColor: `${colors.PRIMARY}26`,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: `${colors.PRIMARY}59`,
      zIndex: 1,
    },
    wheelWrapper: {
      height: 132,
      width: '100%',
      position: 'relative',
      overflow: 'hidden',
    },
    pickerColumn: {
      flex: 1,
      alignItems: 'center',
      height: '100%',
      zIndex: 2,
    },
    columnHeader: {
      fontSize: 11,
      fontWeight: '800',
      color: colors.TEXT_SECONDARY,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      marginBottom: 6,
      marginTop: 2,
    },
    pickerItem: {
      height: 44,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 12,
      marginHorizontal: 4,
    },
    pickerItemText: {
      fontSize: 17,
      fontWeight: '600',
      color: colors.TEXT_SECONDARY,
    },
    pickerItemTextSelected: {
      fontSize: 20,
      fontWeight: '900',
      color: colors.PRIMARY,
    },
    pickerSeparator: {
      fontSize: 24,
      fontWeight: '900',
      color: colors.PRIMARY,
      paddingHorizontal: 2,
      marginTop: 20,
      zIndex: 2,
    },
    timeModalButtonsRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 4,
    },
    timeModalClearBtn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 16,
      backgroundColor: colors.CARD_ALT,
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: colors.BORDER,
    },
    timeModalClearText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.TEXT_SECONDARY,
    },
    timeModalSetBtn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 16,
      backgroundColor: colors.PRIMARY,
      alignItems: 'center',
      shadowColor: colors.PRIMARY,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 10,
      elevation: 5,
    },
    timeModalSetText: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.WHITE,
      letterSpacing: 0.3,
    },
  });