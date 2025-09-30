<!-- src/components/PdfTemplateConfig/FieldInsertDropdown.vue -->
<template>
  <div class="insert-field-wrapper" @click.stop>
    <button @click="toggle" class="insert-field-btn">插入字段</button>
    <div v-if="isOpen" class="field-dropdown">
      <div
        v-for="field in certificateFields"
        :key="field"
        @click="select(field)"
        class="field-option"
      >
        {{ field }}: {{ certificateData[field] }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  placeholder: String,
  certificateFields: Array,
  certificateData: Object
});

const emit = defineEmits(['select']);

const isOpen = ref(false);

const toggle = () => {
  isOpen.value = !isOpen.value;
};

const select = (field) => {
  emit('select', props.placeholder, field);
  isOpen.value = false;
};

// 点击外部关闭
const handleClickOutside = (e) => {
  if (!e.target.closest('.insert-field-wrapper')) {
    isOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.insert-field-wrapper {
  position: relative;
  margin-top: 6px;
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
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  z-index: 1000;
  max-height: 200px;
  overflow-y: auto;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
  font-size: 13px;
  min-width: 200px;
  white-space: nowrap;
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