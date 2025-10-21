<!-- src/components/permission/PermissionManager.vue -->
<template>
  <div class="permission-manager">
    <div class="sidebar">
      <button
        :class="{ active: currentView === 'assignRole' }"
        @click="currentView = 'assignRole'"
      >
        授权
      </button>
      <button
        :class="{ active: currentView === 'createRole' }"
        @click="currentView = 'createRole'"
      >
        创建角色
      </button>
      <button
        :class="{ active: currentView === 'updateRole' }"
        @click="currentView = 'updateRole'"
      >
        更改角色
      </button>
    </div>

    <div class="content">
      <AssignRole v-if="currentView === 'assignRole'" />
      <CreateRole v-else-if="currentView === 'createRole'" />
      <UpdateRole v-else-if="currentView === 'updateRole'" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AssignRole from './AssignRole.vue'
import CreateRole from './CreateRole.vue'
import UpdateRole from './UpdateRole.vue'

const currentView = ref('assignRole') // 'assignRole' 或 'createRole'
</script>

<style scoped>
/* 在 PermissionManager.vue 中 */
.permission-manager {
  display: flex;
  height: 100vh;
  margin: 0;
  padding: 0;
}

.sidebar {
  width: 200px;
  background-color: #f5f5f5;
  padding: 20px;
  border-right: 1px solid #ddd;
  min-height: 100vh;
  box-sizing: border-box;
}

.sidebar button {
  display: block;
  width: 100%;
  padding: 12px;
  margin-bottom: 10px;
  background: #fff;
  border: 1px solid #ccc;
  border-radius: 4px;
  cursor: pointer;
  text-align: left;
}

.sidebar button.active {
  background-color: #e0e0e0;
  font-weight: bold;
}

.content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}
</style>