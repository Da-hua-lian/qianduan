<template>
  <div class="dashboard-new">
    <!-- 顶部标题和指标 -->
    <div class="header">
      <h1 class="title">雷达监控仪表盘</h1>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-satellite-dish"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">24</div>
            <div class="stat-label">在线设备</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-crosshairs"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">8</div>
            <div class="stat-label">发现目标</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-shield-alt"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">12</div>
            <div class="stat-label">拦截成功</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">3</div>
            <div class="stat-label">告警事件</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 主要图表区域 -->
    <div class="main-content">
      <!-- 左栏：雷达图和数据列表 -->
      <div class="left-column">
        <div class="chart-card">
          <div class="card-header">
            <h3>雷达扫描分布</h3>
            <div class="card-actions">
              <button class="btn-icon"><i class="fas fa-sync-alt"></i></button>
            </div>
          </div>
          <div class="chart-container" ref="radarChart"></div>
        </div>
        <div class="data-card">
          <div class="card-header">
            <h3>目标列表</h3>
            <button class="btn-text">查看全部</button>
          </div>
          <div class="data-list">
            <div v-for="(target, index) in targets" :key="index" class="data-item">
              <div class="data-item-icon" :class="`status-${target.status}`">
                <i :class="target.icon"></i>
              </div>
              <div class="data-item-content">
                <div class="data-item-title">{{ target.name }}</div>
                <div class="data-item-subtitle">{{ target.distance }} km · {{ target.direction }}</div>
              </div>
              <div class="data-item-value">{{ target.speed }} km/h</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中栏：折线图和地图 -->
      <div class="center-column">
        <div class="chart-card">
          <div class="card-header">
            <h3>信号强度趋势</h3>
            <div class="time-filter">
              <select v-model="timeRange">
                <option value="1h">1小时</option>
                <option value="6h">6小时</option>
                <option value="24h">24小时</option>
              </select>
            </div>
          </div>
          <div class="chart-container" ref="lineChart"></div>
        </div>
        <div class="radar-card">
          <div class="card-header">
            <h3>雷达扫描监控</h3>
            <div class="radar-controls">
              <button class="btn-icon" @click="toggleRadar">
                <i :class="radarActive ? 'fas fa-pause' : 'fas fa-play'"></i>
              </button>
              <button class="btn-icon" @click="resetRadar">
                <i class="fas fa-redo"></i>
              </button>
            </div>
          </div>
          <div class="radar-container">
            <!-- 雷达圆圈 -->
            <div class="radar-circle" style="width: 300px; height: 300px;"></div>
            <div class="radar-circle" style="width: 200px; height: 200px;"></div>
            <div class="radar-circle" style="width: 100px; height: 100px;"></div>

            <!-- 雷达扫描线 -->
            <div class="radar-sweep" :style="{ animationPlayState: radarActive ? 'running' : 'paused' }"></div>

            <!-- 雷达目标 -->
            <div class="radar-target"
                 v-for="(target, index) in radarTargets"
                 :key="index"
                 :style="{
                   top: target.top + '%',
                   left: target.left + '%',
                   'background-color': target.color,
                   'box-shadow': `0 0 10px ${target.color}80`
                 }">
              <div class="target-tooltip">{{ target.id }}</div>
            </div>

            <!-- 雷达轨迹线 -->
            <div class="radar-trail" style="top: 50%; left: 50%; transform: rotate(45deg);"></div>
            <div class="radar-trail" style="top: 50%; left: 50%; transform: rotate(135deg);"></div>
            <div class="radar-trail" style="top: 50%; left: 50%; transform: rotate(225deg);"></div>
            <div class="radar-trail" style="top: 50%; left: 50%; transform: rotate(315deg);"></div>
          </div>
          <div class="radar-info">
            <div class="radar-stats">
              <div class="radar-stat">
                <span>扫描角度</span>
                <strong>{{ radarAngle }}°</strong>
              </div>
              <div class="radar-stat">
                <span>目标数量</span>
                <strong>{{ radarTargets.length }}</strong>
              </div>
              <div class="radar-stat">
                <span>扫描频率</span>
                <strong>{{ radarFrequency }} Hz</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右栏：柱状图和状态 -->
      <div class="right-column">
        <div class="chart-card">
          <div class="card-header">
            <h3>频段分布</h3>
          </div>
          <div class="chart-container" ref="barChart"></div>
        </div>
        <div class="status-card">
          <div class="card-header">
            <h3>系统状态</h3>
          </div>
          <div class="status-list">
            <div v-for="(system, index) in systems" :key="index" class="status-item">
              <div class="status-indicator" :class="`status-${system.status}`"></div>
              <div class="status-name">{{ system.name }}</div>
              <div class="status-value">{{ system.value }}</div>
            </div>
          </div>
        </div>

        <div class="operation-card">
          <div class="card-header">
            <h3>快速操作</h3>
          </div>
          <div class="operation-buttons">
            <button class="btn-operation track">
              <i class="fas fa-crosshairs"></i>
              <span>追踪目标</span>
              <div class="operation-toggle">
                <div class="toggle-switch">
                  <div class="toggle-knob"></div>
                </div>
              </div>
            </button>
            <button class="btn-operation attack">
              <i class="fas fa-bullseye"></i>
              <span>打击目标</span>
            </button>
            <button class="btn-operation lock">
              <i class="fas fa-lock"></i>
              <span>目标锁定</span>
            </button>
            <button class="btn-operation analyze">
              <i class="fas fa-chart-line"></i>
              <span>信号分析</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部数据面板 -->
    <div class="data-panel">
      <div class="data-panel-content">
        <div class="data-item">
          <div class="data-label">目标编号</div>
          <div class="data-value">#014</div>
        </div>
        <div class="data-item">
          <div class="data-label">经度</div>
          <div class="data-value">115.9216°</div>
        </div>
        <div class="data-item">
          <div class="data-label">纬度</div>
          <div class="data-value">40.3574°</div>
        </div>
        <div class="data-item">
          <div class="data-label">高度</div>
          <div class="data-value">99.7785m</div>
        </div>
        <div class="data-item">
          <div class="data-label">速度</div>
          <div class="data-value">19.5176m/s</div>
        </div>
        <div class="data-item">
          <div class="data-label">方位角</div>
          <div class="data-value">173.6286°</div>
        </div>
      </div>
    </div>

    <!-- 底部控制栏 -->
    <div class="footer-controls">
      <button class="btn-control active">
        <i class="fas fa-play"></i>
        <span>自动扫描</span>
      </button>
      <button class="btn-control">
        <i class="fas fa-pause"></i>
        <span>暂停</span>
      </button>
      <button class="btn-control">
        <i class="fas fa-redo"></i>
        <span>重置</span>
      </button>
      <div class="control-slider">
        <label>扫描灵敏度</label>
        <input type="range" min="1" max="10" v-model="sensitivity" class="slider">
        <span>{{ sensitivity }}/10</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'

// 图表引用
const radarChart = ref(null)
const lineChart = ref(null)
const barChart = ref(null)

// 数据
const timeRange = ref('1h')
const sensitivity = ref(7)
const targets = ref([
  { name: '目标 #014', distance: '12.5', direction: '东北', speed: '120', status: 'tracking', icon: 'fas fa-crosshairs' },
  { name: '目标 #007', distance: '8.2', direction: '正北', speed: '95', status: 'warning', icon: 'fas fa-exclamation-circle' },
  { name: '目标 #022', distance: '25.7', direction: '西南', speed: '150', status: 'normal', icon: 'fas fa-satellite' },
  { name: '目标 #009', distance: '5.1', direction: '东南', speed: '80', status: 'tracking', icon: 'fas fa-crosshairs' },
  { name: '目标 #013', distance: '18.3', direction: '西北', speed: '110', status: 'normal', icon: 'fas fa-satellite' }
])

const mapPoints = ref([
  { id: '#014', x: 30, y: 40, type: 'target' },
  { id: '#007', x: 50, y: 30, type: 'warning' },
  { id: '#022', x: 20, y: 60, type: 'target' },
  { id: '#009', x: 70, y: 50, type: 'tracking' },
  { id: '#013', x: 40, y: 70, type: 'normal' }
])

const systems = ref([
  { name: '雷达系统', status: 'online', value: '100%' },
  { name: '通信链路', status: 'online', value: '98%' },
  { name: '数据处理', status: 'warning', value: '85%' },
  { name: '存储系统', status: 'online', value: '92%' },
  { name: '电源系统', status: 'online', value: '100%' },
  { name: '冷却系统', status: 'error', value: '60%' }
])

// 雷达扫描数据
const radarActive = ref(true)
const radarAngle = ref(0)
const radarFrequency = ref(2.5)
const radarTargets = ref([
  { id: '#014', top: 50, left: 50, color: '#ff5555' },
  { id: '#007', top: 40, left: 60, color: '#ffaa00' },
  { id: '#022', top: 60, left: 30, color: '#00ffff' },
  { id: '#009', top: 35, left: 45, color: '#ff5555' },
  { id: '#013', top: 55, left: 65, color: '#55ff55' }
])

let radarInterval = null

function toggleRadar() {
  radarActive.value = !radarActive.value
  if (radarActive.value) {
    startRadarAnimation()
  } else {
    stopRadarAnimation()
  }
}

function resetRadar() {
  radarTargets.value = [
    { id: '#014', top: 50, left: 50, color: '#ff5555' },
    { id: '#007', top: 40, left: 60, color: '#ffaa00' },
    { id: '#022', top: 60, left: 30, color: '#00ffff' },
    { id: '#009', top: 35, left: 45, color: '#ff5555' },
    { id: '#013', top: 55, left: 65, color: '#55ff55' }
  ]
  radarAngle.value = 0
  radarFrequency.value = 2.5
}

function startRadarAnimation() {
  if (radarInterval) clearInterval(radarInterval)
  radarInterval = setInterval(() => {
    radarAngle.value = (radarAngle.value + 5) % 360
    // 随机移动目标位置模拟动态
    if (Math.random() > 0.7) {
      const randomIndex = Math.floor(Math.random() * radarTargets.value.length)
      const target = radarTargets.value[randomIndex]
      target.top = Math.max(10, Math.min(90, target.top + (Math.random() - 0.5) * 10))
      target.left = Math.max(10, Math.min(90, target.left + (Math.random() - 0.5) * 10))
    }
  }, 50)
}

function stopRadarAnimation() {
  if (radarInterval) {
    clearInterval(radarInterval)
    radarInterval = null
  }
}

// 初始化图表
let radarInstance = null
let lineInstance = null
let barInstance = null

function initCharts() {
  if (typeof window.echarts === 'undefined') {
    console.warn('ECharts未加载，请确保在index.html中引入')
    return
  }

  // 销毁旧实例
  if (radarInstance) radarInstance.dispose()
  if (lineInstance) lineInstance.dispose()
  if (barInstance) barInstance.dispose()

  // 雷达图
  if (radarChart.value) {
    radarInstance = window.echarts.init(radarChart.value)
    const radarOption = {
      radar: {
        indicator: [
          { name: '频段1', max: 100 },
          { name: '频段2', max: 100 },
          { name: '频段3', max: 100 },
          { name: '频段4', max: 100 },
          { name: '频段5', max: 100 }
        ],
        shape: 'circle',
        splitNumber: 4,
        axisLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.3)' } },
        splitLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.1)' } },
        splitArea: { areaStyle: { color: ['rgba(0, 255, 255, 0.02)', 'rgba(0, 255, 255, 0.05)'] } }
      },
      series: [{
        type: 'radar',
        data: [
          { value: [85, 70, 90, 65, 80], name: '当前信号', itemStyle: { color: '#00ffff' } },
          { value: [70, 60, 80, 75, 65], name: '历史平均', itemStyle: { color: '#ffaa00' } }
        ],
        lineStyle: { width: 2 },
        areaStyle: { opacity: 0.1 }
      }],
      color: ['#00ffff', '#ffaa00']
    }
    radarInstance.setOption(radarOption)
  }

  // 折线图
  if (lineChart.value) {
    lineInstance = window.echarts.init(lineChart.value)
    const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)
    const lineOption = {
      xAxis: {
        type: 'category',
        data: hours,
        axisLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.3)' } },
        axisLabel: { color: 'rgba(255, 255, 255, 0.7)' }
      },
      yAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.3)' } },
        axisLabel: { color: 'rgba(255, 255, 255, 0.7)' },
        splitLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.1)' } }
      },
      series: [{
        data: [65, 70, 75, 80, 85, 90, 85, 80, 75, 70, 65, 60, 55, 60, 65, 70, 75, 80, 85, 90, 95, 90, 85, 80],
        type: 'line',
        smooth: true,
        lineStyle: { color: '#00ffff', width: 3 },
        itemStyle: { color: '#00ffff' },
        areaStyle: { color: 'rgba(0, 255, 255, 0.1)' }
      }],
      grid: { left: '3%', right: '4%', bottom: '3%', top: '10%' }
    }
    lineInstance.setOption(lineOption)
  }

  // 柱状图
  if (barChart.value) {
    barInstance = window.echarts.init(barChart.value)
    const barOption = {
      xAxis: {
        type: 'category',
        data: ['0.9-1.2GHz', '1.2-1.8GHz', '1.8-2.4GHz', '2.4-3.0GHz', '3.0-3.6GHz', '3.6-4.2GHz'],
        axisLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.3)' } },
        axisLabel: {
          color: 'rgba(255, 255, 255, 0.7)',
          rotate: 45
        }
      },
      yAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.3)' } },
        axisLabel: { color: 'rgba(255, 255, 255, 0.7)' },
        splitLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.1)' } }
      },
      series: [{
        data: [120, 200, 150, 80, 70, 110],
        type: 'bar',
        itemStyle: { color: '#00ffff' },
        barWidth: '60%'
      }],
      grid: { left: '3%', right: '4%', bottom: '15%', top: '10%' }
    }
    barInstance.setOption(barOption)
  }
}

function resizeCharts() {
  if (radarInstance) radarInstance.resize()
  if (lineInstance) lineInstance.resize()
  if (barInstance) barInstance.resize()
}

onMounted(() => {
  initCharts()
  startRadarAnimation()
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  stopRadarAnimation()
  window.removeEventListener('resize', resizeCharts)
  if (radarInstance) radarInstance.dispose()
  if (lineInstance) lineInstance.dispose()
  if (barInstance) barInstance.dispose()
})

watch(timeRange, () => {
  // 模拟数据更新
  if (lineInstance) {
    const hours = timeRange.value === '1h' ? 24 : timeRange.value === '6h' ? 48 : 72
    const newData = Array.from({ length: hours }, (_, i) => Math.floor(Math.random() * 100))
    lineInstance.setOption({
      xAxis: { data: Array.from({ length: hours }, (_, i) => `${i}:00`) },
      series: [{ data: newData }]
    })
  }
})
</script>

<style scoped>
.dashboard-new {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a0a 0%, #0a0f2a 100%);
  color: white;
  padding: 20px;
  font-family: 'Noto Sans SC', sans-serif;
}

/* 雷达扫描样式 */

/* 数据面板样式 */
.data-panel {
  background: rgba(0, 0, 0, 0.7);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 8px;
  margin-bottom: 20px;
  padding: 15px;
}

.data-panel-content {
  display: flex;
  justify-content: space-around;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.data-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 100px;
}

.data-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 5px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.data-value {
  font-size: 18px;
  font-weight: 700;
  color: #00ffff;
  font-family: monospace;
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
}

/* 操作卡片样式 */
.operation-card {
  background: rgba(15, 25, 55, 0.7);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 12px;
  overflow: hidden;
}

.operation-buttons {
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.btn-operation {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: rgba(0, 255, 255, 0.1);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 8px;
  color: #00ffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-operation:hover {
  background: rgba(0, 255, 255, 0.2);
  border-color: #00ffff;
  transform: translateY(-2px);
}

.btn-operation.track {
  background: rgba(255, 170, 0, 0.1);
  border-color: rgba(255, 170, 0, 0.3);
  color: #ffaa00;
}

.btn-operation.attack {
  background: rgba(255, 85, 85, 0.1);
  border-color: rgba(255, 85, 85, 0.3);
  color: #ff5555;
}

.btn-operation.lock {
  background: rgba(0, 255, 255, 0.1);
  border-color: rgba(0, 255, 255, 0.3);
  color: #00ffff;
}

.btn-operation.analyze {
  background: rgba(85, 255, 85, 0.1);
  border-color: rgba(85, 255, 85, 0.3);
  color: #55ff55;
}

.btn-operation i {
  font-size: 16px;
  margin-right: 10px;
  width: 20px;
  text-align: center;
}

.operation-toggle {
  display: flex;
  align-items: center;
}

.toggle-switch {
  width: 40px;
  height: 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  position: relative;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.toggle-knob {
  position: absolute;
  width: 16px;
  height: 16px;
  background: #00ffff;
  border-radius: 50%;
  top: 1px;
  left: 2px;
  transition: transform 0.2s ease;
}

.btn-operation.track .toggle-knob {
  background: #ffaa00;
  transform: translateX(20px);
}

.radar-container {
  position: relative;
  width: 100%;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.2);
}

.radar-circle {
  position: absolute;
  border: 2px solid rgba(0, 255, 255, 0.3);
  border-radius: 50%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.radar-sweep {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 300px;
  height: 2px;
  background: linear-gradient(90deg, rgba(0, 255, 255, 0.8), transparent);
  transform-origin: left center;
  animation: sweep 4s linear infinite;
  pointer-events: none;
}

@keyframes sweep {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.radar-target {
  position: absolute;
  width: 20px;
  height: 20px;
  background-color: red;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  box-shadow: 0 0 10px rgba(255, 0, 0, 0.8);
  z-index: 10;
  transition: all 0.3s ease;
}

.radar-target:hover {
  transform: translate(-50%, -50%) scale(1.2);
}

.target-tooltip {
  position: absolute;
  top: -25px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.radar-target:hover .target-tooltip {
  opacity: 1;
}

.radar-trail {
  position: absolute;
  width: 2px;
  height: 200px;
  background: linear-gradient(to bottom, rgba(0, 255, 0, 0.8), transparent);
  transform-origin: top center;
  pointer-events: none;
  top: 50%;
  left: 50%;
}

.radar-controls {
  display: flex;
  gap: 10px;
}

.radar-info {
  padding: 15px;
  border-top: 1px solid rgba(0, 255, 255, 0.1);
}

.radar-stats {
  display: flex;
  justify-content: space-around;
}

.radar-stat {
  text-align: center;
}

.radar-stat span {
  display: block;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 5px;
}

.radar-stat strong {
  display: block;
  font-size: 18px;
  color: #00ffff;
}

.header {
  margin-bottom: 30px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #00ffff;
  margin-bottom: 20px;
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  background: rgba(15, 25, 55, 0.7);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  border-color: #00ffff;
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.2);
  transform: translateY(-2px);
}

.stat-icon {
  width: 50px;
  height: 50px;
  background: rgba(0, 255, 255, 0.1);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #00ffff;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #00ffff;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 5px;
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

.left-column, .center-column, .right-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.chart-card, .data-card, .radar-card, .status-card {
  background: rgba(15, 25, 55, 0.7);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  padding: 15px 20px;
  border-bottom: 1px solid rgba(0, 255, 255, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #00ffff;
  margin: 0;
}

.card-actions {
  display: flex;
  gap: 10px;
}

.btn-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: rgba(0, 255, 255, 0.1);
  border: 1px solid rgba(0, 255, 255, 0.3);
  color: #00ffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-icon:hover {
  background: rgba(0, 255, 255, 0.2);
  border-color: #00ffff;
}

.btn-text {
  background: transparent;
  border: none;
  color: #00ffff;
  font-size: 14px;
  cursor: pointer;
  padding: 5px 10px;
  border-radius: 4px;
  transition: background 0.2s ease;
}

.btn-text:hover {
  background: rgba(0, 255, 255, 0.1);
}

.chart-container {
  height: 300px;
  padding: 10px;
}

.map-placeholder {
  height: 300px;
  position: relative;
  background: rgba(0, 0, 0, 0.3);
}

.map-grid {
  width: 100%;
  height: 100%;
  position: relative;
  background-image: radial-gradient(circle, rgba(0, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 20px 20px;
}

.map-point {
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

.map-point.point-type-target {
  background: #00ffff;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.8);
}

.map-point.point-type-warning {
  background: #ffaa00;
  box-shadow: 0 0 10px rgba(255, 170, 0, 0.8);
}

.map-point.point-type-tracking {
  background: #ff5555;
  box-shadow: 0 0 10px rgba(255, 85, 85, 0.8);
}

.map-point.point-type-normal {
  background: #55ff55;
  box-shadow: 0 0 10px rgba(85, 255, 85, 0.8);
}

.point-tooltip {
  position: absolute;
  top: -25px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.map-point:hover .point-tooltip {
  opacity: 1;
}

.data-list, .status-list {
  padding: 15px;
}

.data-item, .status-item {
  display: flex;
  align-items: center;
  padding: 10px;
  border-radius: 8px;
  margin-bottom: 8px;
  background: rgba(255, 255, 255, 0.05);
  transition: background 0.2s ease;
}

.data-item:hover, .status-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.data-item-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-size: 16px;
}

.data-item-icon.status-tracking { background: rgba(0, 255, 255, 0.1); color: #00ffff; }
.data-item-icon.status-warning { background: rgba(255, 170, 0, 0.1); color: #ffaa00; }
.data-item-icon.status-normal { background: rgba(85, 255, 85, 0.1); color: #55ff55; }

.data-item-content {
  flex: 1;
}

.data-item-title {
  font-weight: 600;
  margin-bottom: 4px;
}

.data-item-subtitle {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.data-item-value {
  font-weight: 700;
  color: #00ffff;
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 12px;
}

.status-indicator.status-online { background: #55ff55; box-shadow: 0 0 8px rgba(85, 255, 85, 0.5); }
.status-indicator.status-warning { background: #ffaa00; box-shadow: 0 0 8px rgba(255, 170, 0, 0.5); }
.status-indicator.status-error { background: #ff5555; box-shadow: 0 0 8px rgba(255, 85, 85, 0.5); }

.status-name {
  flex: 1;
  font-size: 14px;
}

.status-value {
  font-weight: 700;
  color: #00ffff;
}

.footer-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  background: rgba(15, 25, 55, 0.7);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 12px;
}

.btn-control {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  background: rgba(0, 255, 255, 0.1);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 8px;
  color: #00ffff;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-control:hover {
  background: rgba(0, 255, 255, 0.2);
  border-color: #00ffff;
}

.btn-control.active {
  background: rgba(0, 255, 255, 0.3);
  border-color: #00ffff;
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.3);
}

.control-slider {
  display: flex;
  align-items: center;
  gap: 15px;
  color: rgba(255, 255, 255, 0.8);
}

.slider {
  width: 200px;
  height: 6px;
  border-radius: 3px;
  background: rgba(0, 255, 255, 0.1);
  outline: none;
  -webkit-appearance: none;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #00ffff;
  cursor: pointer;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.8);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .footer-controls {
    flex-direction: column;
    gap: 15px;
  }

  .control-slider {
    width: 100%;
    justify-content: space-between;
  }

  .slider {
    flex: 1;
  }
}
</style>