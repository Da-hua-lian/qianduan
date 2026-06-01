<template>
  <div id="app">
    <nav class="navbar">
      <div class="nav-brand">雷达监控系统</div>
      <div class="nav-tabs">
        <button
          @click="currentView = 'dashboard'"
          :class="{ active: currentView === 'dashboard' }"
          class="nav-tab"
        >
          <i class="fas fa-tachometer-alt"></i>
          <span>基础仪表盘</span>
        </button>
        <button
          @click="currentView = 'airportRadar'"
          :class="{ active: currentView === 'airportRadar' }"
          class="nav-tab"
        >
          <i class="fas fa-satellite-dish"></i>
          <span>机场雷达</span>
        </button>
        <button
          @click="currentView = 'websocket'"
          :class="{ active: currentView === 'websocket' }"
          class="nav-tab"
        >
          <i class="fas fa-plug"></i>
          <span>WebSocket测试</span>
        </button>
      </div>
      <div class="nav-time">{{ currentTime }}</div>
    </nav>

    <main class="main-content">
      <DashboardNew v-if="currentView === 'dashboard'" />
      <AirportRadarDashboard v-else-if="currentView === 'airportRadar'" />
      <Websocket v-else />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import Websocket from './websocket/websocket.vue'
import DashboardNew from './views/DashboardNew.vue'
import AirportRadarDashboard from './views/AirportRadarDashboard.vue'

const currentView = ref('airportRadar')
const currentTime = ref('')

function updateTime() {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })
}

onMounted(() => {
  updateTime()
  const timer = setInterval(updateTime, 1000)
  onUnmounted(() => clearInterval(timer))
})
</script>

<style>
body {
  margin: 0;
  font-family: 'Noto Sans SC', sans-serif;
  background: #0a0a0a;
  color: white;
}

.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 60px;
  background: rgba(15, 25, 55, 0.9);
  border-bottom: 1px solid rgba(0, 255, 255, 0.3);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
}

.nav-brand {
  font-size: 20px;
  font-weight: 700;
  color: #00ffff;
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
}

.nav-tabs {
  display: flex;
  gap: 10px;
}

.nav-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: transparent;
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 6px;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: all 0.2s ease;
}

.nav-tab:hover {
  background: rgba(0, 255, 255, 0.1);
  color: #00ffff;
}

.nav-tab.active {
  background: rgba(0, 255, 255, 0.2);
  border-color: #00ffff;
  color: #00ffff;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
}

.nav-time {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  font-family: monospace;
}

.main-content {
  height: calc(100vh - 60px);
  overflow: auto;
}
</style>