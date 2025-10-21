<!-- src/components/DualPaneModal.vue -->
<template>
  <Teleport to="body">
    <Transition name="toast-fade">
        <div v-if="toast.visible" :class="`toast ${toast.type}`">
        {{ toast.message }}
        </div>
    </Transition>
    <Transition name="modal-fade">
      <div v-if="isOpen" class="modal-overlay" @click="close">
        <div class="modal-dialog" @click.stop>
          <div class="modal-header">
            <h3>管理模版</h3>
            <button class="close-btn" @click="close">&times;</button>
          </div>
          <div class="modal-body">
            <!-- 左侧：自定义 PDF 模板 -->
            <div class="left-pane">
              <div class="pane-header">
                <h4>字段模版</h4>
                <button
                  class="delete-btn"
                  :disabled="selectedCustomizedIds.length === 0"
                  @click="deleteSelectedCustomized"
                >
                  删除选中 ({{ selectedCustomizedIds.length }})
                </button>
              </div>
              <div v-if="loading">加载中...</div>
              <div v-else-if="customizedTemplates.length === 0">暂无模板</div>
              <div v-for="item in customizedTemplates" :key="item.id" class="template-item">
                <label>
                  <input
                    type="checkbox"
                    :value="item.templateId"
                    v-model="selectedCustomizedIds"
                  />
                  <strong>{{ item.templateName }}</strong>
                  <br />
                  <small>ID: {{ item.templateId }}</small>
                </label>
              </div>
            </div>

            <!-- 右侧：绑定关系模板 -->
            <div class="right-pane">
              <div class="pane-header">
                <h4>关系模板</h4>
                <button
                  class="delete-btn"
                  :disabled="selectedRelationIds.length === 0"
                  @click="deleteSelectedRelations"
                >
                  删除选中 ({{ selectedRelationIds.length }})
                </button>
              </div>
              <div v-if="loading">加载中...</div>
              <div v-else-if="relationTemplates.length === 0">暂无模板</div>
              <div v-for="item in relationTemplates" :key="item.id" class="template-item">
                <label>
                  <input
                    type="checkbox"
                    :value="item.id"
                    v-model="selectedRelationIds"
                  />
                  <strong>{{ item.templateName }}</strong>
                  <br />
                  <small>ID: {{ item.id }}</small>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref } from 'vue';
import { beforeCustomize, deleteFieldTemplate, deleteRelationTemplate } from '@/api/award/AwardCustomize';
import { getRelations } from '@/api/award/BindAward';

// ====== 请在此处导入你的删除 API（示例）======
// import { deleteCustomizedTemplates } from '@/api/award/AwardCustomize';
// import { deleteRelationTemplates } from '@/api/award/BindAward';

const isOpen = ref(false);
const loading = ref(false);

const customizedTemplates = ref([]);
const relationTemplates = ref([]);

const selectedCustomizedIds = ref([]); // 注意：绑定的是 templateId
const selectedRelationIds = ref([]);   // 绑定的是 id

// 在 ref 声明区域添加
const toast = ref({
  visible: false,
  message: '',
  type: 'success' // 'success' | 'error'
});

let toastTimer = null;

const showToast = (message, type = 'success') => {
  // 清除之前的定时器
  if (toastTimer) clearTimeout(toastTimer);
  
  toast.value = {
    visible: true,
    message,
    type
  };

  // 2.5秒后自动隐藏
  toastTimer = setTimeout(() => {
    toast.value.visible = false;
  }, 2500);
};

// 重新加载数据（提取为函数，便于复用）
const fetchData = async () => {
  loading.value = true;
  try {
    const [fieldsRes, relationsRes] = await Promise.all([
      beforeCustomize(),
      getRelations()
    ]);
    customizedTemplates.value = fieldsRes.data || [];
    relationTemplates.value = relationsRes.data || [];
  } catch (error) {
    console.error('Failed to fetch template data:', error);
    customizedTemplates.value = [];
    relationTemplates.value = [];
  } finally {
    loading.value = false;
  }
};

const open = async () => {
  isOpen.value = true;
  selectedCustomizedIds.value = [];
  selectedRelationIds.value = [];
  await fetchData();
};

const close = () => {
  isOpen.value = false;
};

const deleteSelectedCustomized = async () => {
  if (selectedCustomizedIds.value.length === 0) return;

  try {
    const response = await deleteFieldTemplate(selectedCustomizedIds.value)
    showToast(response.message, 'success');
  } catch (error) {
    console.log(error)
    showToast(error?.response?.data?.msg || '网络错误，请重试', 'error');
  }
  await fetchData();
  selectedCustomizedIds.value = []; // 清空选中
};

const deleteSelectedRelations = async () => {
    if (selectedRelationIds.value.length === 0) return;

    try {
        const response = await deleteRelationTemplate(selectedRelationIds.value)
        showToast(response.message, 'success');
    } catch (error) {
        showToast(error?.response?.data?.msg || '网络错误，请重试', 'error');
    }
  await fetchData();
  selectedRelationIds.value = []; // 清空选中
};

defineExpose({
  open,
  close,
  selectedCustomizedIds,
  selectedRelationIds,
  customizedTemplates,
  relationTemplates
});
</script>

<style scoped>
/* ... 保留原有样式 ... */

.pane-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.delete-btn {
  padding: 6px 12px;
  font-size: 13px;
  background-color: #ff4d4f;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.delete-btn:hover:not(:disabled) {
  background-color: #d9363e;
}

.delete-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

/* 原有样式保持不变 */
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
  height: 70vh;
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

.template-item {
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.template-item label {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
  font-size: 14px;
  color: #333;
}

.template-item input[type="checkbox"] {
  margin-top: 4px;
}

.template-item small {
  color: #888;
}

.toast {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 10000;
  padding: 12px 20px;
  border-radius: 6px;
  color: white;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  max-width: 300px;
  word-break: break-word;
}

.toast.success {
  background-color: #52c41a; /* 绿色 */
}

.toast.error {
  background-color: #ff4d4f; /* 红色 */
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.3s, transform 0.3s;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>