import request from '@/utils/request'

export const register = data => {
    return request.post('/user/add', data)
}
// 创建新对话
export const createConversation = data => {
    return request.post('/psychological-chat/session/start', data)
}
// 分页查询咨询对话
export const getSessionList = params => {
    return request.get('/psychological-chat/sessions', { params })
}
// 删除咨询对话
export const deleteSession = sessionId => {
    return request.delete(`/psychological-chat/sessions/${sessionId}`)
}
// 查询咨询对话消息
export const getSessionMessages = sessionId => {
    return request.get(`/psychological-chat/sessions/${sessionId}/messages`)
}
// 获取情绪分析
export const getEmotionAnalysis = sessionId => {
    return request.get(`/psychological-chat/session/${sessionId}/emotion`)
}
// 创建情绪日记
export const createEmotionDiary = data => {
    return request.post('/emotion-diary', data)
}
// 查询知识文章
export const getKnowledgeList = params => {
    return request.get('/knowledge/article/page', { params })
}
// 获取知识文章详情
export const getKnowledgeDetail = id => {
    return request.get(`/knowledge/article/${id}`)
}
