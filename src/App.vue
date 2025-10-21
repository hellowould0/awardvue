<template>
  <div id="app">
    <router-view />

    <Toast
      v-model:visible="toastVisible"
      :message="toastMessage"
      :type="toastType"
      :duration="5000"
    />
  </div>
</template>

<script setup>
import Toast from '@/components/commonUtils/ToastMessage.vue'
import { useToast } from '@/utils/useToast.js'

// 从 useToast 获取全局状态
const { toastMessage, toastType, toastVisible } = useToast()
</script>

<style>
#app {
  height: 100vh;
  margin: 0;
  padding: 0;
}
</style>
