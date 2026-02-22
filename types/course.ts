// 课程数据结构
export interface Course {
  id: string;
  name: string;        // 课程名称
  teacher: string;     // 教师
  location: string;    // 教室/地点
  weekDay: number;     // 星期几 1-7
  startSection: number; // 开始节次 1-12
  endSection: number;   // 结束节次 1-12
  startWeek: number;    // 开始周
  endWeek: number;      // 结束周
  weekType: 'all' | 'odd' | 'even'; // 全部/单周/双周
  color: string;       // 显示颜色
}

// 学期信息
export interface Semester {
  id: string;
  name: string;        // 如 "2024-2025-1"
  startDate: string;   // 学期开始日期 YYYY-MM-DD
  totalWeeks: number;  // 总周数
}

// 正方教务系统课程原始数据
export interface ZFCourse {
  kcmc: string;   // 课程名称
  xm: string;    // 教师姓名
  cdmc: string;  // 上课地点
  zcd: string;   // 周次描述 如 "1-16周"
  xqj: string;   // 星期几 "1"-"7"
  jcs: string;   // 节次 如 "1-2"
  kssj: string;  // 开始时间
  jssj: string;  // 结束时间
}
