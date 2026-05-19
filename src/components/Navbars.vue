<script setup>
import { ref } from 'vue'
import { useAdminStore } from '@/store/admin'
import { useRouter, useRoute } from 'vue-router'
import { adminLogout } from '@/api/admin'
import { ElMessage, ElMessageBox } from 'element-plus'
const router = useRouter()
const route = useRoute()
const handleCommand = command => {
    console.log(command)
    if (command === 'logout') {
        ElMessageBox.confirm('确定退出登录吗？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        }).then(async () => {
            await adminLogout()
            localStorage.removeItem('token')
            localStorage.removeItem('userInfo')
            ElMessage.success('退出登录成功')
            router.push('/auth/login')
        })
    }
}

const toggleCollapse = () => {
    useAdminStore().toggleCollapse()
}
</script>
<template>
    <div class="navbar">
        <div class="flexbox">
            <el-button @click="toggleCollapse">
                <el-icon><Expand /></el-icon>
            </el-button>
            <p class="page-title">{{ route.meta.title }}</p>
        </div>
        <div class="flexbox">
            <el-dropdown @command="handleCommand">
                <div class="flexbox">
                    <el-avatar
                        src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
                    >
                    </el-avatar>
                    <span class="user-name"> admin </span>
                    <el-icon class="el-icon--right">
                        <arrow-down />
                    </el-icon>
                </div>
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item command="logout">退出登录</el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </div>
    </div>
</template>
<style lang="scss" scoped>
.navbar {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 15px;
    background: white;
    box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
    border-bottom: 1px solid #e4e7ed;
    .flexbox {
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .page-title {
        margin-left: 20px;
        font-size: 26px;
        font-weight: bold;
        color: #1f2937;
    }
}
</style>
