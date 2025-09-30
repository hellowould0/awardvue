<template>
  <TemplateConfig />
  <!-- 上传组件 -->
  <UploadFiles @result="handleUploadResult" @error="handleUploadError" />

  <!-- 渲染上传成功的文件列表 -->
  <div v-if="uploadedFiles.length > 0" class="uploaded-files">
    <h3>已上传文件：</h3>
    <ul>
      <li v-for="file in uploadedFiles" :key="file.id" class="file-item">
        <strong>文件名：</strong>{{ file.fileName }}<br />
        <strong>上传时间：</strong>{{ formatDate(file.uploadTime) }}<br />
        <a :href="file.url" target="_blank" rel="noopener">查看文件</a>
      </li>
    </ul>
  </div>

  <!-- 错误提示 -->
  <div v-if="errorMessage" class="error-message">
    {{ errorMessage }}
  </div>
</template>

<script setup>
import { ref } from 'vue';
import TemplateConfig from '@/components/pdfTemplate/TemplateConfig.vue';
import UploadFiles from '@/components/UploadFiles.vue';


// 响应式数据：保存上传结果
const uploadedFiles = ref([]);
const errorMessage = ref('');

// 处理上传成功
const handleUploadResult = (response) => {
  // response 是整个接口返回对象：{ code: 200, message: 'success', data: [...] }
  if (response.code === 200 && Array.isArray(response.data)) {
    // 追加到列表（或替换，根据需求）
    uploadedFiles.value = [...uploadedFiles.value, ...response.data];
    errorMessage.value = '';
  } else {
    errorMessage.value = '上传返回格式异常';
  }
};

// 处理上传失败
const handleUploadError = (error) => {
  errorMessage.value = '文件上传失败，请重试';
  console.error('Upload error:', error);
};

// 格式化时间（可选）
const formatDate = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};
</script>
