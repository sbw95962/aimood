<template>
    <div class="consultation-container">
        <!-- 侧边栏 -->
        <div class="sidebar">
            <!-- 智能助手信息 -->
            <div class="ai-assistant-info">
                <div class="breathing-circle">
                    <el-image style="width: 25px; height: 25px" :src="robotLogo" alt="智能助手" />
                </div>
                <h3 class="assistant-name">智能助手</h3>
                <div class="online-status">
                    <div class="status-dot"></div>
                    <div class="status-text">在线服务中</div>
                </div>
            </div>
            <!-- 情绪花园 -->
            <div class="emotion-garden">
                <div class="garden-header">
                    <div class="garden-title">情绪花园</div>
                </div>
                <div class="emotion-info">
                    <div class="emotion-name">当前情绪</div>
                    <div class="emotion-score">60</div>
                </div>
                <div class="warm-tips">
                    <div class="emotion-status-text">
                        <span class="status-label">今天感觉</span>
                        <span class="status-emotion">{{ currentEmotion.isNegative ? '需要关注' : '很不错' }}</span>
                    </div>
                    <div class="emotion-intensity">
                        <span class="intensity-dots">
                            <span
                                v-for="dot in 3"
                                :key="dot"
                                class="dot"
                                :class="{ active: getIntensityClass(currentEmotion.emotionScore) >= dot }"
                            ></span>
                        </span>
                        <span class="intensity-text">{{ getRiskText(currentEmotion.riskLevel) }}</span>
                    </div>
                    <!-- 建议卡片 -->
                    <div class="warm-suggestion" v-if="currentEmotion.suggestion">
                        <div class="suggestion-icon">💝</div>
                        <div class="suggestion-content">
                            <div class="suggestion-title">建议</div>
                            <div class="suggestion-text">{{ currentEmotion.suggestion }}</div>
                        </div>
                    </div>
                    <!-- 治愈行动 -->
                    <div v-if="currentEmotion.improvementSuggestions.length > 0" class="healing-actions">
                        <div class="action-title">治愈行动</div>
                        <div class="action-list">
                            <div
                                v-for="action in currentEmotion.improvementSuggestions"
                                :key="action"
                                class="action-item"
                            >
                                <div class="action-icon">✨</div>
                                <div class="action-text">{{ action }}</div>
                            </div>
                        </div>
                    </div>
                    <!-- 风险提示 -->
                    <div class="risk-notice" v-if="currentEmotion.isNegative && currentEmotion.riskLevel > 1">
                        <div class="notice-icon">🤗</div>
                        <div class="notice-content">
                            <div class="notice-title">风险提示</div>
                            <div class="notice-text">{{ currentEmotion.riskDescription }}</div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- 会话列表 -->
            <div class="session-history">
                <h4 class="section-title">会话列表</h4>
                <div class="session-list">
                    <div
                        v-for="session in sessionList"
                        :key="session.id"
                        @click="handleSessionClick(session)"
                        class="session-item"
                        :class="{ active: currentSession?.id === session.id }"
                    >
                        <div class="session-info">
                            <div class="session-title">
                                <span>{{ session.sessionTitle }}</span>
                                <div class="session-meta">
                                    <span class="session-time">{{ session.startedAt }}</span>
                                </div>
                                <div class="session-preview">{{ session.lastMessageContent }}</div>
                                <div class="session-stats">
                                    <span class="message-count">
                                        <el-icon>
                                            <ChatRound />
                                        </el-icon>
                                        {{ session.messageCount || 0 }}
                                    </span>
                                    <span class="message-count">
                                        <el-icon>
                                            <Clock />
                                        </el-icon>
                                        {{ session.durationMinutes || 0 }}分钟
                                    </span>
                                </div>
                            </div>
                            <div class="session-actions">
                                <el-button
                                    text
                                    type="danger"
                                    @click.stop="handleDeleteSession(session.id)"
                                    size="small"
                                >
                                    <el-icon> <DeleteFilled /> </el-icon
                                ></el-button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="chat-main">
            <!-- 对话头 -->
            <div class="chat-header">
                <div class="header-left">
                    <div class="chat-avatar">
                        <el-image style="width: 30px; height: 30px" :src="likeLogo" alt="智能助手" />
                    </div>
                    <div class="chat-info">
                        <h2>AI助手</h2>
                        <p>您贴心的AI心理健康助手</p>
                    </div>
                </div>
                <el-button circle @click="createNewFrontSession" title="创建新会话">
                    <el-icon>
                        <Plus />
                    </el-icon>
                </el-button>
            </div>
            <!-- 对话消息 -->
            <div class="chat-messages">
                <!-- 没有消息时的提示 -->
                <div v-if="messages.length === 0" class="message-item ai-message">
                    <div class="message-avatar">
                        <el-image style="width: 18px; height: 18px" :src="robotLogo" alt="智能助手" />
                    </div>
                    <div class="message-content">
                        <div class="message-bubble">
                            <p>我是智能助手，您的心理健康助手。</p>
                        </div>
                        <div class="message-time">刚刚</div>
                    </div>
                </div>
                <!-- 对话消息列表 -->
                <div
                    v-for="message in messages"
                    :key="message.id"
                    class="message-item"
                    :class="message.senderType === 1 ? 'user-message' : 'ai-message'"
                >
                    <div class="message-avatar">
                        <el-image
                            v-if="message.senderType === 1"
                            style="width: 18px; height: 18px"
                            :src="userLogo"
                            alt="用户"
                        />
                        <el-image
                            v-if="message.senderType === 2"
                            style="width: 18px; height: 18px"
                            :src="robotLogo"
                            alt="智能助手"
                        />
                    </div>
                    <div class="message-content">
                        <div class="message-bubble">
                            <!-- 智能助手正在思考时的提示点 -->
                            <div
                                v-if="message.senderType === 2 && isAITyping && !message.content"
                                class="typing-indicator"
                            >
                                <div class="typing-dot"></div>
                                <div class="typing-dot"></div>
                                <div class="typing-dot"></div>
                            </div>
                            <!-- ai错误提示 -->
                            <div v-else-if="message.isError" class="error-message">
                                {{ message.content }}
                            </div>
                            <!-- 普通消息 -->
                            <MarkdownRenderer
                                v-else-if="message.senderType === 2 && !message.isError"
                                :content="message.content"
                                :is-ai-message="true"
                            />
                            <!-- 用户消息 -->
                            <p v-else-if="message.content" v-html="formatMessageContent(message.content)"></p>
                        </div>
                        <div class="message-time">
                            {{ message.senderType === 2 && isAITyping ? '正在输入...' : message.createdAt }}
                        </div>
                    </div>
                </div>
            </div>
            <!-- 输入框 -->
            <div class="chat-input">
                <div class="input-container">
                    <el-input
                        v-model="userMessage"
                        placeholder="请输入您的问题"
                        type="textarea"
                        :rows="3"
                        :disabled="isAITyping"
                        @keyup.enter="handleEnter"
                        class="message-input"
                        clearable
                    />
                    <div class="input-footer">
                        <span>按Enter发送, Shift+Enter换行</span>
                        <span>{{ userMessage.length }}</span>
                    </div>
                </div>
                <el-button
                    :disabled="!userMessage.trim() || userMessage.length > 500"
                    class="send-btn"
                    type="primary"
                    @click="sendMessage"
                >
                    <el-icon>
                        <Promotion />
                    </el-icon>
                </el-button>
            </div>
        </div>
    </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
    createConversation,
    getSessionList,
    deleteSession,
    getSessionMessages,
    getEmotionAnalysis
} from '@/api/frontend'
import MarkdownRenderer from '@/components/MarkdownRenderer.vue'
import { fetchEventSource } from '@microsoft/fetch-event-source'

const robotLogo = new URL('@/assets/robot-fill.png', import.meta.url).href
const likeLogo = new URL('@/assets/like.png', import.meta.url).href
const userLogo = new URL('@/assets/users.png', import.meta.url).href
// 新建会话
const createNewFrontSession = () => {
    const newSession = {
        sessionId: `temp_${Date.now()}`,
        status: 'TEMP',
        sessionTitle: '新会话'
    }
    currentSession.value = newSession
    // 清空消息列表
    messages.value = []
    // 重置输入框
    userMessage.value = ''
    // 重置AI输入状态
    isAITyping.value = false
}
// 定义当前会话对象
const currentSession = ref(null)
const sessionList = ref([])
// 定义对话消息
const messages = ref([])
// 定义用户输入的消息
const userMessage = ref('')
// 定义AI是否正在输入
const isAITyping = ref(false)
// 情绪花园数据
const currentEmotion = ref({
    primaryEmotion: '中性',
    emotionScore: 50,
    isNegative: false,
    riskLevel: 0,
    suggestion: '情绪状态平稳',
    improvementSuggestions: []
})
const loadSessionEmotion = sessionId => {
    const id = sessionId.toString().startsWith('session_') ? sessionId : `session_${sessionId}`
    getEmotionAnalysis(id)
        .then(res => {
            console.log('情绪分析:', res)
            currentEmotion.value = res
        })
        .catch(error => {
            console.error('获取情绪分析失败:', error)
            // 保持默认情绪数据，不显示错误提示
        })
}
const getIntensityClass = score => {
    if (score >= 61) return 3
    if (score >= 31) return 2
    return 1
}
const getRiskText = riskLevel => {
    switch (riskLevel) {
        case 0:
            return '正常'
        case 1:
            return '关注'
        case 2:
            return '预警'
        default:
            return '正常'
    }
}
// 处理Enter键事件
const handleEnter = e => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        sendMessage()
    }
}
// 用户发送消息
const sendMessage = () => {
    if (!userMessage.value.trim()) {
        return
    }
    if (isAITyping.value) {
        ElMessage.error('ai正在输入,请稍后再发送')
        return
    }
    const message = userMessage.value.trim()
    userMessage.value = ''

    // 如果没有会话或会话是临时的，创建新会话
    if (!currentSession.value || currentSession.value.status === 'TEMP') {
        startNewSession(message)
    } else {
        // 继续现有会话
        messages.value.push({
            id: Date.now(),
            senderType: 1,
            content: message,
            createdAt: new Date().toLocaleString()
        })
        // 发送消息到流式接口
        startStreamingSession(currentSession.value.sessionId, message)
    }
}
const startNewSession = message => {
    // 构建会话参数
    const sessionParams = {
        initialMessage: message,
        sessionTitle: `AI助手 - ${new Date().toLocaleString()}`
    }

    // 添加用户消息到列表
    messages.value.push({
        id: Date.now(),
        senderType: 1,
        content: message,
        createdAt: new Date().toLocaleString()
    })

    // 接口创建会话
    createConversation(sessionParams)
        .then(res => {
            const sessionData = {
                sessionId: res.sessionId,
                status: res.status,
                sessionTitle: sessionParams.sessionTitle
            }
            // 更新当前会话
            if (currentSession.value) {
                Object.assign(currentSession.value, sessionData)
            } else {
                currentSession.value = sessionData
            }
            // 刷新会话列表
            getSessionPage()
            // 开始流式会话
            startStreamingSession(currentSession.value.sessionId, message)
        })
        .catch(error => {
            console.error('创建会话失败:', error)
            ElMessage.error('创建会话失败，请重试')
            // 移除用户消息（创建失败时）
            messages.value.pop()
        })
}

const startStreamingSession = (sessionId, userMessage) => {
    // 防止重复发送
    if (isAITyping.value) {
        ElMessage.error('AI正在输入，请稍后再发送')
        return
    }
    isAITyping.value = true

    const aiMessage = {
        id: `ai_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        senderType: 2,
        content: '',
        createdAt: new Date().toLocaleString()
    }
    messages.value.push(aiMessage)

    const ctrl = new AbortController()
    let isCompleted = false

    fetchEventSource('/api/psychological-chat/stream', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            token: localStorage.getItem('token'),
            Accept: 'text/event-stream'
        },
        body: JSON.stringify({
            sessionId,
            userMessage
        }),
        signal: ctrl.signal,
        async onopen(res) {
            console.log('SSE连接建立:', res.status)
            if (res.status !== 200) {
                const errorText = await res.text()
                handleError(errorText || '连接失败')
                ctrl.abort()
            }
        },
        onmessage(event) {
            const raw = event.data.trim()
            if (!raw) return

            const currentAiMessage = messages.value[messages.value.length - 1]
            if (!currentAiMessage || currentAiMessage.senderType !== 2) {
                return
            }

            // 检查是否是结束事件
            if (event.event === 'done' || event.event === 'end') {
                isCompleted = true
                isAITyping.value = false
                ctrl.abort()
                // 加载情绪分析
                loadSessionEmotion(currentSession.value.sessionId)
                return
            }

            try {
                const payload = JSON.parse(raw)

                if (payload.code === 200 || payload.code === '200' || !payload.code) {
                    // 成功响应或没有code字段（直接返回内容）
                    if (payload.data && payload.data.content) {
                        currentAiMessage.content += payload.data.content
                    } else if (payload.content) {
                        currentAiMessage.content += payload.content
                    } else if (typeof payload === 'string') {
                        currentAiMessage.content += payload
                    }
                    // 检查是否完成
                    if ((payload.data && payload.data.finished) || payload.finished || payload.done) {
                        isCompleted = true
                        isAITyping.value = false
                        ctrl.abort()
                    }
                } else if (payload.code === -1 || payload.code === 401 || payload.code === '401') {
                    handleError(payload.message || payload.msg || '登录已过期')
                    ctrl.abort()
                } else {
                    console.warn('API警告:', payload.message)
                    ctrl.abort()
                }
            } catch (parseError) {
                // 如果不是JSON格式，直接作为文本内容处理
                currentAiMessage.content += raw

                // 检查是否是结束标记
                if (raw.includes('[DONE]') || raw.includes('## 结束') || raw.includes('---')) {
                    isCompleted = true
                    isAITyping.value = false
                    ctrl.abort()
                }
            }
        },
        onError(error) {
            console.error('SSE错误:', error)
            if (!isCompleted) {
                handleError(error?.message || '流式接口错误')
            }
            ctrl.abort()
        },
        onClose() {
            // 加载情绪分析
            loadSessionEmotion(currentSession.value.sessionId)
            isAITyping.value = false
            // 如果有内容就认为是正常完成
            const currentAiMessage = messages.value[messages.value.length - 1]
            if (currentAiMessage && currentAiMessage.content) {
                isCompleted = true
            }
            // 只有没有内容时才显示错误
            if (!isCompleted && currentAiMessage && !currentAiMessage.content) {
                handleError('连接中断')
            }
            console.log('SSE连接关闭')
        }
    })
}

//错误处理
const handleError = error => {
    const aiMessage = messages.value[messages.value.length - 1]
    if (aiMessage) {
        aiMessage.content = 'ai回复失败，请重试'
    }
    isAITyping.value = false
    ElMessage.error('ai回复失败，请重试')
}

const getSessionPage = () => {
    getSessionList({
        pageNum: 1,
        pageSize: 10
    })
        .then(res => {
            sessionList.value = res.records
        })
        .catch(error => {
            sessionList.value = []
        })
}
// 处理会话点击事件
const handleSessionClick = session => {
    console.log('点击会话:', session.id, session.sessionId)

    // 重置AI输入状态
    isAITyping.value = false

    // 更新当前会话对象
    const sessionData = {
        sessionId: session.sessionId || session.id,
        status: 'ACTIVE',
        sessionTitle: session.sessionTitle,
        id: session.id
    }
    currentSession.value = sessionData

    // 加载会话消息
    getSessionMessages(session.id)
        .then(res => {
            // request.js已经处理了响应，直接返回data.data
            messages.value = res || []
            console.log('加载消息成功:', messages.value.length, '条')
        })
        .catch(error => {
            console.error('加载会话消息失败:', error)
            ElMessage.error('加载会话消息失败')
            messages.value = []
        })
    // 加载情绪分析
    loadSessionEmotion(session.id)
}
// 处理会话删除事件
const handleDeleteSession = sessionId => {
    deleteSession(sessionId).then(res => {
        ElMessage.success('删除成功')
        getSessionPage()
    })
}
// 格式化消息内容
const formatMessageContent = content => {
    return content.replace(/\n/g, '<br>')
}
onMounted(() => {
    createNewFrontSession()
    getSessionPage()
})
</script>
<style lang="scss" scoped>
.consultation-container {
    margin: 0 auto;
    width: 1200px;
    display: flex;
    gap: 20px;
    padding: 20px;
    .sidebar {
        width: 320px;
        .ai-assistant-info {
            margin-bottom: 20px;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 252, 248, 0.95) 100%);
            border-radius: 16px;
            padding: 16px;
            box-shadow:
                0 8px 32px rgba(251, 146, 60, 0.06),
                0 2px 8px rgba(0, 0, 0, 0.04);
            border: 1px solid rgba(251, 146, 60, 0.08);
            backdrop-filter: blur(10px);
            transition: all 0.3s ease;
            .breathing-circle {
                width: 60px;
                height: 60px;
                background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 12px;
                animation: breathing 4s ease-in-out infinite;
                box-shadow: 0 6px 24px rgba(251, 146, 60, 0.25);
                position: relative;
            }
            .assistant-name {
                font-size: 16px;
                font-weight: 700;
                background: linear-gradient(135deg, #fb923c, #f59e0b);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                text-align: center;
                background-clip: text;
                margin: 0 0 12px;
            }
            .online-status {
                display: flex;
                align-items: center;
                justify-content: center;
                color: #059669;
                font-size: 12px;
                font-weight: 600;
                .status-dot {
                    width: 8px;
                    height: 8px;
                    background: #059669;
                    border-radius: 50%;
                    margin-right: 8px;
                    animation: pulse 2s infinite;
                    box-shadow: 0 0 8px rgba(5, 150, 105, 0.4);
                }
            }
        }
        .session-history {
            background: white;
            border-radius: 16px;
            padding: 16px;
            box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
            margin-bottom: 20px;
            min-height: 250px;
            display: flex;
            flex-direction: column;
            .section-title {
                font-size: 16px;
                font-weight: 600;
                color: #333;
                margin: 0 0 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;
            }
            .session-list {
                overflow-y: auto;
                max-height: 200px;
                scrollbar-width: thin;
                scrollbar-color: rgba(64, 150, 255, 0.3) transparent;
                .session-item {
                    position: relative;
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                    padding: 12px;
                    margin-bottom: 8px;
                    border-radius: 12px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    border: 2px solid transparent;
                    &:hover {
                        background: #f8f9ff;
                        border-color: #e6f0ff;
                    }
                    &.active {
                        background: #e6f0ff;
                        border-color: #4096ff;
                    }
                    .session-info {
                        flex: 1;
                        .session-title {
                            font-weight: 500;
                            font-size: 14px;
                            color: #333;
                            margin-bottom: 4px;
                            white-space: nowrap;
                            overflow: hidden;
                            text-overflow: ellipsis;
                            .session-meta {
                                display: flex;
                                align-items: center;
                                gap: 8px;
                                margin-bottom: 6px;
                                .session-time {
                                    font-size: 12px;
                                    color: #999;
                                }
                            }
                            .session-preview {
                                width: 200px;
                                font-size: 12px;
                                color: #666;
                                margin-bottom: 6px;
                                white-space: nowrap;
                                overflow: hidden;
                                text-overflow: ellipsis;
                            }
                            .session-stats {
                                display: flex;
                                align-items: center;
                                gap: 12px;
                                span {
                                    font-size: 12px;
                                    color: #999;
                                    display: flex;
                                    align-items: center;
                                    gap: 4px;
                                }
                            }
                        }
                        .session-actions {
                            position: absolute;
                            top: 10px;
                            right: 12px;
                        }
                    }
                }
                .no-sessions-text {
                    text-align: center;
                    font-size: 14px;
                    color: #999;
                }
            }
        }
        .emotion-garden {
            background: linear-gradient(135deg, #fef9e7 0%, #fcf4e6 50%, #f6f0e8 100%);
            border-radius: 20px;
            padding: 16px;
            margin-bottom: 20px;
            box-shadow: 0 8px 32px rgba(252, 244, 230, 0.8);
            border: 1px solid rgba(255, 255, 255, 0.2);
            position: relative;
            overflow: hidden;
            min-height: 300px;

            .garden-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 20px;
                position: relative;
                z-index: 2;
                .garden-title {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 16px;
                    font-weight: 600;
                    color: #8b4513;
                }
            }
            .emotion-info {
                margin: 0 auto;
                width: 80px;
                height: 80px;
                border-radius: 50%;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                z-index: 10;
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
                border: 2px solid rgba(255, 255, 255, 0.8);
                background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%);
                color: #fff;
                .emotion-name {
                    font-size: 15px;
                    font-weight: 600;
                    line-height: 1;
                    margin-bottom: 2px;
                }
                .emotion-score {
                    font-size: 14px;
                    font-weight: 700;
                    opacity: 0.9;
                }
            }
            .warm-tips {
                text-align: center;
                margin-bottom: 16px;
                .emotion-status-text {
                    margin-bottom: 12px;
                    .status-label {
                        font-size: 14px;
                        color: #8b7355;
                        margin-right: 8px;
                    }
                    .status-emotion {
                        font-size: 16px;
                        font-weight: 600;
                        padding: 4px 12px;
                        border-radius: 16px;
                        display: inline-block;
                    }
                }
                .emotion-intensity {
                    margin-bottom: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    .intensity-dots {
                        display: flex;
                        gap: 4px;
                        .dot {
                            width: 8px;
                            height: 8px;
                            border-radius: 50%;
                            background: #e0e0e0;
                            transition: all 0.3s ease;
                            &.active {
                                background: linear-gradient(135deg, #ff9a9e, #fecfef);
                                transform: scale(1.2);
                                box-shadow: 0 2px 8px rgba(255, 154, 158, 0.4);
                            }
                        }
                    }
                    .intensity-text {
                        font-size: 12px;
                        color: #8b7355;
                        font-weight: 500;
                    }
                }
                .warm-suggestion {
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.8));
                    border-radius: 16px;
                    padding: 12px;
                    margin-bottom: 16px;
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                    border: 1px solid rgba(255, 255, 255, 0.6);
                    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
                    .suggestion-icon {
                        font-size: 20px;
                        flex-shrink: 0;
                        margin-top: 2px;
                    }
                    .suggestion-content {
                        text-align: left;
                        flex: 1;
                        .suggestion-title {
                            font-size: 14px;
                            font-weight: 600;
                            color: #8b7355;
                            margin-bottom: 6px;
                        }
                        .suggestion-text {
                            font-size: 13px;
                            color: #6b5b47;
                            line-height: 1.5;
                        }
                    }
                }
                .healing-actions {
                    margin-bottom: 16px;
                    .actions-title {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 8px;
                        font-size: 14px;
                        font-weight: 600;
                        color: #8b7355;
                        margin-bottom: 16px;
                    }
                    .actions-list {
                        display: flex;
                        flex-direction: column;
                        gap: 10px;
                        .action-item {
                            background: linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.7));
                            border-radius: 12px;
                            padding: 12px;
                            display: flex;
                            align-items: center;
                            gap: 10px;
                            border: 1px solid rgba(255, 255, 255, 0.5);
                            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
                            text-align: left;
                            .action-icon {
                                font-size: 14px;
                                color: #ffd700;
                                flex-shrink: 0;
                            }
                            .action-text {
                                font-size: 12px;
                                color: #6b5b47;
                                line-height: 1.4;
                                flex: 1;
                            }
                        }
                    }
                }
                .risk-notice {
                    background: linear-gradient(135deg, #fff9e6, #ffeaa7);
                    border-radius: 16px;
                    padding: 16px;
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                    border: 1px solid rgba(255, 234, 167, 0.6);
                    box-shadow: 0 6px 20px rgba(255, 234, 167, 0.3);
                    .notice-icon {
                        font-size: 20px;
                        flex-shrink: 0;
                        margin-top: 2px;
                    }
                    .notice-content {
                        flex: 1;
                        .notice-title {
                            font-size: 14px;
                            font-weight: 600;
                            color: #d4840f;
                            margin-bottom: 6px;
                        }
                        .notice-text {
                            font-size: 13px;
                            color: #b8740c;
                            line-height: 1.5;
                        }
                    }
                }
            }
        }
    }
    .chat-main {
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 252, 250, 0.98) 100%);
        border-radius: 20px;
        box-shadow:
            0 12px 40px rgba(251, 146, 60, 0.08),
            0 4px 16px rgba(0, 0, 0, 0.04);
        border: 1px solid rgba(251, 146, 60, 0.1);
        backdrop-filter: blur(10px);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        flex: 1;
        .chat-header {
            background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
            color: white;
            padding: 20px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            position: relative;
            flex-shrink: 0;
            .header-left {
                display: flex;
                align-items: center;
                .chat-avatar {
                    width: 48px;
                    height: 48px;
                    background: rgba(255, 255, 255, 0.25);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-right: 16px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                    position: relative;
                    z-index: 1;
                }
                .chat-info {
                    h2 {
                        font-size: 20px;
                        font-weight: 700;
                        margin-bottom: 4px;
                    }
                    p {
                        font-size: 14px;
                    }
                }
            }
        }
        .chat-messages {
            flex: 1;
            overflow-y: auto;
            padding: 24px;
            display: flex;
            flex-direction: column;
            gap: 16px;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.02) 0%, rgba(255, 252, 248, 0.05) 100%);
            min-height: 0;
            max-height: calc(100vh - 200px);
            scrollbar-width: thin;
            scrollbar-color: rgba(251, 146, 60, 0.3) transparent;
            .message-item {
                display: flex;
                align-items: flex-start;
                gap: 12px;
                .message-avatar {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    color: white;
                    flex-shrink: 0;
                }
                &.ai-message {
                    .message-avatar {
                        background: linear-gradient(135deg, #fb923c, #f59e0b);
                        box-shadow: 0 4px 12px rgba(251, 146, 60, 0.3);
                    }
                }
                &.user-message {
                    .message-avatar {
                        background: linear-gradient(135deg, #6b7280, #4b5563);
                        box-shadow: 0 4px 12px rgba(107, 114, 128, 0.3);
                    }
                }
                .message-content {
                    max-width: 70%;
                    .message-bubble {
                        background: linear-gradient(
                            135deg,
                            rgba(255, 255, 255, 0.9) 0%,
                            rgba(255, 252, 248, 0.95) 100%
                        );
                        border-radius: 16px;
                        padding: 12px 16px;
                        position: relative;
                        animation: fadeInUp 0.4s ease-out;
                        border: 1px solid rgba(251, 146, 60, 0.1);
                        box-shadow: 0 4px 16px rgba(251, 146, 60, 0.05);
                        .typing-indicator {
                            display: flex;
                            gap: 4px;
                            padding: 8px 0;
                            .typing-dot {
                                width: 8px;
                                height: 8px;
                                background: #ccc;
                                border-radius: 50%;
                                animation: typing 1.5s ease-in-out infinite;
                                &:nth-child(2) {
                                    animation-delay: 0.2s;
                                }
                                &:nth-child(3) {
                                    animation-delay: 0.4s;
                                }
                            }
                        }
                        /* 错误消息样式 */
                        .error-message {
                            background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%);
                            border: 1px solid #f87171;
                            border-radius: 12px;
                            padding: 12px 16px;
                            color: #991b1b;
                            font-weight: 500;
                            display: flex;
                            align-items: center;
                            gap: 8px;
                        }
                    }
                    .message-time {
                        font-size: 12px;
                        color: #999;
                        margin-top: 4px;
                    }
                }
            }
        }
        .chat-input {
            border-top: 1px solid rgba(251, 146, 60, 0.1);
            padding: 20px 24px;
            display: flex;
            gap: 12px;
            align-items: flex-end;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 252, 248, 0.7) 100%);
            backdrop-filter: blur(10px);
            flex-shrink: 0;
            .input-container {
                flex: 1;
            }
            .input-footer {
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 12px;
                color: #78716c;
                font-weight: 500;
            }
            .send-btn {
                height: 60px;
                width: 60px;
                border-radius: 16px;
                background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%) !important;
                border: none !important;
                box-shadow: 0 6px 20px rgba(251, 146, 60, 0.25);
                transition: all 0.3s ease;
            }
        }
    }
}
</style>
