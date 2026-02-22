import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    Alert,
} from 'react-native';
import { Course } from '../types/course';
import { loadCourses, loadStartDate, calcCurrentWeek } from '../utils/storage';
import WeekView from '../components/WeekView';

interface HomeScreenProps {
    onGoImport: () => void;
}

export default function HomeScreen({ onGoImport }: HomeScreenProps) {
    const [courses, setCourses] = useState<Course[]>([]);
    const [currentWeek, setCurrentWeek] = useState(1);
    const [totalWeeks] = useState(20);

    const loadData = useCallback(async () => {
        const [c, startDate] = await Promise.all([loadCourses(), loadStartDate()]);
        setCourses(c);
        if (startDate) {
            setCurrentWeek(calcCurrentWeek(startDate));
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const prevWeek = () => setCurrentWeek(w => Math.max(1, w - 1));
    const nextWeek = () => setCurrentWeek(w => Math.min(totalWeeks, w + 1));

    return (
        <SafeAreaView style={styles.safe}>
            <StatusBar barStyle="light-content" backgroundColor="#4A90D9" />

            {/* 顶部栏 */}
            <View style={styles.topBar}>
                <TouchableOpacity style={styles.weekBtn} onPress={prevWeek}>
                    <Text style={styles.weekBtnText}>‹</Text>
                </TouchableOpacity>

                <View style={styles.titleArea}>
                    <Text style={styles.titleText}>课程表</Text>
                    <Text style={styles.weekLabel}>第 {currentWeek} 周</Text>
                </View>

                <TouchableOpacity style={styles.weekBtn} onPress={nextWeek}>
                    <Text style={styles.weekBtnText}>›</Text>
                </TouchableOpacity>
            </View>

            {/* 周视图主体 */}
            {courses.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyIcon}>📅</Text>
                    <Text style={styles.emptyTitle}>还没有课程</Text>
                    <Text style={styles.emptyDesc}>点击下方按钮，登录教务系统导入课程表</Text>
                    <TouchableOpacity style={styles.importBtn} onPress={onGoImport}>
                        <Text style={styles.importBtnText}>去导入课程</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <WeekView courses={courses} currentWeek={currentWeek} />
            )}

            {/* 底部导入按钮 */}
            {courses.length > 0 && (
                <TouchableOpacity style={styles.fab} onPress={onGoImport}>
                    <Text style={styles.fabText}>↻ 重新导入</Text>
                </TouchableOpacity>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#4A90D9' },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#4A90D9',
        paddingHorizontal: 8,
        paddingVertical: 10,
    },
    weekBtn: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    weekBtnText: { color: '#fff', fontSize: 22, fontWeight: '700' },
    titleArea: { flex: 1, alignItems: 'center' },
    titleText: { color: '#fff', fontSize: 17, fontWeight: '700' },
    weekLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 1 },
    empty: {
        flex: 1,
        backgroundColor: '#F8F9FD',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
    },
    emptyIcon: { fontSize: 64, marginBottom: 16 },
    emptyTitle: { fontSize: 20, fontWeight: '700', color: '#1A1A2E', marginBottom: 8 },
    emptyDesc: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 22, marginBottom: 32 },
    importBtn: {
        backgroundColor: '#4A90D9',
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: 36,
    },
    importBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 20,
        backgroundColor: '#4A90D9',
        borderRadius: 24,
        paddingVertical: 10,
        paddingHorizontal: 20,
        shadowColor: '#4A90D9',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 6,
    },
    fabText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
