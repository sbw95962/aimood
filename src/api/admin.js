// 管理员登录
import request from '@/utils/request'
export function login(data) {
    return request.post('/user/login', data)
}
// 获取知识文章类型
export function categoryTree() {
    return request.get('/knowledge/category/tree')
}
// 获取知识文章列表
export function articlePage(params) {
    return request.get('/knowledge/article/page', { params })
}
// 文件上传
export function uploadFile(file, businessInfo) {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('businessType', 'ARTICLE')
    formData.append('businessId', businessInfo.businessId)
    formData.append('businessField', 'cover')
    return request.post('/file/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}
// 新增知识文章
export function addArticle(data) {
    return request.post('/knowledge/article', data)
}
// 新增知识文章
export function getArticle(id) {
    return request.get(`/knowledge/article/${id}`)
}
// 编辑知识文章
export function updateArticle(id, data) {
    return request.put(`/knowledge/article/${id}`, data)
}
// 文章状态
export function articleStatus(id, data) {
    return request.put(`/knowledge/article/${id}`, data)
}
// 删除知识文章
export function deleteArticle(id) {
    return request.delete(`/knowledge/article/${id}`)
}
// 获取咨询记录列表
export function consultationPage(params) {
    return request.get('/psychological-chat/sessions', { params })
}
// 获取咨询记录详情
export function getDetail(sessionId) {
    return request.get(`/psychological-chat/sessions/${sessionId}/messages`)
}
// 请求情绪日志列表
export function emotionalPage(params) {
    return request.get('/emotion-diary/admin/page', { params })
}
// 删除情绪日志
export function deleteEmotional(id) {
    return request.delete(`/emotion-diary/admin/${id}`)
}
// 获取综合数据分析
export function getAnalysis() {
    return request.get('/data-analytics/overview')
}
// 推出登录
export function adminLogout() {
    return request.post('/user/logout')
}
