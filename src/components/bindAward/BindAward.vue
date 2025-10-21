<!-- src/components/SelfManagedDualPaneModal.vue -->
<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="isOpen" class="modal-overlay" @click="close">
        <div class="modal-dialog" @click.stop>
          <div class="modal-header">
            <h3>{{ title }}</h3>
            <button class="close-btn" @click="close">&times;</button>
          </div>
          <div v-if="message" :class="['message-banner', `message-banner--${messageType}`]">
            {{ message }}
          </div>
          <div class="modal-body">
            <div class="left-pane">
              <h4>选择筛选条件</h4>
              <div class="filter-item">
                  <label>奖项：</label>
                  <select v-model="filters.award">
                    <option value="">全部</option>
                    <option v-for="item in awardOptions" :key="item" :value="item">
                      {{ item }}
                    </option>
                  </select>
                </div>

                <div class="filter-item">
                  <label>赛事：</label>
                  <select v-model="filters.competition">
                    <option value="">全部</option>
                    <option v-for="item in competitionOptions" :key="item" :value="item">
                      {{ item }}
                    </option>
                  </select>
                </div>

                <div class="filter-item">
                  <label>组别：</label>
                  <select v-model="filters.category">
                    <option value="">全部</option>
                    <option v-for="item in categoryOptions" :key="item" :value="item">
                      {{ item }}
                    </option>
                  </select>
                </div>

                <div class="filter-item">
                  <label>类型：</label>
                  <select v-model="filters.type">
                    <option value="">全部</option>
                    <option v-for="item in typeOptions" :key="item" :value="item">
                      {{ item }}
                    </option>
                  </select>
                </div>

                <div class="filter-item">
                  <label>单位：</label>
                  <input v-model="filters.organization" type="text" placeholder="请输入单位名称" />
                </div>

                <div class="filter-item">
                  <label>获奖者：</label>
                  <input v-model="filters.winner" type="text" placeholder="请输入获奖者姓名" />
                </div>

                <div class="filter-item">
                  <label>作品名称：</label>
                  <input v-model="filters.work" type="text" placeholder="请输入作品名称" />
                </div>

                <button class="confirm-btn" 
                  :disabled="isQuerying"
                  @click="queryMembers"
                >
                  {{ isQuerying ? '查询中...' : '查询' }}
                </button>

            </div>
            <div class="right-pane">
              <h4>选择模板</h4>
              <div v-if="loading">加载模板中...</div>
              <div v-else-if="error" class="error">{{ error }}</div>
              <select
                v-else
                v-model="selectedTemplateId"
                class="template-select"
              >
                <option value="" disabled>请选择一个模板</option>
                <option
                  v-for="item in relations"
                  :key="item.id"
                  :value="item.id"
                >
                  {{ item.templateName }}
                </option>
              </select>
              <button
                class="confirm-btn"
                :disabled="!selectedTemplateId"
                @click="handleConfirm"
              >
                确认选择
              </button>
              <!-- 可选：显示当前选中 ID（调试用） -->
              <p>选中的模板 ID: {{ selectedTemplateId || '无' }}</p>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { getRelations, bindTemplate, getConditions, postConditions } from '@/api/award/BindAward';

const isOpen = ref(false);
const relations = ref([]); 
const selectedTemplateId = ref('');
const loading = ref(false);
const error = ref(null);
const bindDatas = ref([]);
const message = ref('');
const messageType = ref('');
const isQuerying = ref(false);
const awardOptions = ref([]);
const competitionOptions = ref([]);
const categoryOptions = ref([]);
const typeOptions = ref([]);

const filters = reactive({
  award: '',        
  competition: '',    
  category: '',    
  type: '',          
  organization: '', 
  winner: '',     
  work: ''       
});

const open = async () => {
  isOpen.value = true;
  loading.value = true;
  error.value = null;
  relations.value = [];
  selectedTemplateId.value = '';

  try {
    const res = await getRelations();
    relations.value = res.data || [];
  } catch (err) {
    showMessage('加载模板失败，请稍后重试', 'error');
    console.error('Failed to fetch relations:', err);
  } finally {
    loading.value = false;
  }

  try {
    const res = await getConditions();
    awardOptions.value = res.data.award || [];
    competitionOptions.value = res.data.competition || [];
    categoryOptions.value = res.data.category || [];
    typeOptions.value = res.data.type || [];
  } catch (err) {
    showMessage('获取查询条件失败，请稍后重试', 'error');
    console.error('获取查询条件失败:', err);
  }
};

const handleConfirm = async () => {
  if (!selectedTemplateId.value) return;
  try {
    showMessage('模板绑定中...', 'success');
    const response = await bindTemplate(selectedTemplateId.value, bindDatas.value);
    console.log('绑定成功:', response);
    showMessage('模板绑定成功', 'success');
    setTimeout(() => {
      close();
    }, 3000);
  } catch (error) {
    console.error('Failed to bind template:', error);
    showMessage('模板绑定失败', 'error');
  }

};

const queryMembers = async () => {
  const hasAnyFilter = Object.values(filters).some(value => 
    value !== null && value !== undefined && value !== ''
  );

  if (!hasAnyFilter) {
    showMessage('请至少填写一个筛选条件', 'error');
    return;
  }
  
  isQuerying.value = true;
  try {
    const response = await postConditions(filters);
    showMessage(`查询成功，找到 ${response.data.length} 条记录`, 'success');
    bindDatas.value = response.data;
  } catch (error) {
    console.error('查询失败:', error);
    showMessage('查询失败', 'error');
  } finally {
    isQuerying.value = false;
  }
};

const close = () => {
  isOpen.value = false;
  selectedTemplateId.value = '';
};

defineExpose({
  open
});

const showMessage = (text, type = 'info', duration = 10000) => {
  message.value = text;
  messageType.value = type;

  if (duration > 0) {
    setTimeout(() => {
      if (message.value === text) {
        message.value = '';
      }
    }, duration);
  }
};

</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}

.modal-dialog {
  width: min(80vw, 1800px);
  height: 60vh;
  max-width: none;
  max-height: none;
  background: white;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.35);
}

.modal-header {
  padding: 18px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #eee;
  background-color: #fafafa;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.close-btn:hover {
  background: #eee;
  color: #333;
}

.modal-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.left-pane,
.right-pane {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.left-pane {
  border-right: 1px solid #eee;
  background-color: #fcfcfc;
}

/* 新增下拉框样式 */
.template-select {
  width: 100%;
  padding: 8px 12px;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 6px;
  background-color: white;
  margin-top: 8px;
}

.template-select:focus {
  outline: none;
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.error {
  color: #f56c6c;
  margin-top: 8px;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.confirm-btn {
  margin-top: 20px;
  padding: 10px 20px;
  font-size: 14px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  width: 100%;
  transition: background-color 0.2s;
}

.confirm-btn:hover:not(:disabled) {
  background-color: #54a3ff;
}

.confirm-btn:disabled {
  background-color: #dcdfe6;
  color: #909399;
  cursor: not-allowed;
}

/* === 消息提示样式 === */
.message-banner {
  padding: 10px 24px;
  margin: 0;
  border-radius: 0;
  font-size: 14px;
  text-align: center;
  animation: fadeIn 0.3s ease-out;
  border-left: none;
  border-right: none;
  background-color: #fff;
  z-index: 10;
}

.message-banner--success {
  background-color: #e6f4ea;
  color: #0a7a3d;
  border: 1px solid #b2e2b9;
}

.message-banner--error {
  background-color: #fdecea;
  color: #c5221f;
  border: 1px solid #f0b4b2;
}

.message-banner--info {
  background-color: #e6f2ff;
  color: #1a56a8;
  border: 1px solid #b2d4ff;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.filter-item {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  gap: 12px;
}

.filter-item label {
  width: 80px; /* 固定标签宽度，保证对齐 */
  font-weight: bold;
  font-size: 14px;
  color: #333;
  text-align: right;
  flex-shrink: 0;
}

.filter-item select,
.filter-item input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 14px;
  min-width: 0; /* 防止 flex 子项溢出 */
}

.filter-item select:focus,
.filter-item input:focus {
  outline: none;
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}
</style>