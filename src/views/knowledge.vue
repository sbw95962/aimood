<script setup>
import { ref, onMounted } from 'vue'
import { categoryTree, articlePage, getArticle, articleStatus, deleteArticle } from '@/api/admin'
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/TableSearch.vue'
import ArticleDialog from '@/components/ArticleDialog.vue'
import { ElMessageBox, ElMessage } from 'element-plus'
const formItem = [
    {
        comp: 'input',
        prop: 'title',
        label: '标题',
        placeholder: '请输入标题'
    },
    {
        comp: 'select',
        prop: 'type',
        label: '类型',
        placeholder: '请选择类型'
    },
    {
        comp: 'select',
        prop: 'status',
        label: '状态',
        placeholder: '请选择状态',
        options: [
            {
                label: '草稿',
                value: 0
            },
            {
                label: '已发布',
                value: 1
            },
            {
                label: '已下线',
                value: 2
            }
        ]
    }
]
// 分页参数
const pagination = ref({
    currentPage: 1,
    size: 10,
    total: 0
})
const handleSearch = async formData => {
    const params = {
        ...pagination.value,
        ...formData
    }
    const { records, total } = await articlePage(params)
    // console.log(records)
    tableData.value = records
    pagination.value.total = total
}
const handleChange = page => {
    pagination.value.currentPage = page
    handleSearch()
}
// 分类映射
const categoryMap = ref({})
// 分类列表
const categoryList = ref([])
// 知识文章列表
const tableData = ref([])
// 详情弹窗是否显示 新增和编辑
const dialogVisible = ref(false)
// 提交成功后刷新列表
const handleSubmit = () => {
    dialogVisible.value = false
    handleSearch()
}
// 编辑文章
const currentArticle = ref({})
const handleEdit = row => {
    if (!row.id) {
        currentArticle.value = {}
        dialogVisible.value = true
        return
    }
    getArticle(row.id).then(res => {
        currentArticle.value = res
        dialogVisible.value = true
    })
}
// 发布文章
const handlePublish = row => {
    ElMessageBox.confirm('确定发布吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(() => {
        articleStatus(row.id, { status: 1 }).then(res => {
            ElMessage.success('发布成功')
            handleSearch()
        })
    })
}
// 下线文章
const handleUnpublish = row => {
    ElMessageBox.confirm('确定下线吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(() => {
        articleStatus(row.id, { status: 2 }).then(res => {
            ElMessage.success('下线成功')
            handleSearch()
        })
    })
}
// 删除文章
const handleDelete = row => {
    ElMessageBox.confirm('确定删除吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(() => {
        deleteArticle(row.id).then(res => {
            ElMessage.success('删除成功')
            handleSearch()
        })
    })
}
onMounted(async () => {
    const data = await categoryTree()

    categoryList.value = data.map(item => {
        categoryMap[item.id] = item.categoryName
        return {
            label: item.categoryName,
            value: item.id
        }
    })
    formItem[1].options = categoryList.value
    handleSearch()
})
</script>
<template>
    <div>
        <PageHead title="知识文章">
            <template #buttons>
                <el-button type="primary" @click="handleEdit({})">新增</el-button>
            </template>
        </PageHead>
        <TableSearch :formItem="formItem" @search="handleSearch" />
        <el-table :data="tableData" width="100%" margin-top="25px">
            <el-table-column label="文章标题" fixed="left">
                <template #default="scope">
                    <div style="display: flex; align-items: center">
                        <el-icon><timer /></el-icon>
                        <span>{{ scope.row.title }}</span>
                    </div>
                </template>
            </el-table-column>
            <el-table-column label="分类" width="200">
                <template #default="scope">
                    <div style="display: flex; align-items: center">
                        <el-icon><timer /></el-icon>
                        <span>{{ scope.row.categoryName }}</span>
                    </div>
                </template>
            </el-table-column>
            <el-table-column prop="authorName" label="作者" width="150" />
            <el-table-column prop="readCount" label="阅读量" width="150" />
            <el-table-column prop="updatedAt" label="发布时间" width="150" />
            <el-table-column label="操作" width="240" fixed="right">
                <template #default="scope">
                    <el-button @click="handleEdit(scope.row)" text type="primary">编辑</el-button>
                    <el-button
                        @click="handlePublish(scope.row)"
                        v-if="scope.row.status === 0 || scope.row.status === 2"
                        text
                        type="success"
                        >发布</el-button
                    >
                    <el-button
                        @click="handleUnpublish(scope.row)"
                        v-if="scope.row.status === 1"
                        text
                        type="warning"
                        >下线</el-button
                    >
                    <el-button @click="handleDelete(scope.row)" text type="danger">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination
            style="margin-top: 20px"
            layout="prev, pager, next"
            :total="pagination.total"
            :page-size="pagination.size"
            @change="handleChange"
        />
        <ArticleDialog
            v-model:modelValue="dialogVisible"
            :categoryList="categoryList"
            @success="handleSubmit"
            :article="currentArticle"
        />
    </div>
</template>
