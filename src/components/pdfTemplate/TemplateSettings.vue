<!-- src/components/PdfTemplateConfig/TemplateConfigSection.vue -->
<template>
  <div class="config-section">
    <h3>模板参数配置</h3>
    <MessageBanner
      v-if="message"
      :message="message"
      :type="messageType"
      @close="$emit('clear-message')"
    />

    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="error" class="error">{{ error }}</div>
    <div v-else>
      <div class="template-select-wrapper">
        <label for="template-select">选择模板：</label>
        <select
          id="template-select"
          :value="selectedTemplateId"
          @change="$emit('update:selectedTemplateId', $event.target.value ? Number($event.target.value) : null)"
          class="template-select"
        >
          <option value="">-- 请选择模板 --</option>
          <option
            v-for="template in templates"
            :key="template.id"
            :value="template.id"
          >
            模板: {{ template.templateName }}
          </option>
        </select>
        <button
          class="action-btn upload-template-btn"
          @click="uploadRef?.triggerFileSelect()"
          :disabled="uploadRef?.loading"
        >
          {{ uploadRef?.loading ? '上传中...' : '上传模版' }}
        </button>
      </div>

      <div v-if="uploadMessage" class="upload-message" :class="uploadMessageClass">
        {{ uploadMessage }}
      </div>

      <div v-if="selectedTemplateId && parsedFields.length > 0" class="field-mapping-section">
        <h4>字段映射配置</h4>
        <div v-for="placeholder in parsedFields" :key="placeholder" class="mapping-row">
          <label>{{ placeholder }}:</label>
          <textarea
            :value="fieldMapping[placeholder] || ''"
            @input="$emit('update:fieldMapping', { ...fieldMapping, [placeholder]: $event.target.value })"
            class="field-textarea"
            placeholder="可输入文本，或点击下方按钮插入字段"
          ></textarea>
          <FieldInsert
            :placeholder="placeholder"
            :certificate-fields="certificateFields"
            :certificate-data="certificateData"
            @select="handleInsertField"
          />
        </div>
      </div>
      <div v-else class="hint">
        请选择一个模板以查看详细信息
      </div>

     <input
        v-model="customInput"
        type="text"
        placeholder="为配置的模版命名"
        class="custom-input"
      />

      <button 
        @click="$emit('generate')" 
        class="action-button generate-button"
        :disabled="!canGenerate"
      >
        生成预览证书
      </button>

      <button
        v-if="pdfPreviewUrl"
        @click="$emit('download')"
        class="action-button download-button"
      >
        保存配置
      </button>
    </div>
  </div>
  <UploadFiles
    ref="uploadRef"
    @result="handleUploadResult"
    @error="handleUploadError"
    @message="handleUploadMessage"
  />
</template>

<script setup>
import { computed, ref } from 'vue';
import MessageBanner from './MessageBanner.vue';
import FieldInsert from './FieldInsert.vue';
import UploadFiles from '@/components/uploadAttachment/UploadFiles.vue';

const props = defineProps({
  uploading: Boolean,
  loading: Boolean,
  error: String,
  message: String,
  messageType: String,
  templates: Array,
  selectedTemplateId: [Number, null],
  parsedFields: Array,
  fieldMapping: Object,
  certificateFields: Array,
  certificateData: Object,
  pdfPreviewUrl: String,
  customName: String
});

const emit = defineEmits([
  'query',
  'update:selectedTemplateId',
  'update:fieldMapping',
  'generate',
  'download',
  'clear-message',
  'update:modelValue',
  'update:customName',
  'upload-success'
]);

const uploadRef = ref(null);
const uploadMessage = ref('');

const handleUploadResult = (response) => {
  const flatFiles = response.data?.flat?.() || [];
  if (response.code === 200 && Array.isArray(flatFiles)) {
    const names = flatFiles.map(f => f.fileName);
    const displayNames = names.length > 3 
      ? names.slice(0, 3).join('、') + ` 等 ${names.length} 个文件`
      : names.join('、');
    uploadMessage.value = `上传成功：${displayNames}`;
    emit('upload-success', );
  } else {
    uploadMessage.value = '上传格式异常';
  }
};

const handleUploadError = (error) => {
  uploadMessage.value = error || '上传失败，请重试';
};

const handleUploadMessage = ({ text }) => {
  uploadMessage.value = text;
};

const customInput = computed({
  get() {
    return props.customName || '';
  },
  set(value) {
    emit('update:customName', value);
  }
});

const canGenerate = computed(() => {
  if (props.selectedTemplateId == null) return false;
  for (const field of props.parsedFields) {
    const value = props.fieldMapping[field] || '';
    if (value.trim() === '') return false;
  }
  if (!props.customName || props.customName.trim() === '') {
    return false;
  }

  return true;
});


const handleInsertField = (placeholder, field) => {
  const fieldTag = `{{${field}}}`;
  const current = props.fieldMapping[placeholder] || '';
  emit('update:fieldMapping', { ...props.fieldMapping, [placeholder]: current + fieldTag });
};
</script>

<style scoped>
.config-section {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

h3 {
  margin-top: 0;
  margin-bottom: 16px;
  color: #333;
}

.input-with-button {
  margin-bottom: 16px;
}
.input-with-button label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
  color: #333;
}
.input-button-group {
  display: flex;
  gap: 8px;
  align-items: stretch;
}
.custom-input,
.query-button {
  height: 36px;
  box-sizing: border-box;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 6px;
}
.custom-input {
  flex: 1;
  padding: 0 12px;
  outline: none;
}
.query-button {
  padding: 0 16px;
  background-color: #1890ff;
  color: white;
  border: 1px solid #1890ff;
  cursor: pointer;
  white-space: nowrap;
}
.query-button:hover:not(:disabled) {
  background-color: #40a9ff;
  border-color: #40a9ff;
}
.query-button:disabled {
  background-color: #bfbfbf;
  border-color: #bfbfbf;
  cursor: not-allowed;
}

.hint {
  color: #888;
  font-style: italic;
  margin-top: 20px;
}

.field-mapping-section {
  margin-top: 16px;
  padding: 16px;
  border: 1px solid #eee;
  border-radius: 8px;
  background-color: #fcfcfc;
}

.mapping-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
  gap: 12px;
}
.mapping-row label {
  min-width: 120px;
  font-weight: normal;
  white-space: nowrap;
  flex-shrink: 0;
}
.field-textarea {
  flex: 1;
  min-height: 60px;
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 14px;
  resize: vertical;
}

.action-button {
  padding: 10px 20px;
  font-size: 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  box-sizing: border-box;
  transition: all 0.15s ease;
  font-weight: 500;
  width: 100%;
  margin-top: 12px;
}
.generate-button {
  background-color: #28a745;
}
.download-button {
  background-color: #4caf50;
}
.action-button:hover:not(:disabled) {
  filter: brightness(1.1);
  transform: translateY(-1px);
}
.action-button:active:not(:disabled) {
  transform: scale(0.98);
  filter: brightness(0.95);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
.action-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
}

.loading,
.error {
  color: #666;
  font-style: italic;
}
.error {
  color: #e53935;
}

.template-select-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.template-select-wrapper label {
  white-space: nowrap;
  flex-shrink: 0;
}

/* 共享基础样式 */
.template-select,
.upload-template-btn {
  height: 36px;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 6px;
  box-sizing: border-box;
  outline: none;
}

/* 选择框：占 70% */
.template-select {
  flex: 7;           /* 关键：占据 7 份 */
  min-width: 0;      /* 防止内容撑破 flex 布局 */
  padding: 0 32px 0 12px; /* 左 12px，右 32px 给箭头留空间 */
  background-color: white;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2'%3e%3cpath d='m6 9 6 6 6-6'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 8px center;
  background-size: 16px;
}

/* 按钮：占 30% */
.upload-template-btn {
  flex: 3;           /* 关键：占据 3 份 */
  min-width: 90px;
  padding: 0 12px;
  background-color: #f5f5f5;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-template-btn:hover:not(:disabled) {
  background-color: #e0e0e0;
}

.upload-template-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.upload-message {
  margin-top: 8px;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.4;
}

.upload-message.success {
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
  color: #52c41a;
}

.upload-message.error {
  background-color: #fff2f0;
  border: 1px solid #ffccc7;
  color: #ff4d4f;
}
</style>