<template>
  <!-- 右上角按钮组 -->
  <div class="top-right-actions">
    <button class="action-btn" @click="pdfConfigRef?.openModal()">
      配置模板
    </button>
    <button
      class="action-btn"
      @click="uploadRef?.triggerFileSelect()"
      :disabled="uploadRef?.loading"
    >
      {{ uploadRef?.loading ? '上传中...' : '上传文件' }}
    </button>
  </div>

  <!-- 逻辑组件（无按钮，只提供功能） -->
  <PdfTemplateConfig ref="pdfConfigRef" />
  <UploadFiles
    ref="uploadRef"
    @result="handleUploadResult"
    @error="handleUploadError"
    @message="handleUploadMessage"
  />

  <!-- 已上传文件列表等其他内容 -->
  <div v-if="uploadedFiles.length > 0" class="uploaded-files">
    <ul>
      <li v-for="file in uploadedFiles" :key="file.id">
        <strong>已上传文件：</strong>{{ file.fileName }}<br />
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import PdfTemplateConfig from '@/components/pdfTemplate/TemplateConfig.vue';
import UploadFiles from '@/components/uploadAttachment/UploadFiles.vue';

const pdfConfigRef = ref(null);
const uploadRef = ref(null);

const uploadedFiles = ref([]);
let uploadedFilesTimer = null; 

const uploadMessage = ref('');
const uploadMessageType = ref(''); 

let messageTimer = null;
const clearUploadMessage = () => {
  uploadMessage.value = '';
  uploadMessageType.value = '';
  if (messageTimer) clearTimeout(messageTimer);
};

const handleUploadMessage = ({ type, text }) => {
  clearUploadMessage(); 
  uploadMessage.value = text;
  uploadMessageType.value = type;

  if (type !== 'loading') {
    messageTimer = setTimeout(clearUploadMessage, 3000);
  }
};

const handleUploadResult = (response) => {
  const flatFiles = response.data.flat();
  if (response.code === 200 && Array.isArray(flatFiles)) {
    if (uploadedFilesTimer) {
      clearTimeout(uploadedFilesTimer);
    }
    uploadedFiles.value = flatFiles.map(file => ({
      id: file.id || Date.now() + Math.random(), 
      fileName: file.fileName,
    }));
    uploadedFilesTimer = setTimeout(() => {
      uploadedFiles.value = [];
      uploadedFilesTimer = null;
    }, 3000);
    const names = flatFiles.map(f => f.fileName);
    const displayNames = names.length > 3 
      ? names.slice(0, 3).join('、') + ` 等 ${names.length} 个文件`
      : names.join('、');
    handleUploadMessage({ 
      type: 'success', 
      text: `上传成功：${displayNames}` 
    });
  } else {
    handleUploadMessage({ type: 'error', text: '上传返回格式异常' });
  }
};

const handleUploadError = (error) => {
  console.error('Upload error:', error);
  const msg = error?.message || '未知错误';
  handleUploadMessage({ type: 'error', text: `上传失败，请重试：${msg}` });
};
</script>

<style scoped>
.top-right-actions {
  position: fixed;
  top: 16px;
  right: 16px;
  display: flex;
  gap: 12px;
  z-index: 1000;
}

.action-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  background-color: #409eff;
  color: white;
  cursor: pointer;
  font-size: 14px;
  /* 添加过渡动画，让下沉更平滑 */
  transition: transform 0.1s ease, background-color 0.15s ease;
  /* 可选：加一点阴影提升立体感 */
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

/* 按下时下沉 1px */
.action-btn:active {
  transform: translateY(1px);
  /* 可选：背景色稍暗，增强反馈 */
  background-color: #3a8fe5;
  /* 可选：减弱阴影，模拟“压下去” */
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
}

.action-btn:hover:not(:disabled) {
  background-color: #54a3ff;
}

.action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none; /* 禁用状态下不响应按下效果 */
}

.upload-message {
  margin-top: 16px;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  text-align: center;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.upload-message--success {
  background-color: #f0f9eb;
  color: #67c23a;
  border: 1px solid #c2e7b0;
}

.upload-message--error {
  background-color: #fef0f0;
  color: #f56c6c;
  border: 1px solid #fbc4c4;
}
</style>