<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Message, Lock, Loading, User } from '@element-plus/icons-vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/userStore'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits(['update:visible'])
const userStore = useUserStore()

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value)
})

// 监听对话框显示状态
watch(dialogVisible, (newVal) => {
  if (newVal) {
    getCaptcha()
  }
})

const isLoginMode = ref(true)
const loginForm = ref({
  username: '',
  password: '',
  captcha: '',
  captchaKey: '',
  captchaImage: '',
  rememberMe: false
})
const registerForm = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  captcha: '',
  captchaKey: '',
  captchaImage: '',
  emailCode: '',
  agreeTerms: false
})

// 发送邮箱验证码按钮状态
const sendEmailCodeBtn = ref({
  loading: false,
  disabled: false,
  text: '发送验证码',
  timer: null as any

})

// 表单验证规则
const registerRules = {
  username: [
    { required: true, message: '请输入用户名' },
    { min: 3, max: 20, message: '用户名长度在3到20个字符之间' },
    { pattern: /^[a-zA-Z0-9_-]+$/, message: '用户名只能包含字母、数字、下划线和横线' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址' },
    {
      pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      message: '请输入正确的邮箱格式'
    }
  ],
  password: [
    { required: true, message: '请输入密码' },
    { min: 6, message: '密码长度不能小于6位' },
    {
      pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/,
      message: '密码必须包含字母和数字'
    }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码' },
    {
      validator: (_rule: any, value: string, callback: Function) => {
        if (value !== registerForm.value.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      }
    }
  ],
  captcha: [
    { required: true, message: '请输入图形验证码' }
  ],
  emailCode: [
    { required: true, message: '请输入邮箱验证码' }
  ]
}

const loginRules = {
  username: [
    { required: true, message: '请输入用户名' }
  ],
  password: [
    { required: true, message: '请输入密码' }
  ],
  captcha: [
    { required: true, message: '请输入图形验证码' }
  ]
}

const registerFormRef = ref()
const loginFormRef = ref()

// 获取图形验证码
const getCaptcha = async () => {
  try {
    const response = await axios.get('https://jc.lovemq.com/captcha/photo-captcha')
    if (response.data.code === 1) {
      if (isLoginMode.value) {
        loginForm.value.captchaKey = response.data.data.key
        loginForm.value.captchaImage = response.data.data.image
      } else {
        registerForm.value.captchaKey = response.data.data.key
        registerForm.value.captchaImage = response.data.data.image
      }
    }
  } catch (error) {
    console.error('获取验证码失败:', error)
  }
}

// 发送邮箱验证码
const sendEmailCode = async () => {
  // 先验证邮箱格式
  try {
    await registerFormRef.value.validateField('email')
  } catch (error: any) {
    ElMessage.error(error.fields?.email?.[0]?.message || '请输入正确的邮箱')
    return
  }

  if (!registerForm.value.captcha) {
    ElMessage.error('请输入图形验证码')
    return
  }

  try {
    sendEmailCodeBtn.value.loading = true
    const response = await axios.get('https://jc.lovemq.com/captcha/mail-captcha', {
      params: {
        email: registerForm.value.email,
        checkCodeKey: registerForm.value.captchaKey,
        checkCode: registerForm.value.captcha
      }
    })

    if (response.data.code === 1) {
      ElMessage.success('验证码已发送，请查收')
      // 开始倒计时
      let countdown = 60
      sendEmailCodeBtn.value.disabled = true
      sendEmailCodeBtn.value.timer = setInterval(() => {
        if (countdown > 0) {
          sendEmailCodeBtn.value.text = `${countdown}秒后重试`
          countdown--
        } else {
          clearInterval(sendEmailCodeBtn.value.timer)
          sendEmailCodeBtn.value.disabled = false
          sendEmailCodeBtn.value.text = '发送验证码'
        }
      }, 1000)
    } else {
      ElMessage.error(response.data.msg || '发送失败')
      // 刷新图形验证码
      getCaptcha()
    }
  } catch (error) {
    ElMessage.error('发送失败，请重试')
    console.error('发送邮箱验证码失败:', error)
  } finally {
    sendEmailCodeBtn.value.loading = false
  }
}

const switchMode = () => {
  isLoginMode.value = !isLoginMode.value
  getCaptcha()
}

const handleClose = () => {
  emit('update:visible', false)
}

// 处理登录
const handleLogin = async () => {
  try {
    await loginFormRef.value.validate()

    const response = await axios({
      method: 'post',
      url: 'https://jc.lovemq.com/user/login',
      data: {
        userName: loginForm.value.username,
        passWord: loginForm.value.password,
        checkKey: loginForm.value.captchaKey,
        checkCode: loginForm.value.captcha
      },
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })
    if (response.data.code === null) {
      // 存储 token
      localStorage.setItem('token', response.data.msg)

      // 存储登录时间和记住我状态
      localStorage.setItem('loginTime', new Date().getTime().toString())
      localStorage.setItem('rememberMe', loginForm.value.rememberMe.toString())

      // 存储用户信息
      const userData = response.data.data
      localStorage.setItem('userId', userData.id.toString())
      localStorage.setItem('username', userData.name)
      localStorage.setItem('email', userData.email || '')
      localStorage.setItem('avatar', userData.avatar || '')
      localStorage.setItem('phoneNumber', userData.phoneNumber || '')
      localStorage.setItem('sex', userData.sex || '')
      localStorage.setItem('status', userData.status.toString())

      // 使用store管理登录状态
      userStore.login(
        response.data.msg, // token
        userData.name,    // username
        userData.email    // email
      )

      ElMessage.success('登录成功')
      // 关闭对话框
      dialogVisible.value = false
      // 清空表单
      loginForm.value = {
        username: '',
        password: '',
        captcha: '',
        captchaKey: '',
        captchaImage: '',
        rememberMe: false
      }
      // 刷新验证码
      getCaptcha()
      // 刷新页面
      window.location.reload()
    } else {
      ElMessage.error(response.data.msg || '登录失败')
      // 刷新验证码
      getCaptcha()
    }
  } catch (error: any) {
    if (error?.fields) {
      // 表单验证错误
      const fields = error.fields as Record<string, Array<{ message: string }>>
      const firstError = Object.values(fields)[0]?.[0]?.message
      if (firstError) {
        ElMessage.error(firstError)
      }
    } else if (error?.response?.data?.msg) {
      // 接口返回的错误
      ElMessage.error(error.response.data.msg)
      // 刷新验证码
      getCaptcha()
    } else {
      // 其他错误
      ElMessage.error('登录失败，请重试')
      console.error('登录失败:', error)
    }
  }
}

// 处理注册
const handleRegister = async () => {
  try {
    if (!registerForm.value.agreeTerms) {
      ElMessage.error('请阅读并同意服务协议')
      return
    }

    await registerFormRef.value.validate()

    const response = await axios.post('https://jc.lovemq.com/user/registration', null, {
      params: {
        username: registerForm.value.username,
        password: registerForm.value.password,
        email: registerForm.value.email,
        emailCode: registerForm.value.emailCode
      }
    })

    if (response.data.code === 1) {
      ElMessage.success('注册成功')
      // 注册成功后切换到登录模式
      isLoginMode.value = true
      // 清空注册表单
      registerForm.value = {
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        captcha: '',
        captchaKey: '',
        captchaImage: '',
        emailCode: '',
        agreeTerms: false
      }
    } else {
      ElMessage.error(response.data.msg || '注册失败')
    }
  } catch (error: any) {
    if (error?.fields) {
      // 表单验证错误
      const fields = error.fields as Record<string, Array<{ message: string }>>
      const firstError = Object.values(fields)[0]?.[0]?.message
      if (firstError) {
        ElMessage.error(firstError)
      }
    } else if (error?.response?.data?.msg) {
      // 接口返回的错误
      ElMessage.error(error.response.data.msg)
    } else {
      // 其他错误
      ElMessage.error('注册失败，请重试')
    }
  }
}
</script>

<template>
  <el-dialog v-model="dialogVisible" width="460px" :show-close="false" class="login-dialog" @close="handleClose">
    <div class="login-form">
      <h2>{{ isLoginMode ? '账号登录' : '账号注册' }}</h2>

      <!-- 登录表单 -->
      <el-form v-if="isLoginMode" ref="loginFormRef" :model="loginForm" :rules="loginRules"
        :hide-required-asterisk="true" :show-message="false" class="login-form-content">
        <el-form-item prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入用户名" :prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" :prefix-icon="Lock"
            show-password />
        </el-form-item>
        <el-form-item prop="captcha">
          <el-input v-model="loginForm.captcha" placeholder="请输入图形验证码">
            <template #append>
              <img :src="loginForm.captchaImage" class="captcha-image" @click="getCaptcha" alt="验证码" />
            </template>
          </el-input>
        </el-form-item>
        <div class="remember-row">
          <el-checkbox v-model="loginForm.rememberMe">记住我</el-checkbox>
          <div class="links">
            <el-link type="primary" class="register-link" @click="switchMode">立即注册 </el-link>
          </div>
        </div>
        <el-button type="primary" class="login-button" round @click="handleLogin">登录</el-button>
      </el-form>

      <!-- 注册表单 -->
      <el-form v-else ref="registerFormRef" :model="registerForm" :rules="registerRules" :hide-required-asterisk="true"
        :show-message="false" class="login-form-content">
        <el-form-item prop="username">
          <el-input v-model="registerForm.username" placeholder="请输入用户名" :prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="email">
          <el-input v-model="registerForm.email" placeholder="请输入邮箱" :prefix-icon="Message">
            <template #append>
              <div class="verify-btn" :class="{ 'verify-btn-disabled': sendEmailCodeBtn.disabled }"
                @click="sendEmailCode" :disabled="sendEmailCodeBtn.disabled || sendEmailCodeBtn.loading">
                <el-icon v-if="sendEmailCodeBtn.loading" class="is-loading">
                  <Loading />
                </el-icon>
                <span>{{ sendEmailCodeBtn.text }}</span>
              </div>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item prop="captcha">
          <el-input v-model="registerForm.captcha" placeholder="请输入图形验证码">
            <template #append>
              <img :src="registerForm.captchaImage" class="captcha-image" @click="getCaptcha" alt="验证码" />
            </template>
          </el-input>
        </el-form-item>
        <el-form-item prop="emailCode">
          <el-input v-model="registerForm.emailCode" placeholder="请输入邮箱验证码" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="registerForm.password" type="password" placeholder="请输入密码" :prefix-icon="Lock"
            show-password />
        </el-form-item>
        <el-form-item prop="confirmPassword">
          <el-input v-model="registerForm.confirmPassword" type="password" placeholder="请再次输入密码" :prefix-icon="Lock"
            show-password />
        </el-form-item>
        <div class="remember-row">
          <el-checkbox class="checkbox-agree" v-model="registerForm.agreeTerms">已阅读并同意</el-checkbox>
          <div class="links">
            <a>《新闻检验系统的服务协议》</a>
            <a>《新闻检验系统的隐私协议》</a>
            <a>《儿童隐私权保护指引》</a>
          </div>
        </div>
        <el-button type="primary" class="login-button" round @click="handleRegister">注册</el-button>
        <div class="switch-mode">
          已有账号？<el-link type="primary" @click="switchMode">立即登录</el-link>
        </div>
      </el-form>
    </div>
  </el-dialog>
</template>

<style scoped>
.login-dialog :deep(.el-dialog__header) {
  display: none;
}

.login-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.login-form {
  padding: 30px;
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

.login-form-content :deep(.el-form-item) {
  margin-bottom: 20px;
}

.login-form-content :deep(.el-input__wrapper) {
  height: 44px;
  border-radius: 22px;
  padding-right: 0;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
}

.login-form-content :deep(.el-input-group--append .el-input__wrapper) {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.login-form-content :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #00C9A7 inset;
}

.login-form-content :deep(.el-input__inner) {
  height: 44px;
  font-size: 14px;
}

.login-form-content :deep(.el-input__prefix) {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-form-content :deep(.el-input__prefix-inner) {
  font-size: 18px;
  color: #909399;
}

.remember-row {
  margin: 20px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.checkbox-agree {
  margin-right: 10px;
  display: inline-block;
}

.links {
  gap: 8px;
}

.links a {
  color: #00C9A7;
  gap: 8px;
  font-size: 14px;
  text-decoration: none;
  margin-bottom: 4px;
  display: block;
}

.links a:hover {
  color: #00b396;
}

.login-button {
  width: 100%;
  height: 44px;
  background-color: #00C9A7;
  border-color: #00C9A7;
  font-size: 16px;
  border-radius: 22px;
}

.login-button:hover {
  background-color: #00b396;
  border-color: #00b396;
}

.verify-btn {
  height: 44px;
  min-width: 100px;
  padding: 0 16px;
  border-radius: 0 22px 22px 0;
  background-color: #00C9A7;
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  white-space: nowrap;
  transition: all 0.3s;
}

.verify-btn:hover {
  background-color: #00b396;
}

.verify-btn-disabled {
  background-color: #a8e0d6 !important;
  cursor: not-allowed !important;
}

.verify-btn .is-loading {
  margin-right: 4px;
}

.captcha-image {
  height: 44px;
  cursor: pointer;
  border-radius: 0 22px 22px 0;
  border: 1px solid #dcdfe6;
  border-left: none;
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
  font-size: 14px;
}

.remember-row .links {
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.login-form-content :deep(.el-input-group__append) {
  padding: 0;
  border: none;
  background: none;
  box-shadow: none;
}

.login-form-content :deep(.el-checkbox__label) {
  font-size: 14px;
  color: #666;
}

.login-form-content :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background-color: #00C9A7;
  border-color: #00C9A7;
}

.login-form-content :deep(.el-link) {
  font-size: 14px;
}

.login-form-content :deep(.el-link:hover) {
  color: #00b396;
}

.login-form-content :deep(.el-link.el-link--primary) {
  color: #00C9A7;
}

.login-form-content :deep(.el-link.el-link--primary:hover) {
  color: #00b396;
}
</style>

<script lang="ts">
export default {
  name: 'LoginDialog'
}
</script>