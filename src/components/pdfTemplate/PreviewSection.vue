<!-- src/components/PdfTemplateConfig/PdfPreviewSection.vue -->
<template>
  <div class="preview-section">
    <h3>PDF 预览</h3>
    <div class="pdf-preview-container">
      <iframe
        v-if="pdfPreviewUrl"
        :src="pdfPreviewUrl"
        class="pdf-iframe"
        title="PDF 预览"
      ></iframe>
      <div v-else class="pdf-preview-placeholder">
        <p>点击“生成证书”后预览 PDF</p>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  pdfPreviewUrl: {
    type: String,
    default: ''
  }
});
</script>

<style scoped>
.preview-section {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  border-right: 1px solid #eee;
}

h3 {
  margin-top: 0;
  margin-bottom: 16px;
  color: #333;
}

.pdf-preview-placeholder {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fafafa;
  border: 1px dashed #ddd;
  border-radius: 8px;
  flex-direction: column;
  gap: 10px;
  color: #888;
}

.pdf-preview-container {
  height: calc(100% - 40px);
}

.pdf-iframe {
  width: 100%;
  height: 100%;
  border: none;
  border-radius: 8px;
}
</style>