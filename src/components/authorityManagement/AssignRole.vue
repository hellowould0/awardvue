<template>
  <div class="assign-role">
    <h2>为用户分配角色</h2>

    <!-- 简易消息提示框 -->
    <div v-if="toastMessage" class="toast" :class="toastType">
      {{ toastMessage }}
    </div>

    <!-- 主布局：左右并排 -->
    <div class="main-layout">
      <!-- 左侧：查询区域 -->
      <div class="query-section">
        <label for="user-id">用户 ID</label>
        <div class="input-with-button">
          <input
            id="user-id"
            v-model="userId"
            type="text"
            placeholder="请输入用户ID"
            :disabled="loading"
          />
          <button type="button" @click="handleQuery" :disabled="!userId || loading">
            {{ loading ? '查询中...' : '查询' }}
          </button>
        </div>

        <!-- 查询结果显示区 -->
        <div v-if="userRoles !== null || userAuthorities !== null" class="query-result">
          <h3>当前用户信息</h3>
          <div v-if="userRoles && userRoles.length > 0">
            <strong>角色:</strong>
            <ul>
              <li v-for="(role, index) in userRoles" :key="index">{{ role }}</li>
            </ul>
          </div>
          <div v-if="userAuthorities && userAuthorities.length > 0">
            <strong>权限:</strong>
            <ul>
              <li v-for="(auth, index) in userAuthorities" :key="index">{{ auth }}</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- 右侧：分配角色表单 -->
      <div class="assign-form-wrapper">
        <form @submit.prevent="handleSubmit" class="assign-form">
          <div>
            <label for="role-select">选择角色:</label>
            <select id="role-select" v-model="selectedRole" required :disabled="!userExists">
              <option value="">-- 请选择角色 --</option>
              <option
                v-for="role in activeRoles"
                :key="role.id"
                :value="role.id"
              >
                {{ role.roleName }}
              </option>
            </select>
          </div>
          <button type="submit" :disabled="!userExists || !selectedRole">分配角色</button>
        </form>
          <!-- 角色详情预览区 -->
          <div v-if="selectedRoleDetail" class="role-preview">
            <h3>所选角色详情</h3>
            <p><strong>角色名：</strong>{{ selectedRoleDetail.roleName }}</p>
            <p><strong>描述：</strong>{{ selectedRoleDetail.description }}</p>
            <div v-if="selectedRoleDetail.permissions && selectedRoleDetail.permissions.length > 0">
              <strong>包含权限：</strong>
              <ul>
                <li v-for="(perm, index) in selectedRoleDetail.permissions" :key="index">
                  {{ perm }}
                </li>
              </ul>
            </div>
            <p v-else><em>该角色暂无权限</em></p>
          </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { queryAuthorities, queryAllRoles, queryAuthorityByRole, assignRoleToUser } from '@/api/authority/authorityOpe'

// 角色列表
const availableRoles = ref([])

// 表单数据
const userId = ref('')
const selectedRole = ref('')

// 查询结果
const userRoles = ref(null)       // string[]
const userAuthorities = ref(null) // string[]
const loading = ref(false)
const userExists = ref(false); 

// 新增：角色详情（用于渲染权限）
const selectedRoleDetail = ref(null)

// 简易 Toast
const toastMessage = ref('')
const toastType = ref('info') 

const activeRoles = computed(() => {
  return availableRoles.value.filter(role => role.status === 1)
})

function showToast(message, type = 'info') {
  toastMessage.value = message
  toastType.value = type
  setTimeout(() => {
    toastMessage.value = ''
  }, 5000)
}

async function fetchAvailableRoles() {
  try {
    const response = await queryAllRoles();
    if(response.data.length === 0) {
      showToast('当前无可用角色，请先创建角色', 'info');
      return;
    }
    availableRoles.value = response.data;
    console.log('可用角色列表:', availableRoles.value);
  } catch (error) {
    showToast('获取角色列表失败：' + error.message, 'error');
  }
}

// 查询按钮点击
async function handleQuery() {
  if (!userId.value.trim()) {
    showToast('请输入用户ID', 'error');
    userExists.value = false; // 清空状态
    return;
  }

  loading.value = true;
  userRoles.value = null;
  userAuthorities.value = null;
  userExists.value = false; 

  try {
    flashUserInfo();
    showToast('查询成功', 'success');
    fetchAvailableRoles();
    userExists.value = true;
  } catch (error) {
    userExists.value = false; 
    if (error.response) {
      const { status, data } = error.response;
      if (status === 404) {
        showToast(data?.msg || '用户不存在', 'error');
      } else {
        showToast('查询失败：' + (data?.msg || '未知错误'), 'error');
      }
    } else {
      showToast('网络错误，请重试', 'error');
    }
  } finally {
    loading.value = false;
  }
}

async function flashUserInfo() {
  const response = await queryAuthorities(userId.value);
  userRoles.value = response.data.roles || [];
  userAuthorities.value = response.data.authorities || [];
}

// 👇 新增：监听 selectedRole 变化，自动加载角色详情
watch(selectedRole, async (newRoleId) => {
  if (!newRoleId) {
    selectedRoleDetail.value = null
    return
  }

  try {
    const response = await queryAuthorityByRole(newRoleId)
    selectedRoleDetail.value = response.data // 保存整个角色对象
  } catch (error) {
    showToast('获取角色详情失败：' + (error.response?.data?.msg || error.message), 'error')
    selectedRoleDetail.value = null
  }
})

// 分配角色提交
async function handleSubmit() {
  if (!userId.value || !selectedRole.value) return

  try {
    const response = await assignRoleToUser(userId.value, selectedRole.value)
    showToast(response.message, 'success')
    selectedRole.value = ''
    flashUserInfo() 
  } catch (error) {
    showToast('分配角色失败：' + (error.response?.data?.msg || error.message), 'error')
    return
  }
}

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

.assign-role {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 主布局：左右并排 */
.main-layout {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
  margin-top: 24px;
}

.query-section {
  flex: 1;
  min-width: 300px;
}

.assign-form-wrapper {
  flex: 1;
  min-width: 250px;
  display: flex;
  flex-direction: column;
}

label {
  display: block;
  margin-bottom: 6px;
  font-weight: bold;
}

.input-with-button {
  display: flex;
  gap: 8px;
}

.input-with-button input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.input-with-button button {
  padding: 8px 16px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.input-with-button button:disabled {
  background-color: #a0cfff;
  cursor: not-allowed;
}

.query-result {
  margin-top: 16px;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 6px;
  border: 1px solid #eee;
}

.query-result h3 {
  margin-top: 0;
  margin-bottom: 12px;
  font-size: 1.1em;
}

.query-result ul {
  padding-left: 20px;
  margin: 8px 0;
}

.query-result li {
  margin-bottom: 4px;
}

.assign-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.assign-form select {
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.assign-form button {
  width: 100%;
  padding: 10px;
  background-color: #67c23a;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.assign-form button:disabled {
  background-color: #b3e2a3;
  cursor: not-allowed;
}

.role-preview {
  margin-top: 20px;
  padding: 12px;
  background-color: #f0f9ff;
  border: 1px solid #d9ecff;
  border-radius: 6px;
  font-size: 14px;
}

.role-preview h3 {
  margin-top: 0;
  margin-bottom: 12px;
  color: #1890ff;
}

.role-preview ul {
  padding-left: 20px;
  margin: 8px 0;
}

.role-preview li {
  margin-bottom: 4px;
}
</style>