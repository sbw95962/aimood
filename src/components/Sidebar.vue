<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminStore } from '@/store/admin'
import { computed } from 'vue'
const isCollapse = computed(() => useAdminStore().isCollapse)

const icoUrl = new URL('@/assets/机器人.png', import.meta.url).href

const router = useRouter()

const handleOpen = key => {
    const currentRoute = router.options.routes[0]
    router.push(`${currentRoute.path}/${key}`)
}

const handleClose = key => {
    console.log(key)
}
</script>
<template>
    <el-aside :width="isCollapse ? '64px' : '264px'">
        <el-menu
            :collapse="isCollapse"
            :collapse-transition="false"
            default-active="2"
            @select="handleOpen"
            class="sidebar-menu"
        >
            <div class="brand">
                <el-image
                    style="width: 50px; height: 50px; margin-right: 10px"
                    :src="icoUrl"
                    alt="logo"
                />
                <div v-show="!isCollapse" class="info-card">
                    <h1 class="brand-title">心理健康ai助手</h1>
                    <p class="brand-subtitle">管理后台</p>
                </div>
            </div>
            <el-menu-item
                v-for="item in router.options.routes[0].children"
                :key="item.path"
                :index="item.path"
            >
                <el-icon><component :is="item.meta.icon" /></el-icon>
                <span>{{ item.meta.title }}</span>
            </el-menu-item>
        </el-menu>
    </el-aside>
</template>
<style lang="scss" scoped>
.brand {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
    background-color: #fff;
    border-bottom: 1px solid #e4e7ed;
    .info-card {
        .brand-title {
            font-size: 20px;
            font-weight: bold;
            margin-bottom: 5px;
            color: #1f2937;
        }
        .brand-subtitle {
            font-size: 14px;
            color: #1f2937;
        }
    }
}
.sidebar-menu {
    height: 100%;
}
</style>
