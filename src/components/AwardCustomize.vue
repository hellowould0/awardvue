<template>
  <div class="pdf-config-wrapper">
    <!-- 触发按钮 -->
    <button @click="openModal" class="toggle-button">
      配置 PDF 模板
    </button>

    <!-- 使用 Teleport 将模态框挂载到 body -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="isModalOpen" class="modal-overlay" @click="closeModal">
          <div class="modal-content" @click.stop>
            <div class="modal-header">
              <h2>PDF 模板配置</h2>
              <button class="close-btn" @click="closeModal">&times;</button>
            </div>
            <div class="modal-body">
              <!-- 左侧：PDF 预览 -->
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

              <!-- 右侧：配置菜单 -->
              <div class="config-section">
                <h3>模板参数配置</h3>
                <div v-if="message" :class="['message-box', messageType]">
                    {{ message }}
                    <button class="message-close" @click="clearMessage">&times;</button>
                </div>

                <!-- 加载状态 -->
                <div v-if="loading" class="loading">加载中...</div>

                <!-- 错误信息 -->
                <div v-else-if="error" class="error">{{ error }}</div>

                <!-- 模板选择器 + 详情展示 -->
                <div v-else>
                  <div class="input-with-button">
                    <label for="custom-input">证书id：</label>
                    <div class="input-button-group">
                        <input
                        id="custom-input"
                        v-model="customInput"
                        type="text"
                        class="custom-input"
                        placeholder="输入证书id"
                        />
                        <button @click="fetchCertificateData" class="query-button" :disabled="!customInput.trim()">
                        查询
                        </button>
                    </div>
                  </div>
                <label for="template-select">选择模板：</label>
                <select
                    id="template-select"
                    v-model="selectedTemplateId"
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

                <!-- 选中后的详情 -->
                <div v-if="selectedTemplateId && Object.keys(fieldMapping).length > 0" class="field-mapping-section">
                  <h4>字段映射配置</h4>
                  <div v-for="placeholder in parsedFields" :key="placeholder" class="mapping-row">
                    <label>{{ placeholder }}:</label>
                    
                    <!-- 组合输入框 -->
                    <textarea
                      v-model="fieldMapping[placeholder]"
                      class="field-textarea"
                      placeholder="可输入文本，或点击下方按钮插入字段"
                    ></textarea>

                    <!-- 插入字段下拉 -->
                    <div class="insert-field-wrapper">
                      <button 
                        @click="toggleInsertField(placeholder)"
                        class="insert-field-btn"
                      >
                        插入字段
                      </button>
                      
                      <!-- 下拉菜单（仅当当前 placeholder 被激活时显示） -->
                      <div v-if="insertingForPlaceholder === placeholder" class="field-dropdown">
                        <div 
                          v-for="field in certificateFields" 
                          :key="field"
                          @click="insertFieldTo(placeholder, field)"
                          class="field-option"
                        >
                          {{ field }}: {{ certificateData[field] }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div v-else class="hint">
                    请选择一个模板以查看详细信息
                </div>
                <button @click="generate" class="action-button generate-button">生成证书</button>
                <button
                  v-if="pdfPreviewUrl"
                  @click="downloadPdf"
                  class="action-button download-button"
                  :disabled="!pdfPreviewUrl"
                >
                  下载 PDF
                </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { beforeCustomize, fetchAwardDetails, generateCertificate } from '@/api/award/AwardCustomize';

const isModalOpen = ref(false);
const templates = ref([]);
const selectedTemplateId = ref(null); 
const loading = ref(false);
const error = ref(null);
const isOpening = ref(false);
const customInput = ref('');
const message = ref('');
const messageType = ref('');
const certificateFields = ref([]); // 例如: ['studentName', 'awardTitle', 'issueDate']
const certificateData = ref({}); // ←← 新增：保存完整的 data 对象
const fieldMapping = ref({});
const customTexts = ref({}); // 用于存储每个占位符的自定义文本
const pdfPreviewUrl = ref(''); // ←← 必须声明！
const insertingForPlaceholder = ref(null); // 当前正在操作的 placeholder

// 计算属性：根据 selectedTemplateId 获取完整模板对象
const selectedTemplate = computed(() => {
  return templates.value.find(t => t.id === selectedTemplateId.value) || null;
});

// 计算属性：解析选中模板的 fields
const parsedFields = computed(() => {
  if (!selectedTemplate.value) return [];
  try {
    const parsed = JSON.parse(selectedTemplate.value.fields);
    let fields = Array.isArray(parsed.fields) ? parsed.fields : [];
    // 去掉 {{}} 包裹，只保留字段名
    return fields.map(f => f.replace(/{{\s*|\s*}}/g, ''));
  } catch (e) {
    console.warn('字段解析失败:', e);
    return [];
  }
});

// 打开模态框并加载数据
const openModal = async () => {
  if (isOpening.value) return;
  isOpening.value = true;
  loading.value = true;
  error.value = null;
  templates.value = [];
  selectedTemplateId.value = null; // 重置选择

  try {
    const response = await beforeCustomize();
    if (response?.code === 200 && Array.isArray(response.data)) {
      templates.value = response.data;
    } else {
      error.value = '返回数据格式异常';
    }
  } catch (err) {
    console.error('获取模板失败:', err);
    error.value = err.message || '加载失败';
  } finally {
    loading.value = false;
    isModalOpen.value = true;
    isOpening.value = false;
  }
};

const fetchCertificateData = async () => {
  const certId = customInput.value.trim();
  console.log('查询证书，ID:', certId);
  if (!certId) return;
  loading.value = true;
  error.value = null;
  try {
    // 调用真实 API（请确保你已定义 getCertificateById）
    const response = await fetchAwardDetails(certId);

    if (response?.code !== 200 || !response.data) {
      throw new Error(response?.message || '证书数据无效');
    }

    // ✅ 关键：保存完整数据对象
    certificateData.value = response.data; // ←← 新增的 ref

    // ✅ 提取字段名数组
    const actualFields = Object.keys(response.data); // ←← 这行必须保留！
    certificateFields.value = actualFields;

    // 初始化映射
    const placeholders = parsedFields.value;
    const initMap = {};
    const initCustom = {};
    placeholders.forEach(p => {
      initMap[p] = '';
      initCustom[p] = '';
    });
    fieldMapping.value = initMap;
    customTexts.value = initCustom;

    showMessage(`证书数据已加载（ID: ${certId}），可用字段: ${actualFields.join(', ')}`, 'success');
  } catch (err) {
    console.error('查询证书失败:', err);
    error.value = err.message || '查询失败，请检查证书 ID';
    showMessage('查询失败：' + error.value, 'error');
    certificateFields.value = [];
    certificateData.value = {}; // 清空
    fieldMapping.value = {};
    customTexts.value = {};
  } finally {
    loading.value = false;
  }
};

// 切换下拉显示（点击“插入字段”时）
const toggleInsertField = (placeholder) => {
  if (insertingForPlaceholder.value === placeholder) {
    insertingForPlaceholder.value = null; // 再点一次关闭
  } else {
    insertingForPlaceholder.value = placeholder;
  }
};

// 实际插入字段到 textarea
const insertFieldTo = (placeholder, field) => {
  const fieldTag = `{{${field}}}`;
  
  // 获取当前值
  let current = fieldMapping.value[placeholder] || '';
  
  // 追加字段（你也可以改成插入到光标位置，但简单起见先追加）
  fieldMapping.value[placeholder] = current + fieldTag;
  
  // 关闭下拉
  insertingForPlaceholder.value = null;
};
const generate = async () => {
  if (!selectedTemplate.value) {
    showMessage('请先选择一个模板', 'error');
    return;
  }
  const awardId = customInput.value.trim();
  
  if (!awardId) {
    showMessage('请输入证书 ID', 'error');
    return;
  }

  // 构建 relations（即 finalMapping）
  const relations = {};
  for (const placeholder of parsedFields.value) {
    relations[placeholder] = fieldMapping.value[placeholder]; // 直接使用组合后的字符串
  }

  try {
    loading.value = true;

    // 调用 API：传 templateId、awardId、relations
    console.log("字段为："+relations);
    const pdfBlob = await generateCertificate(
      selectedTemplate.value.templateId,
      awardId,
      relations
    );

    // 释放旧 URL（避免内存泄漏）
    if (pdfPreviewUrl.value) {
      URL.revokeObjectURL(pdfPreviewUrl.value);
    }
    pdfPreviewUrl.value = URL.createObjectURL(pdfBlob);

    showMessage('PDF 生成成功，正在预览...', 'success');
  } catch (err) {
    console.error('PDF 生成失败:', err);
    showMessage('生成失败：' + (err.message || '未知错误'), 'error');
  } finally {
    loading.value = false;
  }
};

// 显示消息
const showMessage = (text, type = 'info') => {
  message.value = text;
  messageType.value = type;
};


watch(selectedTemplateId, (newId) => {
  if (newId && parsedFields.value.length > 0) {
    const init = {};
    const initCustom = {};
    parsedFields.value.forEach(p => {
      init[p] = '';
      initCustom[p] = '';
    });
    fieldMapping.value = init;
    customTexts.value = initCustom; // ←← 新增这行
  } else {
    fieldMapping.value = {};
    customTexts.value = {}; // ←← 新增这行
  }
});

// closeModal
const closeModal = () => {
  if (pdfPreviewUrl.value) {
    URL.revokeObjectURL(pdfPreviewUrl.value);
    pdfPreviewUrl.value = '';
  }
  isModalOpen.value = false;
};

// 下载 PDF
const downloadPdf = () => {
  if (!pdfPreviewUrl.value) {
    showMessage('没有可下载的 PDF', 'error');
    return;
  }

  const link = document.createElement('a');
  link.href = pdfPreviewUrl.value;
  link.download = `certificate_${customInput.value || 'custom'}.pdf`; // 自定义文件名
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// 在 setup 最后添加
const handleClickOutside = (e) => {
  if (!e.target.closest('.insert-field-wrapper')) {
    insertingForPlaceholder.value = null;
  }
};

// 组件挂载时监听
onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

// 组件卸载时移除
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});

</script> 

<style scoped>
.pdf-config-wrapper {
  display: inline-block;
}

.toggle-button {
  padding: 8px 16px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.generate-button {
  background-color: #28a745;
  color: white;
  width: 100%; /* 可选：让按钮占满容器 */
  margin-top: 20px;
}

.download-button {
  background-color: #4caf50;
  color: white;
  width: 100%; /* 与生成按钮对齐 */
  margin-top: 12px;
}

.toggle-button:hover {
  background-color: #54a3ff;
}

.generate-button:hover {
  background-color: blue;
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
  min-height: 42px; /* 统一最小高度 */
  box-sizing: border-box;
  transition: all 0.15s ease;
  font-weight: 500;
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

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}

.modal-content {
  width: 75vw;
  height: 75vh;
  background: white;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.35);
  overflow: hidden;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-active .modal-content,
.modal-fade-leave-active .modal-content {
  transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.modal-fade-enter-from .modal-content {
  transform: scale(0.9);
}

.modal-fade-leave-to .modal-content {
  transform: scale(0.9);
}

.modal-header {
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #eee;
  background-color: #f8f9fa;
}

.modal-header h2 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 28px;
  cursor: pointer;
  color: #aaa;
  padding: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.close-btn:hover {
  color: #333;
  background-color: #eee;
}

.modal-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.preview-section,
.config-section {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.preview-section {
  border-right: 1px solid #eee;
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

h3 {
  margin-top: 0;
  margin-bottom: 16px;
  color: #333;
}

/* 新增：选择器和详情样式 */
.template-select {
  width: 100%;
  padding: 8px 12px;
  margin-bottom: 20px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 14px;
}

.template-detail {
  margin-top: 16px;
  padding: 16px;
  border: 1px solid #eee;
  border-radius: 8px;
  background-color: #fcfcfc;
}

.detail-item {
  margin-bottom: 10px;
  color: #333;
}

.detail-item strong {
  display: inline-block;
  min-width: 100px;
}

.fields-list {
  margin: 8px 0 0;
  padding-left: 20px;
}

.fields-list li {
  color: #555;
}

.hint {
  color: #888;
  font-style: italic;
  margin-top: 20px;
}

.loading,
.error {
  color: #666;
  font-style: italic;
}

.error {
  color: #e53935;
}

.message-box {
  position: relative;
  padding: 10px 16px 10px 16px;
  margin-bottom: 16px;
  border-radius: 6px;
  font-size: 14px;
  color: #333;
  background-color: #f0f9eb;
  border: 1px solid #e1f3d8;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.message-box.error {
  background-color: #fef0f0;
  border-color: #fde2e2;
  color: #e53935;
}

.message-box.success {
  background-color: #f0f9eb;
  border-color: #e1f3d8;
  color: #3a8658;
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
  margin-left: 8px;
}

.message-close:hover {
  opacity: 0.7;
}

/* 证书ID输入 + 查询按钮组合 */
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
  align-items: stretch; /* 让子元素拉伸到相同高度 */
}

.custom-input,
.query-button {
  height: 36px; /* 固定统一高度（推荐） */
  box-sizing: border-box;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 6px;
}

.custom-input {
  flex: 1;
  padding: 0 12px; /* 注意：如果设了 height，padding 不能太大，否则内容会溢出 */
  outline: none;
}

.query-button {
  padding: 0 16px; /* 水平内边距，垂直由 height 控制 */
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

.field-mapping-section {
  margin-top: 16px;
  padding: 16px;
  border: 1px solid #eee;
  border-radius: 8px;
  background-color: #fcfcfc;
}

.mapping-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  gap: 16px;
}

.mapping-row label {
  min-width: 120px; 
  font-weight: normal;
  white-space: nowrap;
  flex-shrink: 0;
}

.field-select {
  flex: 1; /* 占据剩余空间 */
  padding: 4px 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  min-width: 120px;
}

.input-with-suggest {
  flex: 1;
}

.mapping-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 14px;
  box-sizing: border-box;
}

.mapping-input:focus {
  border-color: #1890ff;
  outline: none;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.pdf-preview-container {
  height: calc(100% - 40px);
}

.pdf-iframe {
  width: 100%;
  height: 100%;
  border: none; /* ← 替代 frameborder="0" */
  border-radius: 8px;
}

.download-button {
  margin-top: 12px;
  padding: 8px 16px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.download-button:hover:not(:disabled) {
  background-color: #45a049;
}
.download-button:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.insert-field-wrapper {
  position: relative;
  display: inline-block;
  margin-top: 4px;
}

.insert-field-btn {
  padding: 4px 8px;
  font-size: 12px;
  background: #f0f0f0;
  border: 1px solid #ccc;
  border-radius: 4px;
  cursor: pointer;
}

.field-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0; /* ← 关键：拉满父容器宽度 */
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  z-index: 1000;
  max-height: 200px;
  overflow-y: auto;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  font-size: 13px;
  min-width: 200px; /* ← 保证最小宽度 */
  white-space: nowrap; /* ← 防止字段名换行 */
}

.field-option {
  padding: 8px 12px;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
}

.field-option:hover {
  background: #e6f7ff;
}

</style>