import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { Course } from '../types/course';

interface CourseBlockProps {
    course: Course;
    onPress?: (course: Course) => void;
}

const SECTION_HEIGHT = 58; // 每节课高度
const SECTION_START = 44;  // 表头高度

export default function CourseBlock({ course, onPress }: CourseBlockProps) {
    const top = SECTION_START + (course.startSection - 1) * SECTION_HEIGHT + 2;
    const height = (course.endSection - course.startSection + 1) * SECTION_HEIGHT - 4;

    return (
        <TouchableOpacity
            style={[styles.block, { top, height, backgroundColor: course.color }]}
            onPress={() => onPress?.(course)}
            activeOpacity={0.85}
        >
            <Text style={styles.name} numberOfLines={3}>{course.name}</Text>
            {course.location ? (
                <Text style={styles.location} numberOfLines={1}>@{course.location}</Text>
            ) : null}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    block: {
        position: 'absolute',
        left: 1,
        right: 1,
        borderRadius: 6,
        padding: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.15,
        shadowRadius: 2,
        elevation: 2,
    },
    name: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
        lineHeight: 15,
    },
    location: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 10,
        marginTop: 2,
    },
});
