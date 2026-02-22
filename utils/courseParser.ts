import { Course, ZFCourse } from '../types/course';

const COLORS = [
    '#4A90D9', '#7B68EE', '#FF6B6B', '#4CAF50',
    '#FF9800', '#9C27B0', '#00BCD4', '#F44336',
    '#3F51B5', '#009688', '#FF5722', '#607D8B',
];

/**
 * 解析正方教务系统返回的周次字符串
 * 如 "1-16周" → { startWeek: 1, endWeek: 16, weekType: 'all' }
 * 如 "1-15(单)" → { startWeek: 1, endWeek: 15, weekType: 'odd' }
 * 如 "2-16(双)" → { startWeek: 2, endWeek: 16, weekType: 'even' }
 */
function parseWeeks(zcd: string): { startWeek: number; endWeek: number; weekType: 'all' | 'odd' | 'even' } {
    const match = zcd.match(/(\d+)-(\d+)/);
    if (!match) return { startWeek: 1, endWeek: 16, weekType: 'all' };
    const startWeek = parseInt(match[1]);
    const endWeek = parseInt(match[2]);
    let weekType: 'all' | 'odd' | 'even' = 'all';
    if (zcd.includes('单')) weekType = 'odd';
    else if (zcd.includes('双')) weekType = 'even';
    return { startWeek, endWeek, weekType };
}

/**
 * 解析节次字符串
 * 如 "3-4" → { startSection: 3, endSection: 4 }
 */
function parseSections(jcs: string): { startSection: number; endSection: number } {
    const parts = jcs.trim().split('-');
    if (parts.length === 2) {
        return { startSection: parseInt(parts[0]), endSection: parseInt(parts[1]) };
    }
    const s = parseInt(parts[0]);
    return { startSection: s, endSection: s };
}

/**
 * 将正方教务系统原始课程列表转换为本地 Course 列表
 */
export function parseZFCourses(rawList: ZFCourse[]): Course[] {
    const courses: Course[] = [];
    const colorMap: Record<string, string> = {};
    let colorIndex = 0;

    for (const raw of rawList) {
        // 分配颜色（同一门课同色）
        if (!colorMap[raw.kcmc]) {
            colorMap[raw.kcmc] = COLORS[colorIndex % COLORS.length];
            colorIndex++;
        }

        // 有些课程数据包含多周，需要逐一展开（这里简化处理）
        const { startWeek, endWeek, weekType } = parseWeeks(raw.zcd || '');
        const { startSection, endSection } = parseSections(raw.jcs || '1-2');

        courses.push({
            id: `${raw.kcmc}-${raw.xqj}-${raw.jcs}-${raw.zcd}`,
            name: raw.kcmc || '未知课程',
            teacher: raw.xm || '',
            location: raw.cdmc || '',
            weekDay: parseInt(raw.xqj) || 1,
            startSection,
            endSection,
            startWeek,
            endWeek,
            weekType,
            color: colorMap[raw.kcmc],
        });
    }
    return courses;
}
