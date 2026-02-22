import React, { useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Pressable,
    Dimensions,
    Modal,
    TouchableOpacity,
} from 'react-native';
import { Course } from '../types/course';
import CourseBlock from './CourseBlock';

const { width } = Dimensions.get('window');
const DAY_WIDTH = (width - 28) / 7; // 7列宽度
const SECTION_HEIGHT = 58;
const SECTION_START = 44;
const TOTAL_SECTIONS = 12;

const WEEK_DAYS = ['一', '二', '三', '四', '五', '六', '日'];
const SECTIONS = Array.from({ length: TOTAL_SECTIONS }, (_, i) => i + 1);

interface WeekViewProps {
    courses: Course[];
    currentWeek: number;
}

export default function WeekView({ courses, currentWeek }: WeekViewProps) {
    const [selectedCourse, setSelectedCourse] = React.useState<Course | null>(null);

    // 过滤当前周的课程
    const weekCourses = courses.filter(c => {
        if (c.startWeek > currentWeek || c.endWeek < currentWeek) return false;
        if (c.weekType === 'odd' && currentWeek % 2 === 0) return false;
        if (c.weekType === 'even' && currentWeek % 2 === 1) return false;
        return true;
    });

    return (
        <View style={styles.container}>
            {/* 列头：节次 + 星期 */}
            <View style={styles.header}>
                <View style={styles.cornerCell} />
                {WEEK_DAYS.map((d, i) => (
                    <View key={i} style={styles.dayHeader}>
                        <Text style={styles.dayText}>周{d}</Text>
                    </View>
                ))}
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.body}>
                    {/* 节次列 */}
                    <View style={styles.sectionCol}>
                        {SECTIONS.map(s => (
                            <View key={s} style={styles.sectionCell}>
                                <Text style={styles.sectionNum}>{s}</Text>
                            </View>
                        ))}
                    </View>

                    {/* 7天列 */}
                    {[1, 2, 3, 4, 5, 6, 7].map(day => {
                        const dayCourses = weekCourses.filter(c => c.weekDay === day);
                        return (
                            <View key={day} style={styles.dayCol}>
                                {/* 背景格子 */}
                                {SECTIONS.map(s => (
                                    <View
                                        key={s}
                                        style={[styles.cell, s % 2 === 0 ? styles.cellEven : null]}
                                    />
                                ))}
                                {/* 课程块（绝对定位） */}
                                {dayCourses.map(c => (
                                    <CourseBlock
                                        key={c.id}
                                        course={c}
                                        onPress={setSelectedCourse}
                                    />
                                ))}
                            </View>
                        );
                    })}
                </View>
            </ScrollView>

            {/* 课程详情弹窗 */}
            <Modal
                visible={!!selectedCourse}
                transparent
                animationType="fade"
                onRequestClose={() => setSelectedCourse(null)}
            >
                <Pressable style={styles.overlay} onPress={() => setSelectedCourse(null)}>
                    <View style={styles.detailCard}>
                        <View style={[styles.detailColorBar, { backgroundColor: selectedCourse?.color }]} />
                        <View style={styles.detailBody}>
                            <Text style={styles.detailName}>{selectedCourse?.name}</Text>
                            {selectedCourse?.teacher ? (
                                <Text style={styles.detailItem}>👨‍🏫 {selectedCourse.teacher}</Text>
                            ) : null}
                            {selectedCourse?.location ? (
                                <Text style={styles.detailItem}>📍 {selectedCourse.location}</Text>
                            ) : null}
                            <Text style={styles.detailItem}>
                                ⏰ 第 {selectedCourse?.startSection}-{selectedCourse?.endSection} 节
                            </Text>
                            <Text style={styles.detailItem}>
                                📅 第 {selectedCourse?.startWeek}-{selectedCourse?.endWeek} 周
                                {selectedCourse?.weekType === 'odd' ? '（单周）' : selectedCourse?.weekType === 'even' ? '（双周）' : ''}
                            </Text>
                            <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedCourse(null)}>
                                <Text style={styles.closeBtnText}>关闭</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Pressable>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FD' },
    header: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#EAEAF0',
        paddingBottom: 4,
    },
    cornerCell: { width: 28 },
    dayHeader: {
        flex: 1,
        alignItems: 'center',
        paddingTop: 6,
    },
    dayText: { fontSize: 12, color: '#555', fontWeight: '600' },
    body: { flexDirection: 'row' },
    sectionCol: { width: 28 },
    sectionCell: {
        height: SECTION_HEIGHT,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#EAEAF0',
    },
    sectionNum: { fontSize: 10, color: '#AAA' },
    dayCol: {
        flex: 1,
        position: 'relative',
    },
    cell: {
        height: SECTION_HEIGHT,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#EAEAF0',
        borderRightWidth: StyleSheet.hairlineWidth,
        borderRightColor: '#EAEAF0',
    },
    cellEven: { backgroundColor: '#F5F5FA' },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    detailCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        width: '100%',
        maxWidth: 340,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 8,
    },
    detailColorBar: { height: 8 },
    detailBody: { padding: 20 },
    detailName: { fontSize: 18, fontWeight: '700', color: '#1A1A2E', marginBottom: 12 },
    detailItem: { fontSize: 14, color: '#555', marginBottom: 8, lineHeight: 20 },
    closeBtn: {
        marginTop: 12,
        backgroundColor: '#4A90D9',
        borderRadius: 10,
        paddingVertical: 10,
        alignItems: 'center',
    },
    closeBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
