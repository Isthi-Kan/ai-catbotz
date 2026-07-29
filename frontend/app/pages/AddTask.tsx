import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TextInput,
    TouchableOpacity,
    Alert,
    Animated,
    Easing,
    TouchableWithoutFeedback,
    Keyboard,
    Platform,
} from 'react-native';
import { Calendar, X, Bell, RefreshCw } from 'lucide-react-native';
import Calender, { ScheduleSelection } from './Calender';
import { useTheme, ThemeColors } from '@/share/ThemeContext';

interface AddTaskProps {
    visible: boolean;
    onClose: () => void;
    onAddTask: (
        title: string,
        category: 'work' | 'personal' | 'important' | 'study',
        scheduleDetails?: ScheduleSelection | null
    ) => void | Promise<void>;
}

const categoryColors = {
    work: {
        activeBg: '#28deebff',
        activeText: '#FFFFFF',
        inactiveBg: 'rgba(27, 255, 179, 0.1)',
        inactiveBorder: 'rgba(27, 168, 255, 0.3)',
        inactiveText: '#4dd5ffff',
        shadow: 'rgba(27, 190, 255, 0.45)',
    },
    personal: {
        activeBg: '#8B5CF6',
        activeText: '#FFFFFF',
        inactiveBg: 'rgba(139, 92, 246, 0.10)',
        inactiveBorder: 'rgba(139, 92, 246, 0.30)',
        inactiveText: '#8B5CF6',
        shadow: 'rgba(139, 92, 246, 0.45)',
    },
    important: {
        activeBg: '#ff5353ff',
        activeText: '#FFFFFF',
        inactiveBg: 'rgba(239, 68, 68, 0.10)',
        inactiveBorder: 'rgba(239, 68, 68, 0.30)',
        inactiveText: '#ff4d4dff',
        shadow: 'rgba(239, 68, 68, 0.45)',
    },
    study: {
        activeBg: '#11d194ff',
        activeText: '#FFFFFF',
        inactiveBg: 'rgba(16, 185, 129, 0.10)',
        inactiveBorder: 'rgba(16, 185, 129, 0.30)',
        inactiveText: '#10B981',
        shadow: 'rgba(16, 185, 129, 0.45)',
    },
};

export default function AddTask({ visible, onClose, onAddTask }: AddTaskProps) {
    const { colors } = useTheme();
    const styles = useMemo(() => getStyles(colors), [colors]);

    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskCategory, setNewTaskCategory] = useState<'work' | 'personal' | 'important' | 'study'>('work');
    const [calendarVisible, setCalendarVisible] = useState(false);

    // Selected schedule details from Calender popup
    const [scheduleDetails, setScheduleDetails] = useState<ScheduleSelection | null>(null);

    const [showModal, setShowModal] = useState(visible);
    const anim = useRef(new Animated.Value(0)).current;
    const keyboardOffset = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

        const showSub = Keyboard.addListener(showEvent, (e) => {
            Animated.timing(keyboardOffset, {
                toValue: -e.endCoordinates.height,
                duration: e.duration || 250,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }).start();
        });

        const hideSub = Keyboard.addListener(hideEvent, (e) => {
            Animated.timing(keyboardOffset, {
                toValue: 0,
                duration: e.duration || 250,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }).start();
        });

        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, [keyboardOffset]);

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
        Keyboard.dismiss();
        Animated.timing(anim, {
            toValue: 0,
            duration: 240,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
        }).start(() => {
            onClose();
        });
    };

    const handleAddTask = async () => {
        if (!newTaskTitle.trim()) {
            Alert.alert('Validation Error', 'Please enter a task title.');
            return;
        }

        await onAddTask(newTaskTitle.trim(), newTaskCategory, scheduleDetails);
        setNewTaskTitle('');
        setScheduleDetails(null);
        handleClose();
    };

    const entryTranslateY = anim.interpolate({
        inputRange: [0, 1],
        outputRange: [400, 0],
    });

    const translateY = Animated.add(entryTranslateY, keyboardOffset);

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
                                        { translateY },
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

                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Create New Task</Text>

                                <View style={styles.headerRightActions}>
                                    {/* Calender Icon  */}
                                    <TouchableOpacity style={styles.closeBtn} onPress={() => setCalendarVisible(true)}>
                                        <Calendar size={20} color={colors.TEXT_SECONDARY} />
                                    </TouchableOpacity>

                                    <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                                        <X size={20} color={colors.TEXT_SECONDARY} />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* Display Selected Schedule Details below "Create New Task" */}
                            {scheduleDetails && (
                                <View style={styles.scheduleContainer}>
                                    <View style={styles.scheduleChipRow}>
                                        {/* Date & Time */}
                                        <View style={styles.scheduleBadge}>
                                            <Calendar size={13} color={colors.PRIMARY} />
                                            <Text style={styles.scheduleBadgeText}>
                                                {scheduleDetails.dateString}
                                                {scheduleDetails.time !== 'None' ? ` • ${scheduleDetails.time}` : ''}
                                            </Text>
                                        </View>

                                        {/* Reminder (if not None) */}
                                        {scheduleDetails.reminder !== 'None' && (
                                            <View style={[styles.scheduleBadge, styles.reminderBadge]}>
                                                <Bell size={13} color="#8B5CF6" />
                                                <Text style={[styles.scheduleBadgeText, { color: '#8B5CF6' }]}>
                                                    {scheduleDetails.reminder}
                                                </Text>
                                            </View>
                                        )}

                                        {/* Repeat (if not None) */}
                                        {scheduleDetails.repeat !== 'None' && (
                                            <View style={[styles.scheduleBadge, styles.repeatBadge]}>
                                                <RefreshCw size={13} color="#10B981" />
                                                <Text style={[styles.scheduleBadgeText, { color: '#10B981' }]}>
                                                    {scheduleDetails.repeat}
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            )}

                            <Text style={styles.modalLabel}>Task Title</Text>
                            <TextInput
                                style={styles.modalInput}
                                placeholder="e.g. Design Landing Page"
                                placeholderTextColor={colors.PLACEHOLDER}
                                value={newTaskTitle}
                                onChangeText={setNewTaskTitle}
                            />

                            <Text style={styles.modalLabel}>Category</Text>
                            <View style={styles.categoryPickerRow}>
                                {(['work', 'personal', 'important', 'study'] as const).map((cat) => {
                                    const isSelected = newTaskCategory === cat;
                                    const catTheme = categoryColors[cat];
                                    return (
                                        <TouchableOpacity
                                            key={cat}
                                            style={[
                                                styles.categoryChip,
                                                {
                                                    backgroundColor: isSelected ? catTheme.activeBg : catTheme.inactiveBg,
                                                    borderColor: isSelected ? catTheme.activeBg : catTheme.inactiveBorder,
                                                },
                                                isSelected && {
                                                    shadowColor: catTheme.shadow,
                                                    shadowOffset: { width: 0, height: 6 },
                                                    shadowOpacity: 0.4,
                                                    shadowRadius: 10,
                                                    elevation: 6,
                                                },
                                            ]}
                                            onPress={() => setNewTaskCategory(cat)}>
                                            <Text
                                                style={[
                                                    styles.categoryChipText,
                                                    {
                                                        color: isSelected ? catTheme.activeText : catTheme.inactiveText,
                                                    },
                                                ]}>
                                                {cat.toUpperCase()}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>

                            <TouchableOpacity
                                style={styles.createTaskBtn}
                                onPress={handleAddTask}
                                activeOpacity={0.85}>
                                <Text style={styles.createTaskBtnText}>Add Task</Text>
                            </TouchableOpacity>
                        </Animated.View>
                    </TouchableWithoutFeedback>
                </Animated.View>
            </TouchableWithoutFeedback>

            {/* Calender Popup Menu */}
            <Calender
                visible={calendarVisible}
                onClose={() => setCalendarVisible(false)}
                onSelectSchedule={(selection) => {
                    setScheduleDetails(selection);
                }}
            />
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
            paddingHorizontal: 24,
            paddingTop: 14,
            paddingBottom: 40,
            // Card Top Shadow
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
            marginBottom: 16,
        },
        modalHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 18,
        },
        headerRightActions: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        modalTitle: {
            fontSize: 22,
            fontWeight: '800',
            color: colors.TEXT,
            letterSpacing: -0.4,
        },
        closeBtn: {
            width: 34,
            height: 34,
            borderRadius: 17,
            backgroundColor: colors.CARD_ALT,
            justifyContent: 'center',
            alignItems: 'center',
        },

        /* Schedule Details Display Card */
        scheduleContainer: {
            backgroundColor: colors.CARD_ALT,
            borderRadius: 16,
            padding: 12,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: colors.BORDER,
        },
        scheduleChipRow: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8,
        },
        scheduleBadge: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            backgroundColor: `${colors.PRIMARY}18`,
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: `${colors.PRIMARY}40`,
        },
        reminderBadge: {
            backgroundColor: 'rgba(139, 92, 246, 0.10)',
            borderColor: 'rgba(139, 92, 246, 0.25)',
        },
        repeatBadge: {
            backgroundColor: 'rgba(16, 185, 129, 0.10)',
            borderColor: 'rgba(16, 185, 129, 0.25)',
        },
        scheduleBadgeText: {
            fontSize: 12,
            fontWeight: '700',
            color: colors.PRIMARY,
        },

        modalLabel: {
            fontSize: 12,
            fontWeight: '700',
            color: colors.TEXT_SECONDARY,
            letterSpacing: 0.8,
            textTransform: 'uppercase',
            marginBottom: 8,
            marginTop: 4,
        },
        modalInput: {
            backgroundColor: colors.CARD_ALT,
            borderWidth: 1.5,
            borderColor: colors.BORDER,
            borderRadius: 16,
            paddingHorizontal: 16,
            height: 52,
            fontSize: 15,
            fontWeight: '600',
            color: colors.TEXT,
            marginBottom: 20,
            shadowColor: colors.PRIMARY,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.04,
            shadowRadius: 6,
            elevation: 1,
        },
        categoryPickerRow: {
            flexDirection: 'row',
            gap: 8,
            marginBottom: 28,
        },
        categoryChip: {
            flex: 1,
            paddingVertical: 13,
            paddingHorizontal: 8,
            borderRadius: 14,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1.5,
        },
        categoryChipText: {
            fontSize: 10,
            fontWeight: '700',
            letterSpacing: 0.1,
        },
        createTaskBtn: {
            backgroundColor: colors.PRIMARY,
            paddingVertical: 16,
            borderRadius: 18,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: colors.PRIMARY,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.38,
            shadowRadius: 14,
            elevation: 6,
            marginTop: 1,
        },
        createTaskBtnText: {
            color: colors.WHITE,
            fontSize: 16,
            fontWeight: '800',
            letterSpacing: 0.4,
        },
    });