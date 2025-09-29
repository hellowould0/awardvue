<template>
  <div class="upload-files">
    <input
      ref="fileInput"
      type="file"
      accept="application/pdf"
      style="display: none"
      @change="handleFileSelect"
    />

    <button
      type="button"
      class="btn btn-primary"
      :disabled="loading"
      @click="triggerFileSelect"
    >
      {{ loading ? '上传中...' : '上传文件' }}
    </button>

    <div v-if="message" class="upload-message">
      {{ message }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { handleSubmit } from '@/api/award/UploadPdf';

const emit = defineEmits(['result', 'error']);

const fileInput = ref(null);
const loading = ref(false);
const message = ref(''); 

// 清空消息
const clearMessage = () => {
  message.value = '';
};

const triggerFileSelect = () => {
  if (!loading.value) {
    clearMessage(); // 上传前清空旧消息
    fileInput.value?.click();
  }
};

const handleFileSelect = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  // 检查文件类型
  if (file.type !== 'application/pdf') {
    message.value = '请上传 PDF 文件！';
    return;
  }

  loading.value = true;
  clearMessage();

  try {
    const result = await handleSubmit(file, '模版');
    message.value = '上传成功！';
    emit('result', result);
  } catch (error) {
    console.error('上传失败:', error);
    message.value = '上传失败，请重试';
    emit('error', error);
  } finally {
    loading.value = false;
    setTimeout(() => {
      if (fileInput.value) {
        fileInput.value.value = '';
      }
    }, 0);
  }
};
</script>