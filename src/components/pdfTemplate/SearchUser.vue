<!-- src/components/common/MultiQueryForm.vue -->
<template>
  <div class="multi-query-form">
    <!-- 查询字段列表 -->
    <div v-for="(field, index) in fields" :key="index" class="query-item">
      <label class="query-label">{{ field.showName }}</label>

      <!-- 普通文本输入框 -->
      <input
        v-if="field.name !== 'category' && field.name !== 'type'"
        v-model="field.value"
        type="text"
        class="query-input"
        :placeholder="`请输入${field.showName}`"
      />

      <!-- 类别下拉框 -->
      <select
        v-else-if="field.name === 'category'"
        v-model="field.value"
        class="query-input"
      >
        <option value="">请选择</option>
        <option
          v-for="opt in categoryOptions"
          :key="opt"
          :value="opt"
        >
          {{ opt }}
        </option>
      </select>

      <!-- 类型下拉框 -->
      <select
        v-else-if="field.name === 'type'"
        v-model="field.value"
        class="query-input"
      >
        <option value="">请选择</option>
        <option
          v-for="opt in typeOptions"
          :key="opt"
          :value="opt"
        >
          {{ opt }}
        </option>
      </select>
    </div>

    <!-- 搜索按钮（完全保留原样） -->
    <button @click="onSearch" 
            class="search-button"
            :disabled="isSearchDisabled"
            :title="isSearchDisabled ? '请填写所有字段' : ''"
            >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
      搜索
    </button>

    <!-- 下载按钮（完全保留原样） -->
    <button
      @click="onDownload"
      class="download-button"
      :disabled="!downloadData"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
      下载证书
    </button>
  </div>
</template>

<script setup>
import { defineProps, ref, defineEmits, computed, onMounted } from 'vue';
import { getConditions } from '@/api/award/BindAward';
import { queryAward, downloadAwards } from '@/api/award/AwardCustomize';

const categoryOptions = ref([]);

const typeOptions = ref([]);

const emit = defineEmits(['search-success', 'search-error', 'download', 'download-error']);

const props = defineProps({
  initialFields: {
    type: Array,
    default: () => []
  },
  downloadData: {
    type: Object,
    default: () => null
  }
});

// 字段列表：每个字段包含 name 和 value
const fields = ref(props.initialFields.map(f => ({ ...f })));

const isSearchDisabled = computed(() => {
  return fields.value.some(field => {
    return field.name && (!field.value || field.value.trim() === '');
  });
});

const loadOptions = async () => {
  try {
    const res = await getConditions();
    if (res.code === 200) {
      categoryOptions.value = res.data.category || [];
      typeOptions.value = res.data.type || [];
    }
  } catch (error) {
    console.error('加载下拉选项失败:', error);
  }
};

// 执行搜索
const onSearch = async () => {
  const query = {};
  fields.value.forEach(field => {
    if (field.name && field.value) {
      query[field.name] = field.value;
    }
  });
  try {
    const response = await queryAward(query);
    emit('search-success', response.data);
  } catch (error) {
    console.log('搜索失败:', error);
    if(error.status === 404) {
      emit('search-error', error.response.data.msg || '未找到匹配的记录，请检查输入信息');
      return;
    }
    else if(error.status === 500) {
      emit('search-error', error.response.data.msg || '请求参数错误，请检查输入信息');
      return;
    }
    emit('search-error', '搜索失败，请重试');
  }
};

const onDownload = async () => {
  if (!props.downloadData.id) {
    emit('download-error', new Error('当前证书未设置，请联系管理员绑定证书'));
    return;
  }

  try {
    const response = await downloadAwards(props.downloadData.id);
    const url = URL.createObjectURL(response);
    const link = document.createElement('a');
    link.href = url;
    const timestamp = new Date().getTime();
    link.download = `award_${timestamp}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    emit('download-error', error.message || '下载失败，请稍后重试');
  }
};

onMounted(() => {
  loadOptions();
});
</script>

<style scoped>
/* 样式完全保留，仅确保 select 和 input 样式一致 */
.multi-query-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.query-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.query-label {
  font-size: 14px;
  color: #333;
  min-width: 60px;
  white-space: nowrap;
}

.query-input {
  flex: 1;
  padding: 8px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  /* 确保 select 和 input 外观一致 */
  appearance: auto; /* 保留原生下拉箭头，也可设为 none 自定义 */
}

/* 按钮样式完全保留 */
.search-button {
  padding: 8px 16px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 12px;
  transition: background-color 0.2s, opacity 0.2s;
}

.search-button:hover:not(:disabled) {
  background-color: #54a3ff;
}

.search-button:disabled {
  background-color: #dcdfe6;
  color: #909399;
  cursor: not-allowed;
  opacity: 1;
}

.download-button {
  padding: 8px 16px;
  background-color: #67c23a;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 12px;
  transition: background-color 0.2s;
}

.download-button:hover:not(:disabled) {
  background-color: #85ce61;
}

.download-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>