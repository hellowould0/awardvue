<!-- components/Toast.vue -->
<template>
  <div
    v-if="visible"
    class="toast"
    :class="type"
    @click="close"
  >
    {{ message }}
  </div>
</template>

<script setup>
import { watch, onBeforeUnmount } from 'vue'

const props = defineProps({
  message: { type: String, default: '' },
  type: {
    type: String,
    default: 'info',
    validator: (val) => ['success', 'error', 'info'].includes(val)
  },
  duration: { type: Number, default: 5000 }, // 现在会用到它！
  visible: { type: Boolean, default: false }
})

const emit = defineEmits(['update:visible'])

let timer = null

const close = () => {
  clearTimeout(timer)
  emit('update:visible', false)
}

// 监听 visible 变化，启动定时器
watch(() => props.visible, (newVal) => {
  if (newVal) {
    clearTimeout(timer)
    timer = setTimeout(() => {
      close()
    }, props.duration)
  }
})

// 组件卸载前清理定时器
onBeforeUnmount(() => {
  clearTimeout(timer)
})
</script>

<style scoped>
/* 你的样式保持不变 */
.toast {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 12px 20px;
  border-radius: 6px;
  color: white;
  font-size: 14px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  z-index: 10000;
  max-width: 300px;
  word-break: break-word;
  animation: fadeIn 0.3s, fadeOut 0.3s 2.7s;
  cursor: pointer;
}
.toast.success { background-color: #4caf50; }
.toast.error { background-color: #f44336; }
.toast.info { background-color: #2196f3; }

@keyframes fadeIn {
  from { opacity: 0; transform: translateX(100%); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes fadeOut {
  from { opacity: 1; }
  to { opacity: 0; transform: translateX(100%); }
}
</style>