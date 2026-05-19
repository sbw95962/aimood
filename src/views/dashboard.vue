<template>
    <div class="dashboard-container">
        <el-row :gutter="20">
            <el-col :span="6">
                <el-card>
                    <div class="card-content">
                        <div class="avatar users">
                            <el-image
                                style="width: 40px; height: 40px"
                                :src="iconUrl"
                                alt="avatar"
                            />
                        </div>
                        <div class="info">
                            <p class="title">总用户数</p>
                            <p class="number">{{ aiData.systemOverview?.totalUsers || 0 }}</p>
                            <p class="subtitle-title">
                                活跃用户：{{ aiData.systemOverview?.activeUsers || 0 }}
                            </p>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card>
                    <div class="card-content">
                        <div class="avatar like">
                            <el-image
                                style="width: 40px; height: 40px"
                                :src="likeUrl"
                                alt="avatar"
                            />
                        </div>
                        <div class="info">
                            <p class="title">情绪日志</p>
                            <p class="number">{{ aiData.systemOverview?.totalDiaries || 0 }}</p>
                            <p class="subtitle-title">
                                今日新增：{{ aiData.systemOverview?.todayNewDiaries || 0 }}
                            </p>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card>
                    <div class="card-content">
                        <div class="avatar comments">
                            <el-image
                                style="width: 40px; height: 40px"
                                :src="commentsUrl"
                                alt="avatar"
                            />
                        </div>
                        <div class="info">
                            <p class="title">咨询对话</p>
                            <p class="number">{{ aiData.systemOverview?.totalSessions || 0 }}</p>
                            <p class="subtitle-title">
                                今日新增：{{ aiData.systemOverview?.todayNewSessions || 0 }}
                            </p>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card>
                    <div class="card-content">
                        <div class="avatar smile">
                            <el-image
                                style="width: 40px; height: 40px"
                                :src="smileUrl"
                                alt="avatar"
                            />
                        </div>
                        <div class="info">
                            <p class="title">平均情绪</p>
                            <p class="number">{{ aiData.systemOverview?.avgMoodScore || 0 }}/10</p>
                            <p class="subtitle-title">情绪健康指数</p>
                        </div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
        <el-row style="margin-top: 20px" :gutter="20">
            <el-col :span="12">
                <el-card style="width: 100%">
                    <template #header> <div class="card-header">情绪趋势分析</div> </template>
                    <div class="chart-content">
                        <div ref="emotionChartRef" style="width: 100%; height: 300px"></div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="12">
                <el-card style="width: 100%">
                    <template #header> <div class="card-header">咨询会话统计</div> </template>
                    <div class="chart-content">
                        <div v-if="aiData.consultationStats" class="consultation-stats">
                            <div class="stat-item">
                                <div class="stat-label">总对话数</div>
                                <div class="stat-value">
                                    {{ aiData.consultationStats?.totalSessions || 0 }}
                                </div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-label">平均时长</div>
                                <div class="stat-value">
                                    {{ aiData.consultationStats?.avgDurationMinutes || 0 }}分钟
                                </div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-label">活跃用户</div>
                                <div class="stat-value">
                                    {{ aiData.consultationview?.activeUsers || 0 }}
                                </div>
                            </div>
                        </div>
                        <div ref="consultationChartRef" style="width: 100%; height: 260px"></div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
        <el-row style="margin-top: 20px">
            <el-card style="width: 100%">
                <template #header> <div class="card-header">用户活跃度趋势</div> </template>
                <div class="chart-content">
                    <div ref="userActiveChartRef" style="width: 100%; height: 300px"></div>
                </div>
            </el-card>
        </el-row>
    </div>
</template>
<script setup>
import { getAnalysis } from '@/api/admin.js'
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

const aiData = ref({})

const iconUrl = new URL('@/assets/users.png', import.meta.url).href
const likeUrl = new URL('@/assets/like.png', import.meta.url).href
const commentsUrl = new URL('@/assets/comments.png', import.meta.url).href
const smileUrl = new URL('@/assets/smile.png', import.meta.url).href
// 情绪趋势图表
let emotionChart = null
const emotionChartRef = ref(null)

// 初始化情绪趋势图表
const initCharts = () => {
    initEmotionChart()
    initConsutationChart()
    initUserActiveChart()
}

const initEmotionChart = () => {
    if (!emotionChartRef.value) return
    // 销毁旧图表实例
    if (emotionChart) {
        emotionChart.dispose()
    }
    // 初始化新图表实例
    emotionChart = echarts.init(emotionChartRef.value)
    // 获取情绪趋势数据
    const TrendData = aiData.value.emotionTrend || []

    // 初始化图表配置
    const option = {
        title: {
            text: '情绪趋势分析',
            textStyle: {
                fontSize: 16,
                fontWeight: 600,
                color: '#2d3436'
            },
            left: 'center',
            top: 10
        },
        tooltip: {
            // 提示框
            trigger: 'axis', // 触发类型：坐标轴触发
            borderColor: '#fab1a0',
            borderWidth: 1,
            textStyle: {
                color: '#2d3436'
            }
        },
        legend: {
            // 图例组件
            data: ['平均情绪评分', '记录数量'],
            top: 40
        },
        grid: {
            // 设置显示容器位置
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: 80
        },
        xAxis: {
            type: 'category',
            data: TrendData.map(item => item.date),
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            }
        },
        yAxis: [
            {
                type: 'value',
                name: '情绪评分',
                position: 'left',
                axisLabel: {
                    color: '#636e72'
                },
                axisLine: {
                    lineStyle: {
                        color: 'rgba(244, 162, 97, 0.3)'
                    }
                },
                splitLine: {
                    lineStyle: {
                        color: 'rgba(244, 162, 97, 0.1)'
                    }
                }
            },
            {
                type: 'value',
                name: '记录数量',
                position: 'right',
                axisLabel: {
                    color: '#636e72'
                },
                axisLine: {
                    lineStyle: {
                        color: 'rgba(244, 162, 97, 0.3)'
                    }
                },
                splitLine: {
                    show: false
                }
            }
        ],
        series: [
            {
                name: '平均情绪评分',
                type: 'line', // 折线图
                data: TrendData.map(item => item.avgMoodScore),
                smooth: true, // 平滑曲线
                lineStyle: {
                    width: 3,
                    color: '#faebaf'
                },
                itemStyle: {
                    color: '#faebaf'
                }
            },
            {
                name: '记录数量',
                type: 'line', // 折线图
                data: TrendData.map(item => item.recordCount),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#fab1a0'
                },
                itemStyle: {
                    color: '#fab1a0'
                }
            }
        ]
    }
    // 渲染图表
    emotionChart.setOption(option)
}
// 会话统计图表
const consultationChartRef = ref(null)
let consultationChart = null
const initConsutationChart = () => {
    if (!consultationChartRef.value) return
    // 销毁旧图表实例
    if (consultationChart) {
        consultationChart.dispose()
    }
    // 初始化新图表实例
    consultationChart = echarts.init(consultationChartRef.value)
    // 获取数据
    const dailyTrend = aiData.value.consultationStats.dailyTrend || []
    const option = {
        title: {
            text: '咨询活动统计',
            textStyle: {
                fontSize: 16,
                fontWeight: 600,
                color: '#2d3436'
            },
            left: 'center',
            top: 10
        },
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#fab1a0',
            borderWidth: 1,
            textStyle: {
                color: '#2d3436'
            }
        },
        legend: {
            data: ['会话数量', '参与用户数'],
            top: 40,
            textStyle: {
                color: '#636e72'
            }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: 80,
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: dailyTrend.map(item => item.date),
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            },
            axisLabel: {
                color: '#636e72'
            }
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                color: '#636e72'
            },
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            },
            splitLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.1)'
                }
            }
        },
        series: [
            {
                name: '会话数量',
                type: 'bar',
                data: dailyTrend.map(item => item.sessionCount),
                itemStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: '#74b9ff' },
                            { offset: 1, color: '#0984e3' }
                        ]
                    }
                },
                barWidth: '40%'
            },
            {
                name: '参与用户数',
                type: 'bar',
                data: dailyTrend.map(item => item.userCount),
                itemStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: '#fdcb6e' },
                            { offset: 1, color: '#f39c12' }
                        ]
                    }
                },
                barWidth: '40%'
            }
        ]
    }
    // 渲染图表
    consultationChart.setOption(option)
}
// 用户活跃度图表
const userActiveChartRef = ref(null)
let userActiveChart = null
const initUserActiveChart = () => {
    if (!userActiveChartRef.value) return
    // 销毁旧图表实例
    if (userActiveChart) {
        userActiveChart.dispose()
    }
    // 初始化新图表实例
    userActiveChart = echarts.init(userActiveChartRef.value)
    // 获取数据
    const activityData = aiData.value.userActivity || []

    const option = {
        title: {
            text: '用户活跃度趋势',
            textStyle: {
                fontSize: 16,
                fontWeight: 600,
                color: '#2d3436'
            },
            left: 'center',
            top: 10
        },
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#fab1a0',
            borderWidth: 1,
            textStyle: {
                color: '#2d3436'
            }
        },
        legend: {
            data: ['活跃用户', '新增用户', '日记用户', '咨询用户'],
            top: 40,
            textStyle: {
                color: '#636e72'
            }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: 80,
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: activityData.map(item => item.date),
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            },
            axisLabel: {
                color: '#636e72'
            }
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                color: '#636e72'
            },
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            },
            splitLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.1)'
                }
            }
        },
        series: [
            {
                name: '活跃用户',
                type: 'line',
                data: activityData.map(item => item.activeUsers),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#a29bfe'
                },
                itemStyle: {
                    color: '#a29bfe'
                },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: 'rgba(162, 155, 254, 0.4)' },
                            { offset: 1, color: 'rgba(162, 155, 254, 0.1)' }
                        ]
                    }
                }
            },
            {
                name: '新增用户',
                type: 'line',
                data: activityData.map(item => item.newUsers),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#fdcb6e'
                },
                itemStyle: {
                    color: '#fdcb6e'
                }
            },
            {
                name: '日记用户',
                type: 'line',
                data: activityData.map(item => item.diaryUsers),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#00b894'
                },
                itemStyle: {
                    color: '#00b894'
                }
            },
            {
                name: '咨询用户',
                type: 'line',
                data: activityData.map(item => item.consultationUsers),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#fab1a0'
                },
                itemStyle: {
                    color: '#fab1a0'
                }
            }
        ]
    }
    // 渲染图表
    userActiveChart.setOption(option)
}

onMounted(() => {
    getAnalysis().then(res => {
        aiData.value = res
        console.log(aiData.value.systemOverview.totalUsers)
        initCharts()
        initConsutationChart()
        initUserActiveChart()
    })
})
</script>
<style lang="scss" scoped>
.dashboard-container {
    .card-content {
        display: flex;
        align-items: center;
        .avatar {
            margin-right: 12px;
            width: 60px;
            height: 60px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            &.users {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            }
            &.like {
                background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            }
            &.comments {
                background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
            }
            &.smile {
                background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
            }
        }
        .info {
            .title {
                font-size: 14px;
                color: #7f8c8d;
                margin-bottom: 4px;
            }
            .value {
                font-size: 24px;
                font-weight: 700;
                color: #2c3e50;
                margin-bottom: 4px;
            }
            .subtitle-title {
                font-size: 12px;
                color: #95a5a6;
            }
        }
    }
    .chart-content {
        padding: 20px;
        height: 300px;
        position: relative;

        canvas {
            width: 100% !important;
            height: 100% !important;
        }

        .consultation-stats {
            display: flex;
            justify-content: space-around;
            margin-bottom: 20px;

            .stat-item {
                text-align: center;

                .stat-label {
                    font-size: 12px;
                    color: #7f8c8d;
                    margin-bottom: 4px;
                }

                .stat-value {
                    font-size: 18px;
                    font-weight: 600;
                    color: #2c3e50;
                }
            }
        }
    }
}
</style>
