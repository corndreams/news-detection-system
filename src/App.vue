<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useRoute } from 'vue-router'
import { useMenuStore } from '@/stores/menuStore'
import { useUserStore } from '@/stores/userStore'
import LoginDialog from '@/components/LoginDialog.vue'

const route = useRoute()
const menuStore = useMenuStore()
const userStore = useUserStore()

setElementStyle() //初始化主题色
function setElementStyle() {
  const el = document.documentElement
  el.style.setProperty('--el-color-primary', 'rgb(0, 201, 167)')
  el.style.setProperty('--el-color-primary-light-5', 'rgb(0, 201, 167)')
}

// 检查登录状态
const checkLoginStatus = () => {
  const token = localStorage.getItem('token')
  const rememberMe = localStorage.getItem('rememberMe') === 'true'
  const loginTime = parseInt(localStorage.getItem('loginTime') || '0')
  const currentTime = new Date().getTime()
  const twoHours = 2 * 60 * 60 * 1000 // 2小时的毫秒数
  const EightHours = 8 * 60 * 60 * 1000 // 2小时的毫秒数

  if (token) {
    if (rememberMe && (currentTime - loginTime) <= EightHours) {
      // 选择了记住我，保持登录状态
      userStore.login(
        token,
        localStorage.getItem('username') || '',
        localStorage.getItem('email') || ''
      )
    } else if (!rememberMe && (currentTime - loginTime) <= twoHours) {
      // 未选择记住我，但仍在2小时内，保持登录状态
      userStore.login(
        token,
        localStorage.getItem('username') || '',
        localStorage.getItem('email') || ''
      )
    } else if (!rememberMe && (currentTime - loginTime) > twoHours) {
      // 未选择记住我且超过2小时，清除登录状态
      userStore.logout()
      localStorage.removeItem('token')
      localStorage.removeItem('loginTime')
      localStorage.removeItem('rememberMe')
      localStorage.removeItem('userId')
      localStorage.removeItem('username')
      localStorage.removeItem('email')
      localStorage.removeItem('avatar')
      localStorage.removeItem('phoneNumber')
      localStorage.removeItem('sex')
      localStorage.removeItem('status')
    } else if (rememberMe && (currentTime - loginTime) > EightHours) {
      // 选择记住我且超过8小时，清除登录状态
      userStore.logout()
      localStorage.removeItem('token')
      localStorage.removeItem('loginTime')
      localStorage.removeItem('rememberMe')
      localStorage.removeItem('userId')
      localStorage.removeItem('username')
      localStorage.removeItem('email')
      localStorage.removeItem('avatar')
      localStorage.removeItem('phoneNumber')
      localStorage.removeItem('sex')
      localStorage.removeItem('status')
    }
  }
}

onMounted(() => {
  checkLoginStatus()
})

// 监听路由变化，更新激活菜单
watch(() => route.path, (newPath) => {
  menuStore.setActiveIndex(newPath)
  // 页面回到顶部
  window.scrollTo({
    top: 0,
    // behavior: 'smooth' // 平滑滚动
  })
}, { immediate: true })

const searchText = ref('')
const loginDialogVisible = ref(false)

// 处理登出
const handleLogout = () => {
  userStore.logout()
  // 清除所有存储的数据
  localStorage.removeItem('token')
  localStorage.removeItem('loginTime')
  localStorage.removeItem('rememberMe')
  localStorage.removeItem('userId')
  localStorage.removeItem('username')
  localStorage.removeItem('email')
  localStorage.removeItem('avatar')
  localStorage.removeItem('phoneNumber')
  localStorage.removeItem('sex')
  localStorage.removeItem('status')
  ElMessage.success('已退出登录')
  // 刷新页面
  window.location.reload()
}

</script>

<template>
  <el-container class="layout-container">
    <el-header>
      <nav class="nav-header">
        <div class="logo-container">
          <div class="logo" style="height: 46px;">新闻检验系统</div>
          <br>
          <div class="logo-bt" style="height: 10px;"></div>
        </div>
        <el-menu mode="horizontal" :router="true" class="nav-menu" :default-active="menuStore.activeIndex">
          <el-menu-item index="/">首页</el-menu-item>
          <el-menu-item index="/single">单篇新闻检测</el-menu-item>
          <el-menu-item index="/batch">批量新闻检测</el-menu-item>
          <el-menu-item index="/other">其他</el-menu-item>
          <el-menu-item index="/my">我的</el-menu-item>
        </el-menu>
        <div class="nav-right">
          <el-input v-model="searchText" placeholder="请输入关键字" class="search-input">
            <template #append>
              <el-button :icon="Search" />
            </template>
          </el-input>
          <template v-if="!userStore.isLoggedIn">
            <el-button class="login-btn" @click="loginDialogVisible = true">登录/注册</el-button>
          </template>
          <template v-else>
            <el-button class="login-btn" @click="handleLogout">退出登录</el-button>
          </template>
          <el-button>通知</el-button>
        </div>
      </nav>
    </el-header>
    <el-main class="main-content">
      <router-view></router-view>
    </el-main>
    <div class="footer">
      <div class="footer-content">
        <div class="footer-section">
          <h3>关于我们</h3>
          <p>我们致力于为您提供准确、及时的工具，帮助您在海量信息中快速识别可信的新闻来源，避免误导和虚假信息的干扰。</p>
        </div>
        <div class="footer-section">
          <h3>联系我们</h3>
          <p>电话：12456346543</p>
          <p>邮箱：3663663666@qq.com</p>
          <!-- <p>电话：15918086549</p>
          <p>邮箱：3653601084@qq.com</p> -->
        </div>
      </div>
    </div>
    <!-- 登录/注册弹窗 -->
    <LoginDialog v-model:visible="loginDialogVisible" />
  </el-container>
</template>

<style scoped>
.layout-container {
  min-height: 100vh;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.nav-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  /* background-color: rgb(0,132,255); */
}

.logo-container {
  background-color: rgb(0, 201, 167);
  /* padding: 0 30px; */
  height: 81px;
  width: 270px;
  /* display: flex; */
  align-items: center;
  margin-left: -20px;
  clip-path: polygon(0% 0%, 96% 0, 96% 85%, 100% 85%, 96% 100%, 49% 100%, 0 100%);
}

.logo {
  display: block;
  padding: 0 20px;
  font-size: 36px;
  /* height: 85px; */
  line-height: 85px;
  font-weight: bold;
  color: #FFFFFF;
}

.nav-menu {
  flex: 1;
  color: #ffffff;
  font-size: 18px;
  margin: 0 30px;
  background-color: rgb(0, 132, 255);
}

.el-menu-item {
  color: #000000;
  font-size: 18px;
}

.el-menu--horizontal>.el-menu-item.is-active {
  border-bottom: 4px solid rgb(0, 201, 167);
  color: rgb(0, 201, 167) !important;
}

.el-menu--horizontal>.el-sub-menu .el-sub-menu__title {
  color: #000;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-input {
  width: 300px;
  border-radius: 80px;
}

.el-header {
  background-color: rgb(0, 132, 255);
  padding: 0 20px;
}

.el-menu--horizontal.el-menu {
  border: 0px;
}

.footer {
  width: 100%;
  background-color: #333333;
  padding: 40px 0;
  margin-top: auto;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  gap: 40px;
  box-sizing: border-box;
}

.footer-section {
  flex: 1;
}

.footer-section h3 {
  color: #ffffff;
  font-size: 20px;
  margin-bottom: 20px;
  font-weight: normal;
}

.footer-section p {
  color: #999999;
  font-size: 14px;
  line-height: 1.8;
  margin: 8px 0;
}

.login-dialog :deep(.el-dialog__header) {
  display: none;
}

.login-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.login-form {
  padding: 30px;
  /* border-radius: 20px; */
}

.login-form h2 {
  text-align: center;
  color: #00C9A7;
  font-size: 24px;
  margin-bottom: 30px;
}

.login-form-content {
  width: 100%;
}

.login-form-content :deep(.el-input__wrapper) {
  border-radius: 20px;
}

.remember-row {
  /* display: flex; */
  /* justify-content: space-between;
  align-items: center; */
  margin: 20px 0;
}

.checkbox-agree {
  margin-right: 10px;
  display: inline-block;
}

.links {
  /* align-items: center; */
  gap: 8px;
}

.links a {
  /* align-items: center; */
  color: #00C9A7;
  gap: 8px;
}

.login-button {
  width: 100%;
  height: 40px;
  background-color: #00C9A7;
  border-color: #00C9A7;
}

.login-button:hover {
  background-color: #00b396;
  border-color: #00b396;
}



.verify-btn {
  /* margin-left: 10px; */
  padding: 5px 10px;
  border-radius: 0 20px 20px 0;
  background-color: #00C9A7;
  color: white;
  border: none;
}

.verify-btn:hover {
  background-color: #00b396;
}

.input-tip {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
  padding-left: 10px;
}

.switch-mode {
  text-align: center;
  margin-top: 20px;
  color: #666;
}

.remember-row .links {
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.login-form-content :deep(.el-input__wrapper) {
  padding-right: 0;
}

.login-form-content :deep(.el-input-group__append) {
  padding: 0;
  border: none;
  background: none;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  color: #000;
  font-size: 14px;
}

.user-info:hover {
  color: #00C9A7;
}

.user-btn,
.logout-btn {
  display: none;
}

.login-btn {
  background-color: #ffffff;
  border-color: #a8a8a8;
  color: rgb(72, 72, 72);
  /* border-radius: 20px; */
  padding: 8px 20px;
}

.login-btn:hover {
  background-color: #c1c1c1;
  border-color: #a0a0a0;
}
</style>
