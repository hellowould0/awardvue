<!-- src/components/permission/CreateRole.vue -->
<template>
  <div class="create-role">
    <h2>创建新角色</h2>

    <!-- 简易消息提示框 -->
    <div v-if="toastMessage" class="toast" :class="toastType">
      {{ toastMessage }}
    </div>

    <!-- 加载状态 -->
    <div v-if="loadingPermissions" class="loading">加载权限列表中...</div>

    <form v-else @submit.prevent="handleSubmit">
      <!-- 角色名称 -->
      <div>
        <label for="role-name">角色名称:</label>
        <input
          id="role-name"
          v-model.trim="roleName"
          type="text"
          placeholder="如：内容审核员"
          required
        />
      </div>

      <!-- 角色编码 -->
      <div>
        <label for="role-code">角色编码:</label>
        <input
          id="role-code"
          v-model.trim="roleCode"
          type="text"
          placeholder="如：ROLE_EDITOR"
          required
        />
      </div>

      <!-- 角色描述 -->
      <div>
        <label for="role-description">角色描述:</label>
        <textarea
          id="role-description"
          v-model.trim="description"
          placeholder="简要说明该角色的用途"
          rows="3"
        ></textarea>
      </div>

      <!-- 权限列表 -->
      <div>
        <span class="group-label">权限列表:</span>
        <div v-if="permissions.length === 0" class="no-permissions">
          暂无权限数据
        </div>
        <div v-else class="permissions-container">
          <div
            v-for="perm in permissions"
            :key="perm.id"
            class="permission-item"
          >
            <input
              type="checkbox"
              :id="`perm-${perm.id}`"
              :value="perm.id"
              v-model="selectedPermissions"
            />
            <label :for="`perm-${perm.id}`">{{ perm.permissionName }}</label>
          </div>
        </div>
      </div>

      <button type="submit" :disabled="isSubmitting">
        {{ isSubmitting ? '创建中...' : '创建角色' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getAllPermissions, createRole } from '@/api/authority/authorityOpe'

const permissions = ref([]) // 后端返回的权限列表
const loadingPermissions = ref(false)

const roleName = ref('')
const roleCode = ref('')
const description = ref('')
const selectedPermissions = ref([]) // 存储选中的权限 ID（数字）
const isSubmitting = ref(false)

const toastMessage = ref('')
const toastType = ref('info') 

function showToast(message, type = 'info') {
  toastMessage.value = message
  toastType.value = type
  setTimeout(() => {
    toastMessage.value = ''
  }, 5000)
}

// 加载权限列表
async function loadPermissions() {
  loadingPermissions.value = true
  try {
    const response = await getAllPermissions()
    // 假设 response.data 是你提供的数组结构
    permissions.value = response.data || []
  } catch (error) {
    console.error('加载权限失败:', error)
    showToast('加载权限列表失败，请稍后重试', 'error')
    permissions.value = []
  } finally {
    loadingPermissions.value = false
  }
}

async function handleSubmit() {
  if (!roleName.value) {
    alert('请输入角色名称')
    return
  }
  if (!roleCode.value) {
    alert('请输入角色编码')
    return
  }
  if (selectedPermissions.value.length === 0) {
    alert('请至少选择一个权限')
    return
  }
  isSubmitting.value = true
  const payload = {
    roleName: roleName.value,
    roleCode: roleCode.value,
    description: description.value,
    permissions: selectedPermissions.value 
  }
  try {
    const response = await createRole(payload)
    showToast(response.message, 'success')
  } catch (error) {
    showToast('创建角色失败：' + (error.response?.data?.msg || error.message), 'error')
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => {
  loadPermissions()
})

</script>

<style scoped>
.toast {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 12px 20px;
  border-radius: 6px;
  color: white;
  font-size: 14px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  z-index: 1000;
  max-width: 300px;
  word-break: break-word;
  animation: fadeIn 0.3s, fadeOut 0.3s 2.7s;
}

.toast.success { background-color: #4caf50; }
.toast.error { background-color: #f44336; }
.toast.info { background-color: #2196f3; }

@keyframes fadeIn {
  from { opacity: 0; transform: translateX(100%); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes fadeOut {
  from { opacity: 1; }
  to { opacity: 0; transform: translateX(100%); }
}

.create-role {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}

.loading,
.no-permissions {
  color: #666;
  font-style: italic;
  padding: 12px 0;
}

.permissions-container {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #eee;
  padding: 12px;
  border-radius: 4px;
  background-color: #fafafa;
}

.permission-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.permission-item input[type="checkbox"] {
  margin-right: 8px;
}

label {
  display: block;
  margin-bottom: 4px;
  font-weight: bold;
}

.group-label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
}

input[type="text"],
textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
}

button {
  padding: 10px 20px;
  background-color: #67c23a;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  width: 100%;
}

button:disabled {
  background-color: #b3e2a3;
  cursor: not-allowed;
}

button:hover:not(:disabled) {
  background-color: #52a02e;
}
</style>