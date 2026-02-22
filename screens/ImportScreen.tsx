import React, { useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    StatusBar,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { ZFCourse } from '../types/course';
import { parseZFCourses } from '../utils/courseParser';
import { saveCourses, saveStartDate } from '../utils/storage';

const LOGIN_URL = 'http://jwc.nncat.edu.cn:8080/jwglxt/xtgl/login_slogin.html';

// 学校 CAS 统一身份验证，登录后跳回教务系统主页
const CAS_LOGIN_URL = 'https://rz.nncat.edu.cn/cas/login?service=http%3A%2F%2Fjwc.nncat.edu.cn%3A8080%2Fjwglxt%2Fxtgl%2Findex_initMenu.html%3Fjsdm%3Dxs';

// 正方V9课表接口
const COURSE_API = 'http://jwc.nncat.edu.cn:8080/jwglxt/kbcx/xskbcx_cxXsKb.html';

interface ImportScreenProps {
    onImportSuccess: () => void;
    onBack: () => void;
}

export default function ImportScreen({ onImportSuccess, onBack }: ImportScreenProps) {
    const webViewRef = useRef<any>(null);
    const [step, setStep] = useState<'login' | 'fetching' | 'done'>('login');
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [xnm, setXnm] = useState('2024');   // 学年，如 2024 表示 2024-2025 学年
    const [xqm, setXqm] = useState('3');       // 学期：3=第一学期，12=第二学期

    const [currentUrl, setCurrentUrl] = useState(LOGIN_URL);

    // 切换到统一身份验证登录
    const goToCASLogin = () => {
        setCurrentUrl(CAS_LOGIN_URL);
        webViewRef.current?.reload?.();
    };

    // 切换到账号密码登录
    const goToNormalLogin = () => {
        setCurrentUrl(LOGIN_URL);
    };

    // 检测是否已登录成功
    const onNavigationStateChange = (navState: any) => {
        const url = navState.url || '';
        // 登录成功的标志 URL：index_initMenu 或其他 jwglxt 主页（非登录页、非 CAS 页）
        const isLoggedIn =
            url.includes('jwglxt') &&
            !url.includes('login_slogin') &&
            !url.includes('rz.nncat.edu.cn') &&
            !url.includes('/cas/');
        if (isLoggedIn && step === 'login') {
            fetchCourses();
        }
    };

    const fetchCourses = () => {
        setStep('fetching');
        setLoading(true);

        // 注入 JS，调用正方课表接口
        const js = `
      (async function() {
        try {
          const formData = new URLSearchParams();
          formData.append('xnm', '${xnm}');
          formData.append('xqm', '${xqm}');
          formData.append('_search', 'false');
          formData.append('nd', Date.now().toString());
          formData.append('queryModel.showCount', '200');
          formData.append('queryModel.currentPage', '1');
          formData.append('queryModel.sortName', '');
          formData.append('queryModel.sortOrder', 'asc');
          formData.append('time', '1');

          const res = await fetch('${COURSE_API}', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData.toString(),
          });
          const json = await res.json();
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'courses', data: json.items || [] }));
        } catch(e) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', message: e.message }));
        }
      })();
      true;
    `;
        webViewRef.current?.injectJavaScript(js);
    };

    const onMessage = async (event: any) => {
        try {
            const msg = JSON.parse(event.nativeEvent.data);
            if (msg.type === 'error') {
                setLoading(false);
                Alert.alert('获取失败', '无法获取课程数据：' + msg.message + '\n请检查是否已成功登录教务系统');
                setStep('login');
                return;
            }
            if (msg.type === 'courses') {
                const rawCourses: ZFCourse[] = msg.data;
                if (!rawCourses || rawCourses.length === 0) {
                    setLoading(false);
                    Alert.alert('没有课程', '未获取到本学期课程数据，请确认学年学期设置是否正确');
                    setStep('login');
                    return;
                }
                const courses = parseZFCourses(rawCourses);
                await saveCourses(courses);
                if (startDate) {
                    await saveStartDate(startDate);
                }
                setLoading(false);
                setStep('done');
                Alert.alert('导入成功', `成功导入 ${courses.length} 条课程！`, [
                    { text: '查看课程表', onPress: onImportSuccess },
                ]);
            }
        } catch (e) {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safe}>
            <StatusBar barStyle="light-content" backgroundColor="#4A90D9" />

            {/* 顶部栏 */}
            <View style={styles.topBar}>
                <TouchableOpacity style={styles.backBtn} onPress={onBack}>
                    <Text style={styles.backText}>‹ 返回</Text>
                </TouchableOpacity>
                <Text style={styles.topTitle}>导入课程</Text>
                <View style={{ width: 60 }} />
            </View>

            {/* 参数设置区 */}
            <View style={styles.paramArea}>
                <Text style={styles.paramTitle}>📋 导入设置</Text>
                <View style={styles.paramRow}>
                    <Text style={styles.paramLabel}>学年</Text>
                    <TextInput
                        style={styles.paramInput}
                        value={xnm}
                        onChangeText={setXnm}
                        placeholder="如 2024"
                        keyboardType="number-pad"
                    />
                    <Text style={styles.paramLabel}>学期</Text>
                    <View style={styles.semesterBtns}>
                        <TouchableOpacity
                            style={[styles.semBtn, xqm === '3' && styles.semBtnActive]}
                            onPress={() => setXqm('3')}
                        >
                            <Text style={[styles.semBtnText, xqm === '3' && styles.semBtnTextActive]}>第一学期</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.semBtn, xqm === '12' && styles.semBtnActive]}
                            onPress={() => setXqm('12')}
                        >
                            <Text style={[styles.semBtnText, xqm === '12' && styles.semBtnTextActive]}>第二学期</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={styles.paramRow}>
                    <Text style={styles.paramLabel}>学期开始日期</Text>
                    <TextInput
                        style={[styles.paramInput, { flex: 1 }]}
                        value={startDate}
                        onChangeText={setStartDate}
                        placeholder="如 2024-09-02"
                    />
                </View>
                <Text style={styles.paramHint}>
                    💡 点击下方按钮登录，登录成功后自动抓取课程数据
                </Text>

                {/* 登录方式切换按钮 */}
                <View style={styles.loginMethodRow}>
                    <TouchableOpacity
                        style={styles.casBtn}
                        onPress={goToCASLogin}
                    >
                        <Text style={styles.casBtnText}>🔐 统一身份验证登录（推荐）</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.normalBtn}
                        onPress={goToNormalLogin}
                    >
                        <Text style={styles.normalBtnText}>账号密码登录</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* WebView 登录区 */}
            <View style={styles.webviewContainer}>
                {loading && (
                    <View style={styles.loadingOverlay}>
                        <ActivityIndicator size="large" color="#4A90D9" />
                        <Text style={styles.loadingText}>正在获取课程数据...</Text>
                    </View>
                )}
                <WebView
                    ref={webViewRef}
                    source={{ uri: currentUrl }}
                    onNavigationStateChange={onNavigationStateChange}
                    onMessage={onMessage}
                    javaScriptEnabled
                    domStorageEnabled
                    thirdPartyCookiesEnabled
                    sharedCookiesEnabled
                    style={styles.webview}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#4A90D9' },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#4A90D9',
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    backBtn: { paddingHorizontal: 4, paddingVertical: 4 },
    backText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    topTitle: { flex: 1, textAlign: 'center', color: '#fff', fontSize: 17, fontWeight: '700' },
    paramArea: {
        backgroundColor: '#fff',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#EAEAF0',
    },
    paramTitle: { fontSize: 14, fontWeight: '700', color: '#1A1A2E', marginBottom: 10 },
    paramRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 },
    paramLabel: { fontSize: 13, color: '#555', marginRight: 4 },
    paramInput: {
        borderWidth: 1,
        borderColor: '#DDD',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        fontSize: 13,
        color: '#1A1A2E',
        minWidth: 80,
    },
    semesterBtns: { flexDirection: 'row', gap: 6 },
    semBtn: {
        borderWidth: 1,
        borderColor: '#DDD',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },
    semBtnActive: { backgroundColor: '#4A90D9', borderColor: '#4A90D9' },
    semBtnText: { fontSize: 12, color: '#555' },
    semBtnTextActive: { color: '#fff', fontWeight: '600' },
    paramHint: { fontSize: 11, color: '#999', marginTop: 4 },
    loginMethodRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
    casBtn: {
        flex: 1,
        backgroundColor: '#E8271C',
        borderRadius: 10,
        paddingVertical: 10,
        alignItems: 'center',
    },
    casBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
    normalBtn: {
        borderWidth: 1,
        borderColor: '#CCC',
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 14,
        alignItems: 'center',
    },
    normalBtnText: { color: '#666', fontSize: 12 },
    webviewContainer: { flex: 1, position: 'relative' },
    webview: { flex: 1 },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255,255,255,0.9)',
        zIndex: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: { marginTop: 12, fontSize: 15, color: '#4A90D9', fontWeight: '600' },
});
