<template>
  <div class="dashboard-image">
    <!-- 顶部导航栏 -->
    <header class="header">
      <div class="header-left">
        <div class="logo">
          <i class="fas fa-chart-network"></i>
          <span>数据可视化平台</span>
        </div>
        <nav class="nav-menu">
          <a href="#" class="nav-item active">概览</a>
          <a href="#" class="nav-item">分析</a>
          <a href="#" class="nav-item">监控</a>
          <a href="#" class="nav-item">报表</a>
          <a href="#" class="nav-item">设置</a>
        </nav>
      </div>
      <div class="header-right">
        <div class="user-info">
          <i class="fas fa-user-circle"></i>
          <span>管理员</span>
        </div>
        <div class="time-display">{{ currentTime }}</div>
      </div>
    </header>

    <!-- 主要内容区域 - 三栏布局 -->
    <main class="main-content">
      <!-- 左侧栏 -->
      <aside class="sidebar">
        <div class="sidebar-section">
          <h3 class="sidebar-title">
            <i class="fas fa-tachometer-alt"></i>
            实时指标
          </h3>
          <div class="metric-list">
            <div class="metric-item">
              <div class="metric-icon success">
                <i class="fas fa-server"></i>
              </div>
              <div class="metric-info">
                <div class="metric-label">服务器状态</div>
                <div class="metric-value">在线</div>
              </div>
              <div class="metric-change">+2.5%</div>
            </div>
            <div class="metric-item">
              <div class="metric-icon warning">
                <i class="fas fa-database"></i>
              </div>
              <div class="metric-info">
                <div class="metric-label">数据吞吐</div>
                <div class="metric-value">1.2 TB/s</div>
              </div>
              <div class="metric-change">+5.3%</div>
            </div>
            <div class="metric-item">
              <div class="metric-icon info">
                <i class="fas fa-users"></i>
              </div>
              <div class="metric-info">
                <div class="metric-label">活跃用户</div>
                <div class="metric-value">3,847</div>
              </div>
              <div class="metric-change">+12.8%</div>
            </div>
            <div class="metric-item">
              <div class="metric-icon danger">
                <i class="fas fa-exclamation-triangle"></i>
              </div>
              <div class="metric-info">
                <div class="metric-label">错误率</div>
                <div class="metric-value">0.12%</div>
              </div>
              <div class="metric-change">-0.03%</div>
            </div>
          </div>
        </div>

        <div class="sidebar-section">
          <h3 class="sidebar-title">
            <i class="fas fa-chart-line"></i>
            趋势预测
          </h3>
          <div class="trend-chart" ref="trendChart"></div>
        </div>

        <div class="sidebar-section">
          <h3 class="sidebar-title">
            <i class="fas fa-list-ol"></i>
            任务队列
          </h3>
          <div class="task-list">
            <div class="task-item" v-for="(task, index) in tasks" :key="index">
              <div class="task-status" :class="`status-${task.status}`"></div>
              <div class="task-content">
                <div class="task-name">{{ task.name }}</div>
                <div class="task-progress">
                  <div class="progress-bar">
                    <div class="progress-fill" :style="{ width: task.progress + '%' }"></div>
                  </div>
                  <span class="progress-text">{{ task.progress }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- 中间主栏 -->
      <section class="main-panel">
        <div class="panel-header">
          <h2>数据概览</h2>
          <div class="panel-actions">
            <div class="time-range">
              <select v-model="timeRange">
                <option value="24h">24小时</option>
                <option value="7d">7天</option>
                <option value="30d">30天</option>
              </select>
            </div>
            <button class="btn-refresh">
              <i class="fas fa-sync-alt"></i>
              刷新
            </button>
          </div>
        </div>

        <div class="chart-grid">
          <div class="chart-card large">
            <div class="chart-header">
              <h3>流量趋势分析</h3>
              <div class="chart-stats">
                <span class="stat-item">
                  <span class="stat-label">峰值:</span>
                  <span class="stat-value">2.4M</span>
                </span>
                <span class="stat-item">
                  <span class="stat-label">均值:</span>
                  <span class="stat-value">1.8M</span>
                </span>
              </div>
            </div>
            <div class="chart-container" ref="mainChart"></div>
          </div>

          <div class="chart-row">
            <div class="chart-card">
              <div class="chart-header">
                <h3>用户分布</h3>
              </div>
              <div class="chart-container" ref="userChart"></div>
            </div>
            <div class="chart-card">
              <div class="chart-header">
                <h3>响应时间</h3>
              </div>
              <div class="chart-container" ref="responseChart"></div>
            </div>
            <div class="chart-card">
              <div class="chart-header">
                <h3>资源使用</h3>
              </div>
              <div class="chart-container" ref="resourceChart"></div>
            </div>
          </div>
        </div>

        <div class="data-table">
          <div class="table-header">
            <h3>实时数据流</h3>
            <button class="btn-export">
              <i class="fas fa-download"></i>
              导出
            </button>
          </div>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>时间</th>
                  <th>设备ID</th>
                  <th>操作类型</th>
                  <th>数据量</th>
                  <th>状态</th>
                  <th>响应时间</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in dataRows" :key="index">
                  <td>{{ row.time }}</td>
                  <td>{{ row.deviceId }}</td>
                  <td>{{ row.operation }}</td>
                  <td>{{ row.dataSize }}</td>
                  <td>
                    <span class="status-badge" :class="`status-${row.status}`">
                      {{ row.statusText }}
                    </span>
                  </td>
                  <td>{{ row.responseTime }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- 右侧栏 -->
      <aside class="right-sidebar">
        <div class="right-section">
          <h3 class="right-title">
            <i class="fas fa-bell"></i>
            通知中心
          </h3>
          <div class="notification-list">
            <div class="notification-item" v-for="(notice, index) in notifications" :key="index"
                 :class="`priority-${notice.priority}`">
              <div class="notification-icon">
                <i :class="notice.icon"></i>
              </div>
              <div class="notification-content">
                <div class="notification-title">{{ notice.title }}</div>
                <div class="notification-time">{{ notice.time }}</div>
              </div>
              <div class="notification-action">
                <i class="fas fa-chevron-right"></i>
              </div>
            </div>
          </div>
        </div>

        <div class="right-section">
          <h3 class="right-title">
            <i class="fas fa-cogs"></i>
            系统控制
          </h3>
          <div class="control-panel">
            <div class="control-item">
              <label>数据采样率</label>
              <input type="range" min="1" max="100" v-model="samplingRate" class="control-slider">
              <span class="control-value">{{ samplingRate }}%</span>
            </div>
            <div class="control-item">
              <label>自动备份</label>
              <label class="switch">
                <input type="checkbox" v-model="autoBackup">
                <span class="slider round"></span>
              </label>
            </div>
            <div class="control-item">
              <label>实时告警</label>
              <label class="switch">
                <input type="checkbox" v-model="realTimeAlert">
                <span class="slider round"></span>
              </label>
            </div>
            <div class="control-buttons">
              <button class="btn-control primary">
                <i class="fas fa-save"></i>
                保存配置
              </button>
              <button class="btn-control secondary">
                <i class="fas fa-undo"></i>
                恢复默认
              </button>
            </div>
          </div>
        </div>

        <div class="right-section">
          <h3 class="right-title">
            <i class="fas fa-info-circle"></i>
            系统信息
          </h3>
          <div class="system-info">
            <div class="info-item">
              <span class="info-label">运行时间</span>
              <span class="info-value">24天 6小时</span>
            </div>
            <div class="info-item">
              <span class="info-label">CPU使用率</span>
              <span class="info-value">{{ cpuUsage }}%</span>
            </div>
            <div class="info-item">
              <span class="info-label">内存使用</span>
              <span class="info-value">{{ memoryUsage }}%</span>
            </div>
            <div class="info-item">
              <span class="info-label">磁盘空间</span>
              <span class="info-value">{{ diskSpace }}%</span>
            </div>
            <div class="info-item">
              <span class="info-label">网络延迟</span>
              <span class="info-value">{{ networkLatency }}ms</span>
            </div>
          </div>
        </div>
      </aside>
    </main>

    <!-- 底部状态栏 -->
    <footer class="footer">
      <div class="footer-left">
        <div class="status-indicator online"></div>
        <span>系统运行正常</span>
      </div>
      <div class="footer-center">
        <span>最后更新: {{ lastUpdate }}</span>
      </div>
      <div class="footer-right">
        <span>数据版本: v2.4.1</span>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

// 数据状态
const currentTime = ref('')
const timeRange = ref('24h')
const samplingRate = ref(75)
const autoBackup = ref(true)
const realTimeAlert = ref(true)
const cpuUsage = ref(42)
const memoryUsage = ref(68)
const diskSpace = ref(35)
const networkLatency = ref(28)

// 图表引用
const trendChart = ref(null)
const mainChart = ref(null)
const userChart = ref(null)
const responseChart = ref(null)
const resourceChart = ref(null)

// 任务列表
const tasks = ref([
  { name: '数据清洗', status: 'running', progress: 75 },
  { name: '模型训练', status: 'pending', progress: 30 },
  { name: '报表生成', status: 'success', progress: 100 },
  { name: '备份任务', status: 'error', progress: 45 }
])

// 通知列表
const notifications = ref([
  { title: '系统备份完成', time: '10分钟前', priority: 'low', icon: 'fas fa-check-circle' },
  { title: 'CPU使用率过高', time: '25分钟前', priority: 'high', icon: 'fas fa-exclamation-circle' },
  { title: '新用户注册', time: '1小时前', priority: 'medium', icon: 'fas fa-user-plus' },
  { title: '数据库优化建议', time: '2小时前', priority: 'medium', icon: 'fas fa-lightbulb' },
  { title: '安全扫描完成', time: '3小时前', priority: 'low', icon: 'fas fa-shield-alt' }
])

// 数据表格行
const dataRows = ref([
  { time: '14:23:01', deviceId: 'DEV-001', operation: '数据读取', dataSize: '2.4MB', status: 'success', statusText: '成功', responseTime: '42ms' },
  { time: '14:22:45', deviceId: 'DEV-003', operation: '数据写入', dataSize: '1.8MB', status: 'warning', statusText: '警告', responseTime: '89ms' },
  { time: '14:22:12', deviceId: 'DEV-007', operation: '查询请求', dataSize: '0.9MB', status: 'success', statusText: '成功', responseTime: '31ms' },
  { time: '14:21:58', deviceId: 'DEV-002', operation: '文件上传', dataSize: '5.2MB', status: 'error', statusText: '错误', responseTime: '152ms' },
  { time: '14:21:33', deviceId: 'DEV-005', operation: 'API调用', dataSize: '0.3MB', status: 'success', statusText: '成功', responseTime: '24ms' }
])

// 时间更新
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

// 初始化图表
let trendInstance = null
let mainInstance = null
let userInstance = null
let responseInstance = null
let resourceInstance = null

function initCharts() {
  if (typeof window.echarts === 'undefined') {
    console.warn('ECharts未加载，请确保在index.html中引入')
    return
  }

  // 趋势图表（左侧）
  if (trendChart.value) {
    trendInstance = window.echarts.init(trendChart.value)
    const trendOption = {
      grid: { top: '10%', bottom: '20%', left: '10%', right: '10%' },
      xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月'], show: false },
      yAxis: { type: 'value', show: false },
      series: [{
        data: [120, 200, 150, 80, 70, 110],
        type: 'line',
        smooth: true,
        lineStyle: { color: '#00d4ff', width: 2 },
        areaStyle: { color: 'rgba(0, 212, 255, 0.1)' },
        showSymbol: false
      }]
    }
    trendInstance.setOption(trendOption)
  }

  // 主图表（中间）
  if (mainChart.value) {
    mainInstance = window.echarts.init(mainChart.value)
    const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)
    const mainOption = {
      grid: { top: '15%', bottom: '15%', left: '10%', right: '5%' },
      xAxis: {
        type: 'category',
        data: hours,
        axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } },
        axisLabel: { color: 'rgba(255, 255, 255, 0.7)' }
      },
      yAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } },
        axisLabel: { color: 'rgba(255, 255, 255, 0.7)' },
        splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } }
      },
      series: [{
        data: [1200, 1400, 1800, 2100, 2400, 2200, 1900, 1600, 1400, 1200, 1100, 1000, 950, 900, 850, 800, 750, 700, 850, 1100, 1400, 1800, 2100, 2000],
        type: 'line',
        smooth: true,
        lineStyle: { color: '#00d4ff', width: 3 },
        itemStyle: { color: '#00d4ff' },
        areaStyle: { color: 'rgba(0, 212, 255, 0.2)' }
      }]
    }
    mainInstance.setOption(mainOption)
  }

  // 用户分布图（饼图）
  if (userChart.value) {
    userInstance = window.echarts.init(userChart.value)
    const userOption = {
      grid: { top: '10%', bottom: '10%', left: '10%', right: '10%' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        data: [
          { value: 35, name: '移动端', itemStyle: { color: '#00d4ff' } },
          { value: 28, name: '桌面端', itemStyle: { color: '#9d4edd' } },
          { value: 22, name: '平板端', itemStyle: { color: '#ff6b6b' } },
          { value: 15, name: '其他', itemStyle: { color: '#4dffb8' } }
        ],
        label: { color: 'rgba(255, 255, 255, 0.8)' }
      }]
    }
    userInstance.setOption(userOption)
  }

  // 响应时间图（柱状图）
  if (responseChart.value) {
    responseInstance = window.echarts.init(responseChart.value)
    const responseOption = {
      grid: { top: '10%', bottom: '20%', left: '15%', right: '5%' },
      xAxis: {
        type: 'category',
        data: ['API-1', 'API-2', 'API-3', 'API-4', 'API-5'],
        axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } },
        axisLabel: { color: 'rgba(255, 255, 255, 0.7)' }
      },
      yAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } },
        axisLabel: { color: 'rgba(255, 255, 255, 0.7)' },
        splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } }
      },
      series: [{
        data: [42, 38, 65, 52, 29],
        type: 'bar',
        itemStyle: { color: '#00d4ff' },
        barWidth: '60%'
      }]
    }
    responseInstance.setOption(responseOption)
  }

  // 资源使用图（仪表盘）
  if (resourceChart.value) {
    resourceInstance = window.echarts.init(resourceChart.value)
    const resourceOption = {
      series: [{
        type: 'gauge',
        progress: { show: true, width: 18 },
        axisLine: { lineStyle: { width: 18 } },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        pointer: { show: false },
        detail: {
          valueAnimation: true,
          fontSize: 20,
          offsetCenter: [0, '70%'],
          color: '#fff',
          formatter: '{value}%'
        },
        data: [{ value: 78, name: '使用率' }]
      }]
    }
    resourceInstance.setOption(resourceOption)
  }
}

function resizeCharts() {
  if (trendInstance) trendInstance.resize()
  if (mainInstance) mainInstance.resize()
  if (userInstance) userInstance.resize()
  if (responseInstance) responseInstance.resize()
  if (resourceInstance) resourceInstance.resize()
}

onMounted(() => {
  updateTime()
  initCharts()
  window.addEventListener('resize', resizeCharts)

  // 更新时间
  const timer = setInterval(updateTime, 1000)

  onUnmounted(() => {
    clearInterval(timer)
    window.removeEventListener('resize', resizeCharts)
    if (trendInstance) trendInstance.dispose()
    if (mainInstance) mainInstance.dispose()
    if (userInstance) userInstance.dispose()
    if (responseInstance) responseInstance.dispose()
    if (resourceInstance) resourceInstance.dispose()
  })
})
</script>

<style scoped>
.dashboard-image {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a0a 0%, #141425 100%);
  color: #fff;
  font-family: 'Noto Sans SC', sans-serif;
}

/* 头部样式 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 64px;
  background: rgba(20, 20, 37, 0.9);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 32px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 18px;
  font-weight: 700;
  color: #00d4ff;
}

.logo i {
  font-size: 24px;
}

.nav-menu {
  display: flex;
  gap: 24px;
}

.nav-item {
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  padding: 8px 0;
  position: relative;
  transition: color 0.2s ease;
}

.nav-item:hover {
  color: #00d4ff;
}

.nav-item.active {
  color: #00d4ff;
}

.nav-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: #00d4ff;
  border-radius: 1px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.8);
}

.user-info i {
  font-size: 20px;
  color: #00d4ff;
}

.time-display {
  font-family: monospace;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
}

/* 主要内容布局 */
.main-content {
  display: grid;
  grid-template-columns: 280px 1fr 320px;
  gap: 20px;
  padding: 20px;
  height: calc(100vh - 104px);
  overflow: hidden;
}

/* 左侧栏样式 */
.sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
}

.sidebar-section {
  background: rgba(20, 20, 37, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  backdrop-filter: blur(10px);
}

.sidebar-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 20px 0;
  font-size: 16px;
  font-weight: 600;
  color: #00d4ff;
}

.sidebar-title i {
  font-size: 18px;
}

.metric-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  transition: background 0.2s ease;
}

.metric-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.metric-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.metric-icon.success { background: rgba(77, 255, 184, 0.1); color: #4dffb8; }
.metric-icon.warning { background: rgba(255, 170, 0, 0.1); color: #ffaa00; }
.metric-icon.info { background: rgba(0, 212, 255, 0.1); color: #00d4ff; }
.metric-icon.danger { background: rgba(255, 107, 107, 0.1); color: #ff6b6b; }

.metric-info {
  flex: 1;
}

.metric-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 4px;
}

.metric-value {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

.metric-change {
  font-size: 12px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 4px;
  background: rgba(77, 255, 184, 0.1);
  color: #4dffb8;
}

.trend-chart {
  height: 120px;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.task-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.task-status {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.task-status.status-running { background: #00d4ff; box-shadow: 0 0 8px rgba(0, 212, 255, 0.5); }
.task-status.status-pending { background: #ffaa00; box-shadow: 0 0 8px rgba(255, 170, 0, 0.5); }
.task-status.status-success { background: #4dffb8; box-shadow: 0 0 8px rgba(77, 255, 184, 0.5); }
.task-status.status-error { background: #ff6b6b; box-shadow: 0 0 8px rgba(255, 107, 107, 0.5); }

.task-content {
  flex: 1;
}

.task-name {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 6px;
}

.task-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-bar {
  flex: 1;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #00d4ff, #9d4edd);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  min-width: 36px;
  text-align: right;
}

/* 中间主栏样式 */
.main-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
}

.panel-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #fff;
}

.panel-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.time-range select {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: #fff;
  padding: 8px 16px;
  font-size: 14px;
  outline: none;
  cursor: pointer;
}

.btn-refresh {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 212, 255, 0.1);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 6px;
  color: #00d4ff;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-refresh:hover {
  background: rgba(0, 212, 255, 0.2);
  border-color: #00d4ff;
}

.chart-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.chart-card {
  background: rgba(20, 20, 37, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  backdrop-filter: blur(10px);
}

.chart-card.large {
  min-height: 300px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chart-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.chart-stats {
  display: flex;
  gap: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.stat-label {
  color: rgba(255, 255, 255, 0.6);
}

.stat-value {
  color: #fff;
  font-weight: 600;
}

.chart-container {
  height: 200px;
}

.chart-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.chart-row .chart-container {
  height: 150px;
}

/* 数据表格样式 */
.data-table {
  background: rgba(20, 20, 37, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  backdrop-filter: blur(10px);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.table-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.btn-export {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(157, 78, 221, 0.1);
  border: 1px solid rgba(157, 78, 221, 0.3);
  border-radius: 6px;
  color: #9d4edd;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-export:hover {
  background: rgba(157, 78, 221, 0.2);
  border-color: #9d4edd;
}

.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead {
  background: rgba(255, 255, 255, 0.05);
}

th {
  padding: 12px 16px;
  text-align: left;
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.7);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

td {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.status-success {
  background: rgba(77, 255, 184, 0.1);
  color: #4dffb8;
}

.status-badge.status-warning {
  background: rgba(255, 170, 0, 0.1);
  color: #ffaa00;
}

.status-badge.status-error {
  background: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
}

/* 右侧栏样式 */
.right-sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
}

.right-section {
  background: rgba(20, 20, 37, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  backdrop-filter: blur(10px);
}

.right-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 20px 0;
  font-size: 16px;
  font-weight: 600;
  color: #00d4ff;
}

.notification-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notification-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  transition: background 0.2s ease;
}

.notification-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.notification-item.priority-high {
  border-left: 3px solid #ff6b6b;
}

.notification-item.priority-medium {
  border-left: 3px solid #ffaa00;
}

.notification-item.priority-low {
  border-left: 3px solid #4dffb8;
}

.notification-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: #00d4ff;
}

.notification-content {
  flex: 1;
}

.notification-title {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 4px;
}

.notification-time {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.notification-action {
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
}

.control-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.control-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.control-item label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.control-slider {
  width: 100px;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  outline: none;
  -webkit-appearance: none;
}

.control-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #00d4ff;
  cursor: pointer;
  box-shadow: 0 0 10px rgba(0, 212, 255, 0.8);
}

.control-value {
  font-size: 14px;
  color: #00d4ff;
  font-weight: 600;
  min-width: 40px;
  text-align: right;
}

.switch {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.1);
  transition: .4s;
  border-radius: 34px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 4px;
  bottom: 4px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: #00d4ff;
}

input:checked + .slider:before {
  transform: translateX(20px);
}

.control-buttons {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.btn-control {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.btn-control.primary {
  background: rgba(0, 212, 255, 0.2);
  color: #00d4ff;
  border: 1px solid rgba(0, 212, 255, 0.3);
}

.btn-control.primary:hover {
  background: rgba(0, 212, 255, 0.3);
}

.btn-control.secondary {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.btn-control.secondary:hover {
  background: rgba(255, 255, 255, 0.2);
}

.system-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.info-value {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

/* 底部状态栏 */
.footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background: rgba(20, 20, 37, 0.9);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4dffb8;
  box-shadow: 0 0 8px rgba(77, 255, 184, 0.5);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
}

.footer-center,
.footer-right {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 1fr;
    height: auto;
    overflow-y: auto;
  }

  .sidebar,
  .right-sidebar {
    display: none;
  }
}

@media (max-width: 768px) {
  .chart-row {
    grid-template-columns: 1fr;
  }

  .header {
    flex-direction: column;
    height: auto;
    padding: 12px;
    gap: 12px;
  }

  .header-left {
    flex-direction: column;
    gap: 12px;
  }

  .nav-menu {
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
  }
}
</style>