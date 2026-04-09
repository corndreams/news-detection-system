import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useMenuStore = defineStore('menu', () => {
  const activeIndex = ref('/')

  function setActiveIndex(index: string) {
    activeIndex.value = index
  }

  return {
    activeIndex,
    setActiveIndex
  }
}, {
  persist: true // 启用持久化存储
}) 