<template>
    <div class="frontend-layout">
        <div class="navbar-container">
            <div class="brand-section">
                <el-image
                    style="height: 50px; width: 50px"
                    :src="robotLogo"
                    alt="AI Mood"
                    class="brand-logo"
                />
                <h1 class="brand-name">心理健康AI助手</h1>
            </div>
            <div class="nav-section">
                <router-link class="nav-link" to="/">首页</router-link>
                <router-link v-if="isLogin" class="nav-link" to="/consultation">AI咨询</router-link>
                <router-link v-if="isLogin" class="nav-link" to="/emotion-diary"
                    >情绪日记</router-link
                >
                <router-link class="nav-link" to="/knowledge">知识库</router-link>
                <el-button v-if="isLogin" @click="handleLogout" class="logout-btn"
                    >退出登录</el-button
                >
                <router-link v-else-if="!isLogin" class="nav-link" to="/auth/login"
                    >登录</router-link
                >
                <router-link v-else-if="!isLogin" class="nav-link" to="/auth/register">
                    <el-button type="primary">注册</el-button>
                </router-link>
            </div>
        </div>
        <div class="main-content">
            <router-view></router-view>
        </div>
        <div class="footer-container">
            <div class="footer-bottom">
                <div class="copyright">
                    <p>&copy; 2026 心理健康AI助手 版权所有. 保留所有权利。</p>
                </div>
            </div>
        </div>
    </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { adminLogout } from '@/api/admin'

const robotLogo = new URL('@/assets/机器人.png', import.meta.url).href

const isLogin = ref(false)
import { useRouter } from 'vue-router'

const router = useRouter()

const handleLogout = () => {
    adminLogout().then(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        router.push('/auth/login')
    })
}

onMounted(() => {
    isLogin.value = localStorage.getItem('token') !== null
})
</script>
<style lang="scss" scoped>
.frontend-layout {
    background-color: #fff;
    .navbar-container {
        max-width: 1200px;
        height: 100%;
        margin: 0 auto;
        padding: 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        .brand-section {
            display: flex;
            align-items: center;
            .brand-name {
                margin-left: 10px;
                font-size: 24px;
                font-weight: 600;
                color: #333;
            }
        }
        .nav-section {
            display: flex;
            align-items: center;
            gap: 40px;
            .nav-link {
                color: #4b5563;
                font-size: 16px;
                font-weight: 500;
                &:hover {
                    color: #4a90e2;
                }
            }
        }
    }

    .footer-container {
        background: #1f2937;
        color: white;
        padding: 15px 0;
        margin-top: auto;
        .footer-bottom {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 10px;
            text-align: center;
        }
    }
}
</style>
