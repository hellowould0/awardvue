<template>
  <div class="upload-files">
    <input
      ref="fileInput"
      type="file"
      accept="application/pdf"
      style="display: none"
      multiple
      @change="handleFileSelect"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { handleSubmit } from '@/api/award/UploadPdf';

const emit = defineEmits(['result', 'error', 'message']);

const fileInput = ref(null);
const loading = ref(false);

const triggerFileSelect = () => {
  if (!loading.value) {
    fileInput.value?.click();
  }
};

const handleFileSelect = async (event) => {
  const files = Array.from(event.target.files);
  if (files.length === 0) return;

  // 过滤 PDF 文件
  const pdfFiles = files.filter(file => file.type === 'application/pdf');
  if (pdfFiles.length === 0) {
    emit('message', { type: 'error', text: '请上传 PDF 文件！' });
    return;
  }

  loading.value = true;

  try {
    // 并行上传所有 PDF 文件
    const uploadPromises = pdfFiles.map(file => handleSubmit(file, '模版'));
    const results = await Promise.all(uploadPromises);

    // 检查是否全部成功（假设每个 result 都有 code === 200）
    const allSuccess = results.every(res => res.code === 200);
    if (!allSuccess) {
      throw new Error('部分文件上传失败');
    }

    // 提取所有 data
    const allData = results.map(res => res.data).filter(Boolean);
    
    emit('message', { type: 'success', text: `成功上传 ${allData.length} 个文件！` });
    emit('result', { code: 200, data: allData });

  } catch (error) {
    console.error('批量上传失败:', error);
    emit('message', { type: 'error', text: '上传失败，请重试' });
    emit('error', error);
  } finally {
    loading.value = false;
    // 清空 input，确保下次选择相同文件也能触发 change
    if (fileInput.value) {
      fileInput.value.value = '';
    }
  }
};

defineExpose({
  triggerFileSelect,
  loading 
});
</script>