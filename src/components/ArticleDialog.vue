<script setup>
import { ref, computed, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { uploadFile, addArticle, updateArticle } from '@/api/admin'
import { fileBaseUrl } from '@/config/index.js'
import RichTextEditor from '@/components/RichTextEditor.vue'
// const visible = ref(false)

const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    },
    categoryList: {
        type: Array,
        default: () => []
    },
    article: {
        type: Object,
        default: null
    }
})
// const handleClose = () => {
//     visible.value = false
// }
const emit = defineEmits(['update:modelValue', 'success'])

const dialogVisible = computed({
    get() {
        return props.modelValue
    },
    set(val) {
        emit('update:modelValue', val)
    }
})

const formData = ref({
    title: '',
    content: '',
    coverImage: '',
    categoryId: 1,
    summary: '',
    tags: '',
    id: ''
})
const rules = ref({
    title: [
        { required: true, message: '请输入文章标题', trigger: 'blur' },
        { max: 200, message: '文章标题最多200个字符', trigger: 'blur' }
    ],
    categoryId: [{ required: true, message: '请选择文章分类', trigger: 'change' }],
    content: [{ required: true, message: '请输入文章内容', trigger: 'blur' }]
})
const formRef = ref(null)
const commonTags = [
    '情绪管理',
    '焦虑',
    '抑郁',
    '压力',
    '睡眠',

    '冥想',
    '正念',
    '放松',
    '心理健康',
    '自我成长',

    '人际关系',
    '工作压力',
    '学习方法',
    '生活技巧'
]
const isEdit = computed(() => !!props.article?.id)
// 上传封面图片前的校验
const beforeUpload = file => {
    // 校验文件大小
    if (file.size > 1024 * 1024 * 2) {
        ElMessage.error('图片大小不能超过2MB')
        return false
    }
    // 校验文件类型
    if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
        ElMessage.error('请上传jpg或png格式的图片')
        return false
    }
    return true
}

const businessId = ref()
const handleUploadCover = async ({ file }) => {
    const businessId = crypto.randomUUID()
    try {
        const imgRes = await uploadFile(file, {
            businessId: businessId
        })
        console.log('上传结果:', imgRes)
        imgUrl.value = fileBaseUrl + imgRes.filePath
        formData.value.coverImage = imgRes.filePath
        ElMessage.success('上传成功')
    } catch (error) {
        console.error('上传失败:', error)
        ElMessage.error('上传失败')
    }
}
const imgUrl = ref()
// 删除封面图片
const handleRemove = () => {
    imgUrl.value = ''
    formData.value.coverImage = ''
}
// 文章内容改变时触发
const handleChange = data => {
    formData.value.content = data.html
}
const editorInstance = ref(null)
// 富文本编辑器创建时触发
const handleEditorCreated = editor => {
    editorInstance.value = editor
    // 编辑
    if (formData.value.content && editor) {
        nextTick(() => {
            editor.setHtml(formData.value.content)
        })
    }
}
// 提交文章
const loading = ref(false)
const handleSubmit = async () => {
    if (!formRef.value) return

    try {
        await formRef.value.validate()
        loading.value = true

        const submitData = {
            ...formData.value,
            tags: formData.value.tagArray ? formData.value.tagArray.join(',') : ''
        }
        delete submitData.tagArray
        if (!isEdit.value) {
            submitData.id = businessId.value
            const result = await addArticle(submitData)
            console.log('提交结果:', result)
            loading.value = false
            ElMessage.success('发布成功')
            emit('success')
            emit('update:modelValue', false)
        } else {
            const result = await updateArticle(submitData.id, submitData)
            console.log('提交结果:', result)
            loading.value = false
            ElMessage.success('更新成功')
            emit('success')
            emit('update:modelValue', false)
        }
    } catch (error) {
        loading.value = false
        console.error('提交失败:', error)
        ElMessage.error('提交失败')
    }
}
// 监听编辑数据
watch(
    () => props.article,
    newVal => {
        if (newVal && newVal.id) {
            nextTick(() => {
                Object.assign(formData.value, newVal)
                businessId.value = newVal.id
                if (newVal.coverImage) {
                    imgUrl.value = fileBaseUrl + newVal.coverImage
                }
            })
        }
    }
)
// 关闭弹窗
const handleClose = () => {
    // 重置表单
    formRef.value.resetFields()
    // 重制id
    businessId.value = null
    // 重置标签
    formData.value.tagArray = []
    // 重置封面图片
    handleRemove()
    emit('update:modelValue', false)
}
</script>

<template>
    <el-dialog :title="isEdit ? '编辑文章' : '新增文章'" v-model="dialogVisible" width="50%">
        <el-form :model="formData" :rules="rules" ref="formRef" label-width="120px">
            <el-form-item label="文章标题" prop="title">
                <el-input
                    v-model="formData.title"
                    placeholder="请输入文章标题"
                    maxlength="200"
                    show-word-limit
                />
            </el-form-item>
            <el-form-item label="文章分类" prop="categoryId">
                <el-select v-model="formData.categoryId" placeholder="请选择文章分类">
                    <el-option
                        v-for="item in props.categoryList"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                    />
                </el-select>
            </el-form-item>
            <el-form-item label="文章摘要" prop="summary">
                <el-input
                    type="textarea"
                    v-model="formData.summary"
                    placeholder="请输入文章摘要"
                    maxlength="200"
                    show-word-limit
                    :rows="4"
                />
            </el-form-item>
            <el-form-item label="文章标签" prop="tags">
                <el-select
                    v-model="formData.tagArray"
                    placeholder="请输入文章标签"
                    multiple
                    filterable
                    allow-create
                    style="width: 100%"
                >
                    <el-option v-for="item in commonTags" :key="item" :label="item" :value="item" />
                </el-select>
            </el-form-item>
            <el-form-item label="封面图片">
                <div class="cover-upload">
                    <el-upload
                        class="avatar-uploader"
                        :before-upload="beforeUpload"
                        :http-request="handleUploadCover"
                        accept="image/*"
                        :show-file-list="false"
                    >
                        <div v-if="!imgUrl" class="cover-placeholder">
                            <p>点击上传封面图片</p>
                        </div>
                        <img v-else :src="imgUrl" alt="封面图片" class="cover-image" />
                    </el-upload>
                    <el-button v-if="imgUrl" size="small" @click="handleRemove"
                        >删除封面图片</el-button
                    >
                </div>
            </el-form-item>
            <el-form-item label="文章内容" prop="content">
                <RichTextEditor
                    v-model="formData.content"
                    :max-char-count="1000"
                    @change="handleChange"
                    @created="handleEditorCreated"
                    height="400px"
                />
            </el-form-item>
        </el-form>
        <template #footer>
            <el-button type="primary" :loading="loading" @click="handleSubmit">
                {{ isEdit ? '更新' : '确定' }}
            </el-button>
            <el-button @click="handleClose">取消</el-button>
        </template>
    </el-dialog>
</template>
<style lang="scss" scoped>
.cover-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 200px;
    height: 100px;
    border: 1px dashed #ccc;
    border-radius: 8px;
    color: #ccc;
    background-color: #f5f5f5;
    flex-direction: column;
    cursor: pointer;
}
.cover-image {
    width: 200px;
    height: 100px;
    object-fit: cover;
    border-radius: 8px;
}
</style>
