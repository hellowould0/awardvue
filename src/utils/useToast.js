import { ref } from 'vue'

const toastMessage = ref('')
const toastType = ref('info')
const toastVisible = ref(false)

export function useToast() {
  const showToast = (message, type = 'info') => {
    toastMessage.value = message
    toastType.value = type
    toastVisible.value = true
  }

  return {
    toastMessage,
    toastType,
    toastVisible,
    showToast
  }
}