<!-- src/components/PdfTemplateConfig/MessageBanner.vue -->
<template>
  <div :class="['message-box', type]">
    {{ message }}
    <button class="message-close" @click="$emit('close')">&times;</button>
  </div>
</template>

<script setup>
defineProps({
  message: String,
  type: {
    type: String,
    validator: (val) => ['success', 'error', ''].includes(val),
    default: ''
  }
});
defineEmits(['close']);
</script>

<style scoped>
.message-box {
  position: relative;
  padding: 10px 16px;
  margin-bottom: 16px;
  border-radius: 6px;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.message-box.success {
  background-color: #f0f9eb;
  border: 1px solid #e1f3d8;
  color: #3a8658;
}
.message-box.error {
  background-color: #fef0f0;
  border: 1px solid #fde2e2;
  color: #e53935;
}
.message-close {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: inherit;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.message-close:hover {
  opacity: 0.7;
}
</style>