<!-- src/components/PdfTemplateConfig/PdfTemplateConfig.vue -->
<template>
  <div class="pdf-config-wrapper">
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="isModalOpen" class="modal-overlay" @click="closeModal">
          <div class="modal-content" @click.stop>
            <div class="modal-header">
              <h2>PDF 模板配置</h2>
              <button class="close-btn" @click="closeModal">&times;</button>
            </div>
            <div class="modal-body">
              <PreviewSection :pdf-preview-url="pdfPreviewUrl" />
              <TemplateSettings
                :loading="loading"
                :error="error"
                :message="message"
                :message-type="messageType"
                :templates="templates"
                :selected-template-id="selectedTemplateId"
                :parsed-fields="parsedFields"
                :field-mapping="fieldMapping"
                :certificate-fields="certificateFields"
                :certificate-data="certificateData"
                :pdf-preview-url="pdfPreviewUrl"
                @query="fetchCertificateData"
                @update:selected-template-id="selectedTemplateId = $event"
                @update:field-mapping="fieldMapping = $event"
                @generate="generate"
                @download="downloadZip"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { beforeCustomize, fetchAwardDetails, generateCertificate, downloadAwards } from '@/api/award/AwardCustomize';
import PreviewSection from './PreviewSection.vue';
import TemplateSettings from './TemplateSettings.vue';

const isModalOpen = ref(false);
const templates = ref([]);
const selectedTemplateId = ref(null);
const loading = ref(false);
const error = ref(null);
const isOpening = ref(false);
const customInput = [
        "1939604344933883913",
        "1939604345642721289",
        "1939604345655304206"
    ]
const message = ref('');
const messageType = ref('');
const certificateFields = ref([]);
const certificateData = ref({});
const fieldMapping = ref({});
const pdfPreviewUrl = ref('');
const relations = ref({});

const selectedTemplate = computed(() => {
  return templates.value.find(t => t.id === selectedTemplateId.value) || null;
});

const parsedFields = computed(() => {
  if (!selectedTemplate.value) return [];
  try {
    const parsed = JSON.parse(selectedTemplate.value.fields);
    const fields = Array.isArray(parsed.fields) ? parsed.fields : [];
    return fields.map(f => f.replace(/{{\s*|\s*}}/g, ''));
  } catch (e) {
    console.warn('字段解析失败:', e);
    return [];
  }
});

const openModal = async () => {
  if (isOpening.value) return;
  isOpening.value = true;
  loading.value = true;
  error.value = null;
  templates.value = [];
  selectedTemplateId.value = null;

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
    await fetchCertificateData();
    console.log("come in");
  }
};

defineExpose({
  openModal
});

const fetchCertificateData = async () => {
  // 为了测试所以暂时写死字段数据来源
  const certId = customInput[0];
  if (!certId) return;
  loading.value = true;
  error.value = null;
  try {
    const response = await fetchAwardDetails(certId);
    if (response?.code !== 200 || !response.data) {
      throw new Error(response?.message || '证书数据无效');
    }
    certificateData.value = response.data;
    certificateFields.value = Object.keys(response.data);

    const placeholders = parsedFields.value;
    const initMap = {};
    placeholders.forEach(p => initMap[p] = '');
    fieldMapping.value = initMap;

    showMessage(`证书数据已加载（ID: ${certId}），可用字段: ${certificateFields.value.join(', ')}`, 'success');
  } catch (err) {
    console.error('查询证书失败:', err);
    error.value = err.message || '查询失败，请检查证书 ID';
    showMessage('查询失败：' + error.value, 'error');
    certificateFields.value = [];
    certificateData.value = {};
    fieldMapping.value = {};
  } finally {
    loading.value = false;
  }
};

const generate = async () => {
  if (!selectedTemplate.value) {
    showMessage('请先选择一个模板', 'error');
    return;
  }
  const awardId = customInput[0];  // 以后肯定要改成响应式获取，现在暂时使用数组
  if (!awardId) {
    showMessage('请输入证书 ID', 'error');
    return;
  }

  const newRelations = {};
  for (const placeholder of parsedFields.value) {
    newRelations[placeholder] = fieldMapping.value[placeholder];
  }
  relations.value = newRelations;

  try {
    loading.value = true;
    const pdfBlob = await generateCertificate(
      selectedTemplate.value.templateId,
      awardId,
      relations.value
    );

    if (pdfPreviewUrl.value) URL.revokeObjectURL(pdfPreviewUrl.value);
    pdfPreviewUrl.value = URL.createObjectURL(pdfBlob);
    showMessage('PDF 生成成功，正在预览...', 'success');
  } catch (err) {
    console.error('PDF 生成失败:', err);
    showMessage('生成失败：' + (err.message || '未知错误'), 'error');
  } finally {
    loading.value = false;
  }
};

const downloadZip = async () => {
  try {
    // 调用你写的 API，获取 ZIP 的 Blob
    const zipBlob = await downloadAwards(
      selectedTemplate.value.templateId,
      customInput,
      relations.value
    );

    // 创建临时 URL
    const url = URL.createObjectURL(zipBlob);

    // 创建 <a> 标签并触发下载
    const link = document.createElement('a');
    link.href = url;
    
    // 毫秒时间戳
    const timestamp = new Date().getTime(); 
    link.download = `awards_${timestamp}.zip`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 立即释放内存（因为下载已触发，不再需要该 URL）
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('下载失败:', error);
    showMessage(error.message || '下载失败，请重试', 'error');
  }
};

const showMessage = (text, type = 'info') => {
  message.value = text;
  messageType.value = type;
};

const closeModal = () => {
  if (pdfPreviewUrl.value) {
    URL.revokeObjectURL(pdfPreviewUrl.value);
    pdfPreviewUrl.value = '';
  }
  isModalOpen.value = false;
};

onMounted(() => {
  // 若子组件未处理，可保留；但推荐移除
});
onUnmounted(() => {});
</script>

<style scoped>
.pdf-config-wrapper {
  display: inline-block;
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
</style>