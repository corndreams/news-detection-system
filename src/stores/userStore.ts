import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const isLoggedIn = ref(false)
  const userInfo = ref({
    username: '',
    email: ''
  })

  // 登录
  const login = (token: string, username: string, email: string) => {
    localStorage.setItem('token', token)
    isLoggedIn.value = true
    userInfo.value = { username, email }
  }

  // 登出
  const logout = () => {
    localStorage.removeItem('token')
    isLoggedIn.value = false
    userInfo.value = { username: '', email: '' }
  }

  // 检查登录状态
  const checkLoginStatus = () => {
    const token = localStorage.getItem('token')
    if (token) {
      isLoggedIn.value = true
      // 这里可以添加获取用户信息的逻辑
    }
  }

  return {
    isLoggedIn,
    userInfo,
    login,
    logout,
    checkLoginStatus
  }
}, {
  persist: true
}) 