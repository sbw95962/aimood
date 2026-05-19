<script setup>
import { Back } from '@element-plus/icons-vue'
import { ref } from 'vue'
import { login } from '@/api/admin'
import router from '@/router'
import { ElMessage } from 'element-plus'
import { ElForm, ElFormItem, ElInput } from 'element-plus'
const formData = ref({
    username: '',
    password: ''
})

const rules = ref({
    username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
    password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
})

const ruleFormRef = ref(null)

const submitForm = async () => {
    if (!ruleFormRef.value) return

    await ruleFormRef.value.validate((valid, fields) => {
        if (valid) {
            login(formData.value).then(data => {
                if (!data.token) {
                    return console.error('登录失败')
                }
                localStorage.setItem('token', data.token)
                localStorage.setItem('userInfo', JSON.stringify(data.userInfo))
                ElMessage.success('登录成功')
                if (data.userInfo.userType === 2) {
                    router.push('/back/dashboard')
                } else {
                    router.push('/')
                }
            })
        } else {
            console.log('表单验证失败')
        }
    })
}
</script>

<template>
    <div class="container">
        <div class="title">
            <div class="back-home">
                <el-icon>
                    <Back />
                </el-icon>
                <span>返回首页</span>
            </div>
            <div class="title-text">
                <h2>登录</h2>
                <p>登录以继续使用</p>
            </div>
        </div>
        <div class="form-container">
            <el-form label-position="top" ref="ruleFormRef" :model="formData" :rules="rules">
                <el-form-item label="用户名" prop="username">
                    <el-input v-model="formData.username" size="large" placeholder="请输入用户名" />
                </el-form-item>
                <el-form-item label="密码" prop="password">
                    <el-input
                        v-model="formData.password"
                        size="large"
                        show-password
                        type="password"
                        placeholder="请输入密码"
                    />
                </el-form-item>
            </el-form>
            <el-button class="btn" type="primary" size="large" @click="submitForm(ruleFormRef)">
                登录
            </el-button>
            <div class="footer">
                <p>还没有账号？<router-link to="/auth/register">注册账号</router-link></p>
            </div>
        </div>
    </div>
</template>

<style scoped>
.container {
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.title {
    text-align: center;
    margin-bottom: 40px;
}

.back-home {
    display: flex;
    align-items: center;
    gap: 8px;
    color: white;
    margin-bottom: 30px;
    cursor: pointer;
}

.title-text h2 {
    color: white;
    font-size: 32px;
    margin: 0 0 10px 0;
}

.title-text p {
    color: rgba(255, 255, 255, 0.8);
    font-size: 16px;
    margin: 0;
}

.form-container {
    background: white;
    border-radius: 16px;
    padding: 40px;
    width: 100%;
    max-width: 400px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.btn {
    width: 100%;
    margin-top: 20px;
    height: 48px;
    font-size: 16px;
}

.footer {
    text-align: center;
    margin-top: 24px;
    color: #666;
}

.footer a {
    color: #667eea;
    text-decoration: none;
}

.footer a:hover {
    text-decoration: underline;
}
</style>
