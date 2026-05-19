<script setup>
defineProps({
    title: {
        type: String,
        default: ''
    }
})
</script>
<template>
    <div class="page-head">
        <p class="page-title">{{ title }}</p>
        <div class="action-btn">
            <slot name="buttons"></slot>
        </div>
    </div>
</template>
<style lang="scss" scoped>
.page-head {
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .page-title {
        font-size: 24px;
        color: #1f2937;
    }
}
</style>
