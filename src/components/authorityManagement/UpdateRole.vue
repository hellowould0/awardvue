<template>
  <div class="role-assignment-container">
    <!-- 用户ID输入 + 查询按钮 -->
    <div class="user-input-section">
      <label for="userId">用户 ID：</label>
      <div class="input-with-button">
        <input
          id="userId"
          v-model="userId"
          type="text"
          placeholder="请输入用户ID"
          class="user-id-input"
        />
        <button
          :disabled="!userId.trim() || loading"
          @click="fetchRolesForUser"
          class="query-button"
        >
          查询
        </button>
      </div>
      <div v-if="loading" class="loading">加载中...</div>
    </div>

    <!-- 角色列表（保持不变） -->
    <div class="role-list-section" v-if="allRoles.length">
      <h3>可分配角色</h3>
      <ul class="role-list">
        <li v-for="role in allRoles" :key="role.id" class="role-item">
          <label>
            <input
              type="checkbox"
              :checked="assignedRoleIds.has(role.id)"
              @change="toggleRole(role.id)"
            />
            {{ role.name }}
          </label>
        </li>
      </ul>
    </div>

    <!-- 确定按钮（保持不变） -->
    <div class="action-section">
      <button
        :disabled="!userId.trim() || loading"
        @click="handleSubmit"
        class="submit-button"
      >
        确定
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useToast } from '@/utils/useToast.js'
import { queryAllRoles, queryAuthorityByRole, updateRoleToUser } from '@/api/authority/authorityOpe.js'

const { showToast } = useToast()

const userId = ref('')
const allRoles = ref([])
const assignedRoleIds = ref(new Set())
const loading = ref(false)

// 不再自动监听输入，改为手动点击查询
const fetchRolesForUser = async () => {
  const id = userId.value.trim()
  if (!id) {
    showToast('请输入用户ID', 'error')
    return
  }

  try {
    loading.value = true

    // 获取所有角色
    const roles = await queryAllRoles()
    allRoles.value = roles.data.map(role => ({
      id: role.id,
      name: role.roleName
    }))

    // 获取用户当前角色
    const userRoles = await queryAuthorityByRole(id)
    const userRoleIds = new Set(userRoles.data.map(r => r.id))
    assignedRoleIds.value = userRoleIds

  } catch (error) {
    console.error('获取角色失败：', error)
    showToast('获取用户角色失败：' + (error.response?.data?.msg || error.message), 'error')
    allRoles.value = []
    assignedRoleIds.value = new Set()
  } finally {
    loading.value = false
  }
}

const toggleRole = (roleId) => {
  const set = new Set(assignedRoleIds.value)
  if (set.has(roleId)) {
    set.delete(roleId)
  } else {
    set.add(roleId)
  }
  assignedRoleIds.value = set
}

const handleSubmit = async () => {
  const id = userId.value.trim()
  if (!id) {
    showToast('请输入用户ID', 'error')
    return
  }

  const roleIds = Array.from(assignedRoleIds.value)
  console.log('提交数据：', { userId: id, roleIds })
  // 调用提交 API

  try {
    const response = await updateRoleToUser(id, roleIds)
    showToast('角色分配成功' + (response.data.message || ''), 'success')
  } catch (error) {
    console.error('角色分配失败：', error)
    showToast('角色分配失败：' + (error.response?.data?.msg || error.message), 'error')
  }
}
</script>

<style scoped>
.role-assignment-container {
  max-width: 600px;
  margin: 20px auto;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-family: Arial, sans-serif;
}

.user-input-section {
  margin-bottom: 24px;
}

.user-input-section label {
  display: block;
  margin-bottom: 6px;
  font-weight: bold;
}

.role-list-section h3 {
  margin-top: 0;
  margin-bottom: 12px;
  color: #333;
}

.role-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.role-item {
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.role-item label {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 16px;
}

.role-item input[type="checkbox"] {
  margin-right: 10px;
  transform: scale(1.2);
}

.action-section {
  margin-top: 24px;
  text-align: center;
}

.submit-button {
  padding: 10px 24px;
  font-size: 16px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.submit-button:hover:not(:disabled) {
  background-color: #40a9ff;
}

.submit-button:disabled {
  background-color: #bfbfbf;
  cursor: not-allowed;
}

.loading {
  margin-top: 8px;
  font-size: 14px;
  color: #666;
}

.input-with-button {
  display: flex;
  gap: 8px;
  align-items: center;
}

.user-id-input {
  flex: 1; /* 让输入框占据剩余空间 */
  padding: 8px 12px;
  font-size: 16px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
  min-width: 0; /* 防止 flex 子项溢出 */
}

.query-button {
  padding: 8px 16px;
  font-size: 14px;
  background-color: #52c41a;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  white-space: nowrap; /* 👈 关键：禁止文字换行 */
  min-width: 60px;      /* 可选：确保按钮有最小宽度 */
}

.query-button:hover:not(:disabled) {
  background-color: #73d13d;
}

.query-button:disabled {
  background-color: #bfbfbf;
  cursor: not-allowed;
}
</style>