// import axios from 'axios'
// import { ElMessage } from 'element-plus'

// const service = axios.create({
//     baseURL: '/api',
//     timeout: 5000
// })

// service.interceptors.request.use(
//     config => {
//         const token = localStorage.getItem('token')
//         if (token) {
//             config.headers['token'] = token
//         }
//         return config
//     },
//     error => {
//         return Promise.reject(error)
//     }
// )

// service.interceptors.response.use(
//     response => {
//         const { data, config } = response
//         if (data.code === 200) {
//             return data.data
//         } else {
//             if (data.code === -1) {
//                 if (!config.url?.includes('/login')) {
//                     ElMessage.error(data.msg || '登录guoqi')
//                     localStorage.removeItem('token')
//                     localStorage.removeItem('userInfo')
//                     window.location.href = '/auth/login'
//                 }
//             } else {
//                 ElMessage.error(data.msg || '登录失败')
//                 return Promise.reject('wangluo失败')
//             }
//         }
//         return response
//     },
//     error => {
//         return Promise.reject(error)
//     }
// )
// export default service
import axios from 'axios'
import { ElMessage } from 'element-plus'

const service = axios.create({
    baseURL: '/api',
    timeout: 5000
})

service.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token')
        console.log('请求:', config.url, 'Token存在:', !!token)
        if (token) {
            config.headers['token'] = token
        }
        return config
    },
    error => {
        console.error('请求错误:', error)
        return Promise.reject(error)
    }
)

service.interceptors.response.use(
    response => {
        const { data } = response

        console.log('API响应:', response.config.url, data)

        // 使用 == 宽松比较，兼容字符串和数字
        if (data.code == 200) {
            // 直接返回 data.data，包含 token 和 userInfo
            return data.data
        }

        // 处理 token 过期（根据你的后端返回调整）
        if (data.code == -1 || data.code == 401) {
            ElMessage.error(data.msg || data.message || '登录已过期，请重新登录')
            localStorage.removeItem('token')
            localStorage.removeItem('userInfo')
            // 使用 router.push 更好，但如果这里无法访问 router，可以用 location
            window.location.href = '/auth/login'
            return Promise.reject(data.msg)
        }

        // 其他业务错误
        const errorMsg = data.msg || data.message || '请求失败'
        ElMessage.error(errorMsg)
        return Promise.reject(errorMsg)
    },
    error => {
        console.error('网络错误:', error)
        ElMessage.error(error.message || '网络连接失败')
        return Promise.reject(error)
    }
)

export default service
