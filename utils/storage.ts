import AsyncStorage from '@react-native-async-storage/async-storage';
import { Course, Semester } from '../types/course';

const COURSES_KEY = 'classschedule_courses';
const SEMESTER_KEY = 'classschedule_semester';
const CURRENT_WEEK_KEY = 'classschedule_current_week';
const START_DATE_KEY = 'classschedule_start_date';

// 保存课程列表
export async function saveCourses(courses: Course[]): Promise<void> {
    await AsyncStorage.setItem(COURSES_KEY, JSON.stringify(courses));
}

// 读取课程列表
export async function loadCourses(): Promise<Course[]> {
    const data = await AsyncStorage.getItem(COURSES_KEY);
    if (!data) return [];
    return JSON.parse(data) as Course[];
}

// 保存学期信息
export async function saveSemester(semester: Semester): Promise<void> {
    await AsyncStorage.setItem(SEMESTER_KEY, JSON.stringify(semester));
}

// 读取学期信息
export async function loadSemester(): Promise<Semester | null> {
    const data = await AsyncStorage.getItem(SEMESTER_KEY);
    if (!data) return null;
    return JSON.parse(data) as Semester;
}

// 保存学期开始日期
export async function saveStartDate(date: string): Promise<void> {
    await AsyncStorage.setItem(START_DATE_KEY, date);
}

// 读取学期开始日期
export async function loadStartDate(): Promise<string | null> {
    return AsyncStorage.getItem(START_DATE_KEY);
}

/**
 * 根据学期开始日期计算当前是第几周
 */
export function calcCurrentWeek(startDateStr: string): number {
    const start = new Date(startDateStr);
    const now = new Date();
    const diff = now.getTime() - start.getTime();
    const week = Math.ceil(diff / (7 * 24 * 60 * 60 * 1000));
    return Math.max(1, Math.min(week, 25));
}

// 清除所有课程数据
export async function clearCourses(): Promise<void> {
    await AsyncStorage.removeItem(COURSES_KEY);
}
