import { ref } from 'vue'

let socket = null;

export const message = ref({
    value: 0,
    status: "离线",
    time: null
});

export const wsData = ref(null); 

export function initWebSocket(url) {
    if (socket) return; // 防止重复连接

    // 1. 建立连接
    socket = new WebSocket(url);

    // 2. 连接成功时的回调
    socket.onopen = function() {
        console.log('✅ WebSocket 连接成功，目标地址：', url);
        message.value.status = '在线'; // ⭐ 加了 .value
    };

    // 3. 核心：接收后端信息的回调
    socket.onmessage = function(event) {
        console.log('📥 收到后端原始数据:', event.data);
        
        message.value.value++; // ⭐ 加了 .value
        message.value.time = new Date().toLocaleTimeString(); // ⭐ 加了 .value
        
        try {
            const jsonData = JSON.parse(event.data);
            if (jsonData.type === 'bigScreenData') {
                wsData.value = jsonData.data; 
                console.log('收到大屏业务数据啦：', jsonData.data);
            }
            if (jsonData.type === 'heartbeat') {
                console.log('收到心跳包，证明连接活着');
            }
        } catch (error) {
            console.warn('收到的不是JSON格式数据，原始内容是:', event.data);
        }
    };

    // 4. 连接关闭的回调
    socket.onclose = function() {
        console.log('❌ WebSocket 连接已关闭');
        message.value.status = '离线'; // ⭐ 加了 .value
    };

    // 5. 报错的回调
    socket.onerror = function(error) {
        console.error('⚠️ WebSocket 发生错误:', error);
        message.value.status = '错误';
    };
}