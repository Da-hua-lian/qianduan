<template>
  <div class="airport-radar-dashboard">
    <!-- 三栏布局容器 -->
    <div class="dashboard-container">
      <!-- 左侧栏 -->
      <div class="left-sidebar">
        <!-- 数据总览 -->
        <div class="overview-card card">
          <div class="card-header">
            <h3><i class="fas fa-chart-bar"></i> 数据总览</h3>
          </div>
          <div class="overview-grid">
            <div class="overview-item">
              <div class="overview-label">今日告警总数</div>
              <div class="overview-value alarm">24</div>
            </div>
            <div class="overview-item">
              <div class="overview-label">未处置告警</div>
              <div class="overview-value warning">8</div>
            </div>
            <div class="overview-item">
              <div class="overview-label">雷达在线状态</div>
              <div class="overview-status">
                <span class="status-dot online"></span>
                <span class="status-text">12/12</span>
              </div>
            </div>
            <div class="overview-item">
              <div class="overview-label">设备正常率</div>
              <div class="overview-value success">98.5%</div>
            </div>
          </div>
        </div>

        <!-- 告警态势 -->
        <div class="alert-trend-card card">
          <div class="card-header">
            <h3><i class="fas fa-chart-line"></i> 24h告警趋势</h3>
          </div>
          <div class="chart-container" ref="alertTrendChart"></div>
        </div>

        <!-- 实时告警滚动 -->
        <div class="realtime-alerts-card card">
          <div class="card-header">
            <h3><i class="fas fa-exclamation-circle"></i> 实时告警</h3>
            <button class="btn-icon"><i class="fas fa-ellipsis-h"></i></button>
          </div>
          <div class="alerts-scroll-container">
            <div class="alerts-scroll">
              <div v-for="(alert, index) in realtimeAlerts" :key="index" class="alert-item" :class="`level-${alert.level}`">
                <div class="alert-time">{{ alert.time }}</div>
                <div class="alert-location">{{ alert.location }}</div>
                <div class="alert-level">{{ alert.levelText }}</div>
                <div class="alert-desc">{{ alert.description }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 航班信息面板 -->
        <div class="flight-info-card card">
          <div class="card-header">
            <h3><i class="fas fa-plane"></i> 航班信息</h3>
          </div>
          <div class="flight-stats">
            <div class="flight-stat">
              <div class="stat-label">本场起降架次</div>
              <div class="stat-value">48</div>
            </div>
            <div class="flight-stat">
              <div class="stat-label">预计/实际</div>
              <div class="stat-value">52/48</div>
            </div>
          </div>
          <div class="important-flights">
            <div class="section-title">重点航班</div>
            <div class="flights-list">
              <div v-for="(flight, index) in importantFlights" :key="index" class="flight-item">
                <div class="flight-number">{{ flight.number }}</div>
                <div class="flight-model">{{ flight.model }}</div>
                <div class="flight-time">{{ flight.time }}</div>
                <div class="flight-status" :class="flight.status">{{ flight.statusText }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间主区域 -->
      <div class="main-area">
        <!-- 机场地图 -->
        <div class="airport-map-card card">
          <div class="card-header">
            <h3><i class="fas fa-map"></i> 机场地图</h3>
            <div class="map-controls">
              <button class="btn-icon"><i class="fas fa-search-plus"></i></button>
              <button class="btn-icon"><i class="fas fa-search-minus"></i></button>
              <button class="btn-icon"><i class="fas fa-sync-alt"></i></button>
            </div>
          </div>
          <div class="map-container" ref="airportMap"></div>
          <div class="map-legend">
            <div class="legend-item"><span class="legend-color runway"></span>跑道</div>
            <div class="legend-item"><span class="legend-color terminal"></span>航站楼</div>
            <div class="legend-item"><span class="legend-color radar"></span>雷达站</div>
            <div class="legend-item"><span class="legend-color alert"></span>告警区域</div>
          </div>
        </div>

        <!-- 雷达扫描盘面 -->
        <div class="radar-scan-card card">
          <div class="card-header">
            <h3><i class="fas fa-satellite-dish"></i> 雷达扫描盘面</h3>
            <div class="radar-controls">
              <button class="btn-icon" @click="toggleRadar"><i :class="radarActive ? 'fas fa-pause' : 'fas fa-play'"></i></button>
              <button class="btn-icon"><i class="fas fa-cog"></i></button>
              <select v-model="radarRange" class="range-select">
                <option value="50">50km</option>
                <option value="100">100km</option>
                <option value="200">200km</option>
              </select>
            </div>
          </div>
          <div class="radar-container">
            <!-- 雷达扫描盘面 -->
            <div class="radar-display" ref="radarDisplay">
              <!-- 距离环 -->
              <div class="range-ring ring-1"></div>
              <div class="range-ring ring-2"></div>
              <div class="range-ring ring-3"></div>
              <div class="range-ring ring-4"></div>

              <!-- 方位线 -->
              <div class="bearing-line" v-for="angle in [0, 45, 90, 135, 180, 225, 270, 315]" :key="angle"
                   :style="{ transform: `rotate(${angle}deg)` }"></div>

              <!-- 扫描线 -->
              <div class="sweep-line" :style="{ transform: `rotate(${sweepAngle}deg)` }"></div>

              <!-- 目标点 -->
              <div v-for="(target, index) in radarTargets" :key="index"
                   class="radar-target"
                   :class="`type-${target.type}`"
                   :style="{
                     top: `${target.y}%`,
                     left: `${target.x}%`
                   }">
                <div class="target-tooltip">
                  {{ target.id }}<br>
                  距离: {{ target.distance }}km<br>
                  高度: {{ target.altitude }}m
                </div>
              </div>
            </div>

            <div class="radar-info">
              <div class="info-item">
                <span>扫描半径</span>
                <strong>{{ radarRange }}km</strong>
              </div>
              <div class="info-item">
                <span>目标数量</span>
                <strong>{{ radarTargets.length }}</strong>
              </div>
              <div class="info-item">
                <span>扫描周期</span>
                <strong>5s</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧栏 -->
      <div class="right-sidebar">
        <!-- 探测物数量统计 -->
        <div class="detection-stats-card card">
          <div class="card-header">
            <h3><i class="fas fa-bullseye"></i> 探测物统计</h3>
          </div>
          <div class="detection-stats">
            <div v-for="(stat, index) in detectionStats" :key="index" class="detection-stat">
              <div class="stat-icon" :class="`type-${stat.type}`">
                <i :class="stat.icon"></i>
              </div>
              <div class="stat-info">
                <div class="stat-label">{{ stat.label }}</div>
                <div class="stat-value">{{ stat.value }}</div>
              </div>
              <div class="stat-trend" :class="stat.trend">
                <i :class="stat.trendIcon"></i>
                <span>{{ stat.trendValue }}%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 实时探测 -->
        <div class="realtime-detection-card card">
          <div class="card-header">
            <h3><i class="fas fa-crosshairs"></i> 实时探测</h3>
            <button class="btn-icon" @click="refreshTarget"><i class="fas fa-redo"></i></button>
          </div>
          <div class="target-details">
            <div class="target-header">
              <div class="target-id">目标 #{{ selectedTarget.id }}</div>
              <div class="threat-level" :class="`level-${selectedTarget.threatLevel}`">
                {{ selectedTarget.threatText }}
              </div>
            </div>
            <div class="target-params">
              <div class="param-item">
                <div class="param-label">高度</div>
                <div class="param-value">{{ selectedTarget.altitude }}m</div>
              </div>
              <div class="param-item">
                <div class="param-label">速度</div>
                <div class="param-value">{{ selectedTarget.speed }}km/h</div>
              </div>
              <div class="param-item">
                <div class="param-label">航向</div>
                <div class="param-value">{{ selectedTarget.heading }}°</div>
              </div>
              <div class="param-item">
                <div class="param-label">距离</div>
                <div class="param-value">{{ selectedTarget.distance }}km</div>
              </div>
              <div class="param-item">
                <div class="param-label">经度</div>
                <div class="param-value">{{ selectedTarget.longitude.toFixed(4) }}°</div>
              </div>
              <div class="param-item">
                <div class="param-label">纬度</div>
                <div class="param-value">{{ selectedTarget.latitude.toFixed(4) }}°</div>
              </div>
            </div>
            <div class="target-actions">
              <button class="btn-action track"><i class="fas fa-crosshairs"></i> 追踪</button>
              <button class="btn-action analyze"><i class="fas fa-chart-line"></i> 分析</button>
              <button class="btn-action alert"><i class="fas fa-bell"></i> 告警</button>
            </div>
          </div>
        </div>

        <!-- 重要事件 -->
        <div class="critical-events-card card">
          <div class="card-header">
            <h3><i class="fas fa-calendar-exclamation"></i> 重要事件</h3>
            <button class="btn-icon"><i class="fas fa-filter"></i></button>
          </div>
          <div class="events-list">
            <div v-for="(event, index) in criticalEvents" :key="index" class="event-item" :class="`status-${event.status}`">
              <div class="event-priority" v-if="event.priority === 'high'">
                <i class="fas fa-exclamation-triangle"></i> 高危
              </div>
              <div class="event-content">
                <div class="event-title">{{ event.title }}</div>
                <div class="event-desc">{{ event.description }}</div>
                <div class="event-meta">
                  <span class="event-time">{{ event.time }}</span>
                  <span class="event-location">{{ event.location }}</span>
                </div>
              </div>
              <div class="event-status">
                <span class="status-badge">{{ event.statusText }}</span>
                <div class="event-actions">
                  <button class="btn-action small" @click="viewEventDetails(event)">详情</button>
                  <button class="btn-action small" @click="locateOnMap(event)">定位</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

// 实时告警数据
const realtimeAlerts = ref([
  { time: '14:23', location: '03跑道', level: 'high', levelText: '高危', description: '无人机越界入侵' },
  { time: '14:15', location: '北雷达站', level: 'medium', levelText: '中危', description: '信号干扰检测' },
  { time: '14:08', location: '航站楼A区', level: 'low', levelText: '低危', description: '异常滞留目标' },
  { time: '13:55', location: '02跑道', level: 'medium', levelText: '中危', description: '鸟类聚集告警' },
  { time: '13:42', location: '东警戒区', level: 'high', levelText: '高危', description: '不明飞行物接近' },
  { time: '13:30', location: '南雷达站', level: 'low', levelText: '低危', description: '设备通信延迟' }
])

// 重点航班数据
const importantFlights = ref([
  { number: 'CA1234', model: 'A330', time: '14:30-15:45', status: 'on-time', statusText: '准点' },
  { number: 'MU5678', model: 'B737', time: '14:45-16:00', status: 'delayed', statusText: '延误' },
  { number: 'CZ9012', model: 'A320', time: '15:00-16:30', status: 'on-time', statusText: '准点' },
  { number: 'HU3456', model: 'B787', time: '15:30-17:00', status: 'on-time', statusText: '准点' },
  { number: 'MF7890', model: 'A321', time: '16:00-17:45', status: 'early', statusText: '提前' }
])

// 雷达目标数据
const radarTargets = ref([
  { id: 'T001', type: 'aircraft', x: 30, y: 40, distance: 45, altitude: 3200 },
  { id: 'T002', type: 'uav', x: 60, y: 50, distance: 28, altitude: 800 },
  { id: 'T003', type: 'bird', x: 45, y: 65, distance: 12, altitude: 300 },
  { id: 'T004', type: 'aircraft', x: 70, y: 30, distance: 62, altitude: 4500 },
  { id: 'T005', type: 'unknown', x: 25, y: 75, distance: 18, altitude: 150 },
  { id: 'T006', type: 'uav', x: 55, y: 20, distance: 35, altitude: 1200 }
])

// 探测物统计
const detectionStats = ref([
  { type: 'aircraft', icon: 'fas fa-plane', label: '飞行器', value: 24, trend: 'up', trendIcon: 'fas fa-arrow-up', trendValue: '5.2' },
  { type: 'uav', icon: 'fas fa-drone', label: '无人机', value: 8, trend: 'up', trendIcon: 'fas fa-arrow-up', trendValue: '12.8' },
  { type: 'bird', icon: 'fas fa-dove', label: '鸟类', value: 42, trend: 'down', trendIcon: 'fas fa-arrow-down', trendValue: '3.4' },
  { type: 'unknown', icon: 'fas fa-question-circle', label: '未知目标', value: 3, trend: 'stable', trendIcon: 'fas fa-minus', trendValue: '0' }
])

// 选中目标
const selectedTarget = ref({
  id: 'T002',
  altitude: 800,
  speed: 85,
  heading: 135,
  distance: 28,
  longitude: 116.1234,
  latitude: 39.9876,
  threatLevel: 'high',
  threatText: '高危'
})

// 重要事件
const criticalEvents = ref([
  {
    id: 1,
    title: '无人机越界入侵',
    description: '无人机非法闯入03跑道空域，持续跟踪中',
    time: '14:23',
    location: '03跑道',
    status: 'unhandled',
    statusText: '未处置',
    priority: 'high'
  },
  {
    id: 2,
    title: '非法闯入告警',
    description: '未授权车辆进入限制区域',
    time: '13:45',
    location: '东门岗哨',
    status: 'handling',
    statusText: '处置中',
    priority: 'medium'
  },
  {
    id: 3,
    title: '异常滞留目标',
    description: '目标在航站楼A区异常滞留超过30分钟',
    time: '12:30',
    location: '航站楼A区',
    status: 'handled',
    statusText: '已闭环',
    priority: 'medium'
  },
  {
    id: 4,
    title: '雷达信号干扰',
    description: '检测到北雷达站周边存在信号干扰源',
    time: '11:15',
    location: '北雷达站',
    status: 'handling',
    statusText: '处置中',
    priority: 'high'
  }
])

// 雷达控制
const radarActive = ref(true)
const radarRange = ref('100')
const sweepAngle = ref(0)

// 图表引用
const alertTrendChart = ref(null)
const airportMap = ref(null)

// 雷达扫描动画
let radarInterval = null

function toggleRadar() {
  radarActive.value = !radarActive.value
  if (radarActive.value) {
    startRadarAnimation()
  } else {
    stopRadarAnimation()
  }
}

function startRadarAnimation() {
  if (radarInterval) clearInterval(radarInterval)
  radarInterval = setInterval(() => {
    sweepAngle.value = (sweepAngle.value + 2) % 360
    // 随机更新目标位置
    if (Math.random() > 0.8) {
      const index = Math.floor(Math.random() * radarTargets.value.length)
      const target = radarTargets.value[index]
      target.x = Math.max(10, Math.min(90, target.x + (Math.random() - 0.5) * 10))
      target.y = Math.max(10, Math.min(90, target.y + (Math.random() - 0.5) * 10))
    }
  }, 50)
}

function stopRadarAnimation() {
  if (radarInterval) {
    clearInterval(radarInterval)
    radarInterval = null
  }
}

function refreshTarget() {
  // 模拟刷新目标数据
  selectedTarget.value.speed = Math.floor(Math.random() * 100) + 50
  selectedTarget.value.altitude = Math.floor(Math.random() * 5000) + 500
  selectedTarget.value.distance = Math.floor(Math.random() * 50) + 10
  selectedTarget.value.heading = Math.floor(Math.random() * 360)
}

function viewEventDetails(event) {
  console.log('查看事件详情:', event)
  // 实际应用中这里会打开详情弹窗
}

function locateOnMap(event) {
  console.log('在地图定位:', event)
  // 实际应用中这里会在地图上定位事件位置
}

// 初始化图表
function initCharts() {
  if (typeof window.echarts === 'undefined') {
    console.warn('ECharts未加载，图表功能不可用')
    return
  }

  // 告警趋势折线图
  if (alertTrendChart.value) {
    const chart = window.echarts.init(alertTrendChart.value)
    const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)
    const option = {
      xAxis: {
        type: 'category',
        data: hours,
        axisLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.3)' } },
        axisLabel: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 10 }
      },
      yAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.3)' } },
        axisLabel: { color: 'rgba(255, 255, 255, 0.7)' },
        splitLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.1)' } }
      },
      series: [{
        data: [12, 8, 15, 10, 18, 22, 20, 16, 14, 10, 8, 6, 5, 8, 12, 18, 24, 28, 25, 20, 18, 15, 12, 10],
        type: 'line',
        smooth: true,
        lineStyle: { color: '#ff5555', width: 3 },
        itemStyle: { color: '#ff5555' },
        areaStyle: { color: 'rgba(255, 85, 85, 0.1)' }
      }],
      grid: { left: '3%', right: '3%', bottom: '10%', top: '10%' },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderColor: '#ff5555',
        textStyle: { color: '#fff' }
      }
    }
    chart.setOption(option)
  }

  // 机场地图（简化版）
  if (airportMap.value) {
    const map = window.echarts.init(airportMap.value)
    const option = {
      backgroundColor: 'transparent',
      series: [{
        type: 'graph',
        layout: 'none',
        symbolSize: 50,
        roam: false,
        label: { show: true },
        edgeSymbol: ['circle', 'arrow'],
        edgeSymbolSize: [4, 10],
        edgeLabel: { fontSize: 12 },
        data: [
          { name: '航站楼', x: 50, y: 50, symbolSize: 60, itemStyle: { color: '#00aaff' } },
          { name: '01跑道', x: 20, y: 70, symbolSize: 40, itemStyle: { color: '#555555' } },
          { name: '02跑道', x: 80, y: 70, symbolSize: 40, itemStyle: { color: '#555555' } },
          { name: '北雷达站', x: 50, y: 20, symbolSize: 30, itemStyle: { color: '#ffaa00' } },
          { name: '南雷达站', x: 50, y: 80, symbolSize: 30, itemStyle: { color: '#ffaa00' } },
          { name: '东警戒区', x: 85, y: 50, symbolSize: 25, itemStyle: { color: '#ff5555' } },
          { name: '西警戒区', x: 15, y: 50, symbolSize: 25, itemStyle: { color: '#ff5555' } }
        ],
        links: [
          { source: '航站楼', target: '01跑道' },
          { source: '航站楼', target: '02跑道' },
          { source: '北雷达站', target: '航站楼' },
          { source: '南雷达站', target: '航站楼' }
        ],
        lineStyle: { color: 'rgba(0, 255, 255, 0.5)', width: 2 }
      }]
    }
    map.setOption(option)
  }
}

function resizeCharts() {
  // 图表resize逻辑
}

onMounted(() => {
  initCharts()
  startRadarAnimation()
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  stopRadarAnimation()
  window.removeEventListener('resize', resizeCharts)
})
</script>

<style scoped>
.airport-radar-dashboard {
  height: 100%;
  background: #0a0a0a;
  color: #ffffff;
  font-family: 'Noto Sans SC', sans-serif;
}

.dashboard-container {
  display: flex;
  height: 100%;
  gap: 16px;
  padding: 16px;
  overflow: hidden;
}

.left-sidebar,
.right-sidebar {
  width: 22%;
  min-width: 300px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card {
  background: rgba(15, 25, 55, 0.7);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.card-header {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0, 255, 255, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(0, 0, 0, 0.2);
}

.card-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #00ffff;
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-header i {
  font-size: 14px;
}

.btn-icon {
  width: 28px;
  height: 28px;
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

/* 数据总览 */
.overview-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 16px;
  max-height: 200px; 
   min-height: 0;
  overflow-y: auto;  /* 👈 这一句，不仅定义了自己的滚动，也“冲破”了父级的 hidden 限制 */
  overscroll-behavior: contain; 
}

.overview-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.overview-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 8px;
  text-align: center;
}

.overview-value {
  font-size: 24px;
  font-weight: 700;
  font-family: monospace;
}

.overview-value.alarm { color: #ff5555; }
.overview-value.warning { color: #ffaa00; }
.overview-value.success { color: #55ff55; }

.overview-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.online { background: #55ff55; box-shadow: 0 0 8px #55ff55; }

.status-text {
  font-size: 18px;
  font-weight: 600;
  color: #00ffff;
}

/* 告警趋势图 */
.chart-container {
  height: 180px;
  padding: 10px;
}

/* 实时告警滚动 */
.alerts-scroll-container {
  height: 200px;
  overflow: hidden;
  position: relative;
}

.alerts-scroll {
  animation: scrollAlerts 20s linear infinite;
}

@keyframes scrollAlerts {
  0% { transform: translateY(0); }
  100% { transform: translateY(-50%); }
}

.alert-item {
  padding: 10px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: grid;
  grid-template-columns: 50px 1fr 60px auto;
  gap: 10px;
  align-items: center;
  font-size: 12px;
}

.alert-item.level-high { background: rgba(255, 85, 85, 0.1); border-left: 3px solid #ff5555; }
.alert-item.level-medium { background: rgba(255, 170, 0, 0.1); border-left: 3px solid #ffaa00; }
.alert-item.level-low { background: rgba(0, 255, 255, 0.1); border-left: 3px solid #00ffff; }

.alert-time { font-family: monospace; color: #00ffff; }
.alert-location { color: rgba(255, 255, 255, 0.9); }
.alert-level { font-weight: 600; }
.alert-desc { color: rgba(255, 255, 255, 0.7); }

/* 航班信息 */
.flight-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 16px 16px 0;
}

.flight-stat {
  text-align: center;
  padding: 12px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 6px;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #00ffff;
}

.section-title {
  padding: 12px 16px 8px;
  font-size: 14px;
  font-weight: 600;
  color: #ffaa00;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.flights-list {
  padding: 8px 0;
}

.flight-item {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr auto;
  gap: 10px;
  padding: 10px 16px;
  align-items: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 12px;
}

.flight-item:hover {
  background: rgba(0, 255, 255, 0.05);
}

.flight-number {
  font-weight: 600;
  color: #00ffff;
}

.flight-model {
  color: rgba(255, 255, 255, 0.8);
}

.flight-time {
  font-family: monospace;
  color: rgba(255, 255, 255, 0.7);
}

.flight-status {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 600;
}

.flight-status.on-time { background: rgba(85, 255, 85, 0.2); color: #55ff55; }
.flight-status.delayed { background: rgba(255, 170, 0, 0.2); color: #ffaa00; }
.flight-status.early { background: rgba(0, 255, 255, 0.2); color: #00ffff; }

/* 机场地图 */
.map-container {
  height: 300px;
  padding: 10px;
}

.map-legend {
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 12px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-color.runway { background: #555555; }
.legend-color.terminal { background: #00aaff; }
.legend-color.radar { background: #ffaa00; }
.legend-color.alert { background: #ff5555; }

/* 雷达扫描盘面 */
.radar-container {
  padding: 16px;
}

.radar-display {
  position: relative;
  width: 100%;
  height: 400px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 50%;
  overflow: hidden;
  margin: 0 auto;
}

.range-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

.ring-1 { width: 80%; height: 80%; }
.ring-2 { width: 60%; height: 60%; }
.ring-3 { width: 40%; height: 40%; }
.ring-4 { width: 20%; height: 20%; }

.bearing-line {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 2px;
  height: 50%;
  background: linear-gradient(to top, rgba(0, 255, 255, 0.2), transparent);
  transform-origin: bottom center;
}

.sweep-line {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 2px;
  height: 50%;
  background: linear-gradient(to top, rgba(255, 85, 85, 0.8), transparent);
  transform-origin: bottom center;
  z-index: 5;
}

.radar-target {
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
  cursor: pointer;
  transition: all 0.3s ease;
}

.radar-target:hover {
  transform: translate(-50%, -50%) scale(1.5);
}

.radar-target.type-aircraft { background: #00ffff; box-shadow: 0 0 10px #00ffff; }
.radar-target.type-uav { background: #ffaa00; box-shadow: 0 0 10px #ffaa00; }
.radar-target.type-bird { background: #55ff55; box-shadow: 0 0 10px #55ff55; }
.radar-target.type-unknown { background: #ff5555; box-shadow: 0 0 10px #ff5555; }

.target-tooltip {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.9);
  color: white;
  padding: 8px;
  border-radius: 6px;
  font-size: 11px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease;
  border: 1px solid rgba(0, 255, 255, 0.3);
  z-index: 100;
}

.radar-target:hover .target-tooltip {
  opacity: 1;
}

.radar-info {
  display: flex;
  justify-content: space-around;
  padding: 16px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  margin-top: 16px;
}

.info-item {
  text-align: center;
}

.info-item span {
  display: block;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 4px;
}

.info-item strong {
  display: block;
  font-size: 18px;
  color: #00ffff;
}

.range-select {
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 255, 255, 0.3);
  color: #00ffff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
}

/* 探测物统计 */
.detection-stats {
  padding: 16px;
}

.detection-stat {
  display: flex;
  align-items: center;
  padding: 12px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  margin-bottom: 10px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  margin-right: 12px;
}

.stat-icon.type-aircraft { background: rgba(0, 255, 255, 0.2); color: #00ffff; }
.stat-icon.type-uav { background: rgba(255, 170, 0, 0.2); color: #ffaa00; }
.stat-icon.type-bird { background: rgba(85, 255, 85, 0.2); color: #55ff55; }
.stat-icon.type-unknown { background: rgba(255, 85, 85, 0.2); color: #ff5555; }

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 4px;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #ffffff;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
}

.stat-trend.up { background: rgba(255, 85, 85, 0.2); color: #ff5555; }
.stat-trend.down { background: rgba(85, 255, 85, 0.2); color: #55ff55; }
.stat-trend.stable { background: rgba(0, 255, 255, 0.2); color: #00ffff; }

/* 实时探测 */
.target-details {
  padding: 16px;
}

.target-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.target-id {
  font-size: 18px;
  font-weight: 700;
  color: #00ffff;
}

.threat-level {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.threat-level.level-high { background: rgba(255, 85, 85, 0.2); color: #ff5555; border: 1px solid #ff5555; }
.threat-level.level-medium { background: rgba(255, 170, 0, 0.2); color: #ffaa00; border: 1px solid #ffaa00; }
.threat-level.level-low { background: rgba(0, 255, 255, 0.2); color: #00ffff; border: 1px solid #00ffff; }
.threat-level.level-normal { background: rgba(85, 255, 85, 0.2); color: #55ff55; border: 1px solid #55ff55; }

.target-params {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.param-item {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.param-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 6px;
}

.param-value {
  font-size: 18px;
  font-weight: 700;
  color: #00ffff;
  font-family: monospace;
}

.target-actions {
  display: flex;
  gap: 12px;
}

.btn-action {
  flex: 1;
  padding: 10px;
  border-radius: 6px;
  border: 1px solid;
  background: rgba(0, 0, 0, 0.2);
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-action:hover {
  transform: translateY(-2px);
}

.btn-action.track { border-color: #00ffff; color: #00ffff; }
.btn-action.analyze { border-color: #ffaa00; color: #ffaa00; }
.btn-action.alert { border-color: #ff5555; color: #ff5555; }

.btn-action.small {
  padding: 4px 8px;
  font-size: 12px;
}

/* 重要事件 */
.events-list {
  padding: 8px 0;
}

.event-item {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 12px;
  align-items: start;
}

.event-item:hover {
  background: rgba(0, 255, 255, 0.05);
}

.event-item.status-unhandled {
  border-left: 3px solid #ff5555;
  background: rgba(255, 85, 85, 0.05);
}

.event-item.status-handling {
  border-left: 3px solid #ffaa00;
  background: rgba(255, 170, 0, 0.05);
}

.event-item.status-handled {
  border-left: 3px solid #55ff55;
  background: rgba(85, 255, 85, 0.05);
}

.event-priority {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(255, 85, 85, 0.2);
  color: #ff5555;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.event-content {
  flex: 1;
}

.event-title {
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 4px;
  font-size: 14px;
}

.event-desc {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 6px;
  line-height: 1.4;
}

.event-meta {
  display: flex;
  gap: 12px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

.event-status {
  text-align: right;
}

.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  margin-bottom: 8px;
}

.event-item.status-unhandled .status-badge { background: rgba(255, 85, 85, 0.2); color: #ff5555; }
.event-item.status-handling .status-badge { background: rgba(255, 170, 0, 0.2); color: #ffaa00; }
.event-item.status-handled .status-badge { background: rgba(85, 255, 85, 0.2); color: #55ff55; }

.event-actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}

/* 响应式设计 */
@media (max-width: 1400px) {
  .dashboard-container {
    flex-direction: column;
    height: auto;
  }

  .left-sidebar,
  .right-sidebar,
  .main-area {
    width: 100%;
  }

  .left-sidebar,
  .right-sidebar {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
}

@media (max-width: 768px) {
  .left-sidebar,
  .right-sidebar {
    grid-template-columns: 1fr;
  }

  .overview-grid {
    grid-template-columns: 1fr;
  }

  .target-params {
    grid-template-columns: 1fr;
  }

  .target-actions {
    flex-direction: column;
  }

  .event-item {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .event-status {
    text-align: left;
  }
}
</style>