<template>
  <!-- 搜索输入框：居中靠上 -->
  <div class="search-container">
    <SearchUser
      :initial-fields="initialFields"
      :download-data="result"
      @search-success="handleSearchSuccess"
      @search-error="handleSearchError"
      @download-error="handleDownloadError"
    />
    <div v-if="result" class="result-card">
      <h2 class="winner-name">{{ result.winner }}</h2>

      <div class="result-list">
        <p class="result-item"><strong>组织:</strong> {{ result.organization }}</p>
        <p class="result-item"><strong>比赛:</strong> {{ result.competition }}</p>
        <p class="result-item"><strong>类别:</strong> {{ result.category }}</p>
        <p class="result-item"><strong>类型:</strong> {{ result.type }}</p>
      </div>
    </div>
  </div>

  <!-- 右上角按钮组 -->
  <div class="top-right-actions">
    <button class="action-btn" @click="pdfConfigRef?.openModal()">
      配置模板
    </button>
    <button class="action-btn" @click="showDualModal?.open()">
      绑定模版
    </button>
    <button class="action-btn" @click="manageTemplateRef?.open()">
      管理模版
    </button>
  </div>

  <!-- 逻辑组件（无 UI） -->
  <PdfTemplateConfig ref="pdfConfigRef" />
  <BindAward ref="showDualModal" />
  <ManageTemplate ref="manageTemplateRef" />
</template>

<script setup>
import { ref } from 'vue';
import PdfTemplateConfig from '@/components/pdfTemplate/TemplateConfig.vue';
import SearchUser from '@/components/pdfTemplate/SearchUser.vue';
import { useToast } from '@/utils/useToast';
import BindAward from '@/components/bindAward/BindAward.vue';
import ManageTemplate from '@/components/pdfTemplate/ManageTemplate.vue';

const { showToast } = useToast();

const result = ref(null);

const pdfConfigRef = ref(null);
const showDualModal = ref(false);
const manageTemplateRef = ref(null);

const initialFields = [
  { name: 'winner', value: '', showName: '获奖者' },
  { name: 'organization', value: '', showName: '组织' },
  { name: 'competition', value: '', showName: '比赛' },
  { name: 'category', value: '', showName: '类别' },
  { name: 'type', value: '', showName: '类型' }
];

const handleSearchSuccess = (data) => {
  result.value = data; 
  showToast('查询成功：' + data.winner, 'success');
};

const handleSearchError = (error) => {
  showToast(error, 'error');
};

const handleDownloadError = (error) => {
  showToast(error || '下载失败，请重试', 'error');
};
</script>

<style scoped>
.search-container {
  position: fixed;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  width: 320px;
}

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
  transition: transform 0.1s ease, background-color 0.15s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.action-btn:active {
  transform: translateY(1px);
  background-color: #3a8fe5;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
}

.action-btn:hover:not(:disabled) {
  background-color: #54a3ff;
}

.action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}
</style>