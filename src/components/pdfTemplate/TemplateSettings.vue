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
      <div class="input-with-button">
        <label for="custom-input">证书id：</label>
        <div class="input-button-group">
          <input
            id="custom-input"
            :value="customInput"
            @input="$emit('update:customInput', $event.target.value)"
            type="text"
            class="custom-input"
            placeholder="输入证书id"
          />
          <button
            @click="$emit('query')"
            class="query-button"
            :disabled="!customInput.trim()"
          >
            查询
          </button>
        </div>
      </div>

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
          模板 ID: {{ template.id }}
        </option>
      </select>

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

      <button @click="$emit('generate')" class="action-button generate-button">生成证书</button>
      <button
        v-if="pdfPreviewUrl"
        @click="$emit('download')"
        class="action-button download-button"
      >
        下载 PDF
      </button>
    </div>
  </div>
</template>

<script setup>
import MessageBanner from './MessageBanner.vue';
import FieldInsert from './FieldInsert.vue';

const props = defineProps({
  loading: Boolean,
  error: String,
  message: String,
  messageType: String,
  customInput: String,
  templates: Array,
  selectedTemplateId: [Number, null],
  parsedFields: Array,
  fieldMapping: Object,
  certificateFields: Array,
  certificateData: Object,
  pdfPreviewUrl: String
});

const emit = defineEmits([
  'update:customInput',
  'query',
  'update:selectedTemplateId',
  'update:fieldMapping',
  'generate',
  'download',
  'clear-message'
]);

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

.template-select {
  width: 100%;
  padding: 8px 12px;
  margin-bottom: 20px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 14px;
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
</style>