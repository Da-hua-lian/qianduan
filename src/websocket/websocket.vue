<template>
  <div class="box">
    <h2>这是我的 WebSocket 模拟测试页</h2>
    
    <p>设备状态：{{ message.status}}</p>
    <p>数据更新时间：{{ message.time }}</p>
    <p>接收用户数：{{ message.value }}</p>
    <p>后端数据时间: {{ wsData?.time }}</p>
    
    <!-- 1. 改变按钮的文字和点击事件 -->
    <button @click="startConnect">点击连接并获取数据</button>
    
    <div style="padding: 20px; margin-top: 15px;">
      <input 
        type="text" 
        v-model="inputValue" 
        placeholder="输入 wss:// 网址，然后点上面的按钮"
        style="padding: 8px; font-size: 16px; border: 1px solid #ccc; border-radius: 4px; width: 350px;"
      />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 导入需要的东西（不需要导入 onMounted 了）
import { initWebSocket, wsData, message } from '@/websocket/socket.js'

// 声明输入框的变量（给个默认值方便你测试）
const inputValue = ref('ws://100.66.2.33:8080')

// 2. 新建一个点击按钮触发的函数
const startConnect = () => {
  // 简单校验一下，别让用户乱点
  if (!inputValue.value) {
    alert('请先输入 WebSocket 网址！')
    return
  }
  
  console.log('🖱️ 用户点击了按钮，准备连接：', inputValue.value)
  // 把输入框里的值传给 initWebSocket
  initWebSocket(inputValue.value)
}
</script>

<style scoped>
.box {
  border: 2px dashed #409eff;
  padding: 20px;
  border-radius: 8px;
  background-color: #f0f9ff;
}
</style>