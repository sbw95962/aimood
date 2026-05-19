<template>
    <el-form ref="ruleFormRef" :model="formData">
        <el-row :gutter="24">
            <template v-for="item in formItemAttr" :key="item.prop">
                <el-col v-bind="item.col">
                    <el-form-item :label="item.label" :prop="item.prop">
                        <component
                            v-model="formData[item.prop]"
                            :is="isComp(item.comp)"
                            :placeholder="item.placeholder"
                        >
                            <template v-if="item.comp === 'select'">
                                <el-option label="请选择" value=""></el-option>
                                <el-option
                                    v-for="option in item.options"
                                    :key="option.value"
                                    :label="option.label"
                                    :value="option.value"
                                />
                            </template>
                        </component>
                    </el-form-item>
                </el-col>
            </template>
        </el-row>
        <el-row>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset(ruleFormRef)">重置</el-button>
        </el-row>
    </el-form>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
    formItem: {
        type: Array,
        default: () => []
    }
})

const formItemAttr = computed(() => {
    const { formItem } = props
    formItem.forEach(item => {
        item.col = { xs: 24, sm: 12, md: 8, lg: 6, xl: 6 }
    })
    return formItem
})

const ruleFormRef = ref()
const formData = ref({})
const isComp = comp => {
    return {
        input: 'elInput',
        select: 'elSelect'
    }[comp]
}
const emit = defineEmits(['search', 'reset'])
const handleSearch = () => {
    emit('search', formData.value)
}
const handleReset = formEl => {
    if (!formEl) {
        return
    } else {
        formEl.resetFields()
        emit('search', formData.value)
    }
}
</script>
<style lang="scss" scoped></style>
