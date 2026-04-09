<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Timer, Setting, Message, Plus, Loading } from '@element-plus/icons-vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'

// 从 localStorage 获取用户信息和 token
const userInfo = ref({
  id: localStorage.getItem('userId') || '',
  name: localStorage.getItem('username') || '',
  email: localStorage.getItem('email') || '',
  avatar: localStorage.getItem('avatar') || '',
  phoneNumber: localStorage.getItem('phoneNumber') || '',
  sex: localStorage.getItem('sex') || '',
  status: localStorage.getItem('status') || ''
})

const activeMenu = ref('检测记录')

// 分页参数
const pageNum = ref(1)
const pageSize = ref(20)
const total = ref(0)
const loading = ref(false)

// 检测记录数据结构
interface Record {
  id: number;
  content: string;
  result: string;
  createTime: string;
  date: string;
  report?: string;
  title?: string;
  trueProbability?: string;
}

const checkRecords = ref<Record[]>([])

// 获取检测记录
const fetchCheckRecords = async () => {
  try {
    loading.value = true
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.error('请先登录')
      return
    }

    const response = await axios.get('https://jc.lovemq.com/detection/page', {
      params: {
        page: pageNum.value,
        size: pageSize.value
      },
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.data.code === 1) {
      const records = response.data.data.records
      checkRecords.value = records.map((record: any) => ({
        id: record.id,
        content: record.content,
        result: record.resultJson.decide === 'true' ? '真实' : '虚假',
        createTime: record.completedAt,
        date: record.completedAt.split('T')[0],
        report: record.resultJson.analyse,
        title: record.resultJson.title,
        trueProbability: record.resultJson.trueProbability
      }))
      total.value = response.data.data.total
    } else {
      ElMessage.error(response.data.msg || '获取检测记录失败')
    }
  } catch (error) {
    console.error('获取检测记录失败:', error)
    ElMessage.error('获取检测记录失败，请重试')
  } finally {
    loading.value = false
  }
}

// 页面加载时获取检测记录
onMounted(() => {
  fetchCheckRecords()
})

// 每个记录的展开状态
const expandedRecords = ref(new Set())

// 切换展开状态
const toggleExpand = (date: string, index: number) => {
  const key = `${date}-${index}`
  if (expandedRecords.value.has(key)) {
    expandedRecords.value.delete(key)
  } else {
    expandedRecords.value.add(key)
  }
}

// 截取文本
const truncateText = (text: string, length: number) => {
  if (text.length <= length) return text
  return text.slice(0, length) + '...'
}

// 按日期分组的记录
const groupedRecords = computed(() => {
  const groups: { [key: string]: typeof checkRecords.value } = {}
  checkRecords.value.forEach(record => {
    if (!groups[record.date]) {
      groups[record.date] = []
    }
    groups[record.date].push(record)
  })
  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0])) // 按日期降序排序
})

const switchMenu = (menu: string) => {
  activeMenu.value = menu
}

// 添加问题类型选项
const problemTypes = ref([
  { label: '技术咨询', value: 'tech' },
  { label: '功能异常', value: 'function' },
  { label: '内容有误', value: 'content' },
  { label: '意见建议', value: 'suggestion' },
  { label: '其他', value: 'other' }
])

const selectedType = ref('')
const feedbackContent = ref('')
const contactInfo = ref('')

const handleSubmitFeedback = () => {
  console.log('提交反馈')
}

// 处理页码变化
const handleCurrentChange = (val: number) => {
  pageNum.value = val
  fetchCheckRecords()
}

// 处理每页条数变化
const handleSizeChange = (val: number) => {
  pageSize.value = val
  pageNum.value = 1 // 重置页码
  fetchCheckRecords()
}

// 个人设置相关状态
const showEditInfoDialog = ref(false)
const showEditPasswordDialog = ref(false)
const editForm = ref({
  name: userInfo.value.name,
  phoneNumber: userInfo.value.phoneNumber,
  sex: userInfo.value.sex
})
const passwordForm = ref({
  newPassword: '',
  confirmPassword: '',
  captcha: '',
  captchaKey: '',
  captchaImage: '',
  emailCode: ''
})

// 发送邮箱验证码按钮状态
const sendEmailCodeBtn = ref({
  loading: false,
  disabled: false,
  text: '发送验证码',
  timer: null as any
})

// 获取图形验证码
const getCaptcha = async () => {
  try {
    const response = await axios.get('https://jc.lovemq.com/captcha/photo-captcha')
    if (response.data.code === 1) {
      passwordForm.value.captchaKey = response.data.data.key
      passwordForm.value.captchaImage = response.data.data.image
    }
  } catch (error) {
    console.error('获取验证码失败:', error)
  }
}

// 发送邮箱验证码
const sendEmailCode = async () => {
  if (!passwordForm.value.captcha) {
    ElMessage.error('请输入图形验证码')
    return
  }

  try {
    sendEmailCodeBtn.value.loading = true
    const response = await axios.get('https://jc.lovemq.com/captcha/mail-captcha', {
      params: {
        email: userInfo.value.email,
        checkCodeKey: passwordForm.value.captchaKey,
        checkCode: passwordForm.value.captcha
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

// 处理修改基本信息
const handleEditInfo = () => {
  showEditInfoDialog.value = true
}

// 处理修改密码
const handleEditPassword = () => {
  showEditPasswordDialog.value = true
  getCaptcha()
}

// 保存修改的基本信息
const saveEditInfo = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.error('请先登录')
      return
    }

    // 转换性别值为数字
    const sexValue = editForm.value.sex === '男' ? 1 : 0

    const response = await axios.post('https://jc.lovemq.com/user/updateUser', null, {
      params: {
        name: editForm.value.name,
        phoneNumber: editForm.value.phoneNumber,
        sex: sexValue
      },
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.data.code === 1) {
      // 更新本地存储的用户信息
      localStorage.setItem('username', editForm.value.name)
      localStorage.setItem('phoneNumber', editForm.value.phoneNumber)
      localStorage.setItem('sex', editForm.value.sex)

      // 更新当前页面的用户信息
      userInfo.value.name = editForm.value.name
      userInfo.value.phoneNumber = editForm.value.phoneNumber
      userInfo.value.sex = editForm.value.sex

      showEditInfoDialog.value = false
      ElMessage.success('修改成功')
    } else {
      ElMessage.error(response.data.msg || '修改失败')
    }
  } catch (error) {
    console.error('修改失败:', error)
    ElMessage.error('修改失败，请重试')
  }
}

// 保存修改的密码
const saveEditPassword = async () => {
  try {
    if (!passwordForm.value.captcha) {
      ElMessage.error('请输入图形验证码')
      return
    }
    if (!passwordForm.value.emailCode) {
      ElMessage.error('请输入邮箱验证码')
      return
    }
    if (!passwordForm.value.newPassword) {
      ElMessage.error('请输入新密码')
      return
    }
    if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
      ElMessage.error('两次输入的密码不一致')
      return
    }
    if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/.test(passwordForm.value.newPassword)) {
      ElMessage.error('密码必须包含字母和数字，且长度不小于6位')
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.error('请先登录')
      return
    }

    const response = await axios.post('https://jc.lovemq.com/user/changePassword', null, {
      params: {
        newPassword: passwordForm.value.newPassword,
        emailCode: passwordForm.value.emailCode
      },
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.data.code === 1) {
      showEditPasswordDialog.value = false
      ElMessage.success('密码修改成功')
      // 清空表单
      passwordForm.value = {
        newPassword: '',
        confirmPassword: '',
        captcha: '',
        captchaKey: '',
        captchaImage: '',
        emailCode: ''
      }
    } else {
      ElMessage.error(response.data.msg || '密码修改失败')
      // 刷新图形验证码
      getCaptcha()
    }
  } catch (error) {
    console.error('密码修改失败:', error)
    ElMessage.error('密码修改失败，请重试')
  }
}
</script>

<template>
  <div class="my-container">
    <!-- 左侧用户信息 -->
    <div class="user-sidebar">
      <div class="user-info-section">
        <div class="avatar-container">
          <img :src="userInfo.avatar || 'https://blog.corndreams.ink/wp-content/uploads/2025/01/tou.png'" alt="用户头像"
            class="avatar">
        </div>
        <div class="username">{{ userInfo.name }}</div>
      </div>
      <div class="menu-list">
        <div class="menu-item" :class="{ active: activeMenu === '检测记录' }" @click="switchMenu('检测记录')">
          <el-icon>
            <Timer />
          </el-icon>
          检测记录
        </div>
        <div class="menu-item" :class="{ active: activeMenu === '个人设置' }" @click="switchMenu('个人设置')">
          <el-icon>
            <Setting />
          </el-icon>
          个人设置
        </div>
        <div class="menu-item" :class="{ active: activeMenu === '反馈中心' }" @click="switchMenu('反馈中心')">
          <el-icon>
            <Message />
          </el-icon>
          反馈中心
        </div>
      </div>
    </div>

    <!-- 右侧内容区 -->
    <div class="content-area">
      <div v-if="activeMenu === '检测记录'" class="records-container">
        <div class="records-list" v-loading="loading">
          <div v-for="[date, records] in groupedRecords" :key="date" class="date-group">
            <div class="date-header">{{ date }}</div>
            <div v-for="(record, index) in records" :key="record.id" class="record-card">
              <div class="record-header">
                <div class="record-title">
                  <div v-if="record.title" class="title-text">{{ record.title }}</div>
                  <div class="content-text">{{ truncateText(record.content, 100) }}</div>
                </div>
                <div class="record-tag" :class="record.result === '真实' ? 'tag-true' : 'tag-false'">
                  {{ record.result }}
                </div>
              </div>
              <div v-if="expandedRecords.has(`${date}-${index}`)" class="record-content">
                <div class="report-section">
                  <div class="report-label">新闻内容：</div>
                  <div class="full-content">{{ record.content }}</div>
                  <div class="report-label">检测报告：</div>
                  <div class="report-text">{{ record.report }}</div>
                  <div class="report-label report-gl">真实概率：<span class="probability-text">{{ record.trueProbability ||
                    '0%'
                      }}
                    </span>
                  </div>
                </div>
              </div>
              <div class="record-footer">
                <el-link type="primary" class="expand-link" @click="toggleExpand(date, index)">
                  {{ expandedRecords.has(`${date}-${index}`) ? '收起' : '展开详情' }}
                </el-link>
              </div>
            </div>
          </div>
          <div v-if="!loading && checkRecords.length === 0" class="empty-tip">
            暂无检测记录
          </div>
        </div>
        <div v-if="!loading && checkRecords.length > 0" class="pagination-container">
          <el-pagination v-model:current-page="pageNum" v-model:page-size="pageSize" :page-sizes="[5, 10, 20, 40]"
            :total="total" :popper-class="'custom-pagination-dropdown'" layout="sizes, prev, pager, next, jumper, total"
            @size-change="handleSizeChange" @current-change="handleCurrentChange" class="pagination">
            <template #total>
              共 {{ total }} 条
            </template>
            <template #sizes>
              <span style="margin-right: 4px;">每页</span>
            </template>
          </el-pagination>
        </div>
      </div>

      <div v-if="activeMenu === '个人设置'" class="settings-container">
        <!-- <div class="settings-header">
          <h2>个人设置</h2>
        </div> -->
        <!-- 基本信息展示 -->
        <div class="info-section">
          <div class="info-header">基本信息</div>
          <div class="info-content">
            <div class="info-item">
              <span class="info-label">头像：</span>
              <div class="avatar-preview">
                <img :src="userInfo.avatar || 'https://blog.corndreams.ink/wp-content/uploads/2025/01/tou.png'"
                  alt="用户头像" class="avatar">
              </div>
            </div>
            <div class="info-item">
              <span class="info-label">用户名：</span>
              <span class="info-value">{{ userInfo.name }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">手机号：</span>
              <span class="info-value">{{ userInfo.phoneNumber || '未设置' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">性别：</span>
              <span class="info-value">{{ userInfo.sex || '未设置' }}</span>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="action-buttons">
          <el-button type="primary" @click="handleEditInfo">修改基本信息</el-button>
          <el-button type="primary" @click="handleEditPassword">修改密码</el-button>
        </div>

        <!-- 修改基本信息弹框 -->
        <el-dialog v-model="showEditInfoDialog" title="修改基本信息" width="500px" class="edit-dialog">
          <el-form :model="editForm" label-width="80px">
            <el-form-item label="用户名">
              <el-input v-model="editForm.name" placeholder="请输入用户名" />
            </el-form-item>
            <el-form-item label="手机号">
              <el-input v-model="editForm.phoneNumber" placeholder="请输入手机号" />
            </el-form-item>
            <el-form-item label="性别">
              <el-select v-model="editForm.sex" placeholder="请选择性别">
                <el-option label="男" value="男" />
                <el-option label="女" value="女" />
              </el-select>
            </el-form-item>
          </el-form>
          <template #footer>
            <span class="dialog-footer">
              <el-button @click="showEditInfoDialog = false">取消</el-button>
              <el-button type="primary" @click="saveEditInfo">保存</el-button>
            </span>
          </template>
        </el-dialog>

        <!-- 修改密码弹框 -->
        <el-dialog v-model="showEditPasswordDialog" title="修改密码" width="500px" class="edit-dialog">
          <el-form :model="passwordForm" label-width="100px">
            <el-form-item label="图形验证码">
              <el-input v-model="passwordForm.captcha" placeholder="请输入图形验证码">
                <template #append>
                  <img :src="passwordForm.captchaImage" class="captcha-image" @click="getCaptcha" alt="验证码" />
                </template>
              </el-input>
            </el-form-item>
            <el-form-item label="邮箱验证码">
              <el-input v-model="passwordForm.emailCode" placeholder="请输入邮箱验证码">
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
            <el-form-item label="新密码">
              <el-input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码" show-password />
            </el-form-item>
            <el-form-item label="确认密码">
              <el-input v-model="passwordForm.confirmPassword" type="password" placeholder="请再次输入新密码" show-password />
            </el-form-item>
          </el-form>
          <template #footer>
            <span class="dialog-footer">
              <el-button @click="showEditPasswordDialog = false">取消</el-button>
              <el-button type="primary" @click="saveEditPassword">保存</el-button>
            </span>
          </template>
        </el-dialog>
      </div>

      <!-- 反馈中心内容 -->
      <div v-if="activeMenu === '反馈中心'" class="feedback-container">
        <div class="feedback-header">
          留言反馈
          <span class="feedback-subtitle">请留下您的问题，我们将为您提供更好的服务！</span>
        </div>

        <div class="feedback-form">
          <div class="form-group">
            <div class="form-label">问题类型</div>
            <el-select v-model="selectedType" placeholder="请选择问题类型" class="type-select"
              popper-class="feedback-select-dropdown">
              <el-option v-for="type in problemTypes" :key="type.value" :label="type.label" :value="type.value" />
            </el-select>
          </div>

          <div class="form-group">
            <div class="form-label">请详细述说问题</div>
            <el-input v-model="feedbackContent" type="textarea" :rows="6" placeholder="请详细描述您遇到的问题或建议"
              class="feedback-textarea" />
            <div class="upload-section">
              <el-upload action="#" :auto-upload="false" :show-file-list="false" class="upload-trigger">
                <div class="upload-box">
                  <el-icon class="upload-icon">
                    <Plus />
                  </el-icon>
                  <div class="upload-text">上传问题截图(可选)</div>
                  <div class="upload-hint">支持扩展名：.png .jpg .jpeg</div>
                </div>
              </el-upload>
            </div>
          </div>

          <div class="form-group">
            <div class="form-label">联系方式</div>
            <el-input v-model="contactInfo" placeholder="请输入邮箱" class="contact-input" />
          </div>

          <div class="form-actions">
            <el-button type="primary" class="submit-btn" @click="handleSubmitFeedback">
              确认提交
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.my-container {
  display: flex;
  gap: 20px;
  max-width: 1200px;
  margin: 30px auto;
  padding: 0 20px;
  min-height: calc(100vh - 180px);
  /* 减去头部和底部的高度 */
}

.user-sidebar {
  width: 280px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  overflow: hidden;
  height: fit-content;
  height: calc(100vh - 180px);
  border-radius: 20px;
}

.user-info-section {
  /* background: linear-gradient(120deg, #00C9A7, #00A3FF); */
  background: rgb(218, 231, 249);
  padding: 30px 20px;
  text-align: center;
  color: rgb(0, 0, 0);
}

.avatar-container {
  width: 100px;
  height: 100px;
  margin: 20px auto;
  position: relative;
}

.avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.username {
  text-align: center;
  font-size: 20px;
  color: rgb(0, 0, 0);
  margin-bottom: 10px;
}

.menu-list {
  display: flex;
  flex-direction: column;
  padding: 20px 0;
}

.menu-item {
  padding: 15px 30px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
}

.menu-item.active {
  background-color: rgba(0, 201, 167, 0.1);
  color: #00C9A7;
  border-right: 3px solid #00C9A7;
}

.menu-item:hover {
  background-color: rgba(0, 201, 167, 0.05);
}

.content-area {
  flex: 1;
  background: rgb(218, 231, 249);
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  padding: 30px;
  margin-bottom: 20px;
  border-radius: 20px;
  height: calc(100vh - 180px);
  width: calc(100vw - 400px);
  /* 统一高度 */
  overflow: hidden;
  /* 防止内容溢出 */
}

/* 为所有右侧模块容器添加统一的滚动样式 */
.records-container,
.settings-container,
.feedback-container {
  height: 100%;
  overflow-y: auto;
  padding-right: 10px;
}

/* 统一滚动条样式 */
.records-container::-webkit-scrollbar,
.settings-container::-webkit-scrollbar,
.feedback-container::-webkit-scrollbar {
  width: 6px;
}

.records-container::-webkit-scrollbar-thumb,
.settings-container::-webkit-scrollbar-thumb,
.feedback-container::-webkit-scrollbar-thumb {
  background-color: #E0E0E0;
  border-radius: 3px;
}

.records-container::-webkit-scrollbar-track,
.settings-container::-webkit-scrollbar-track,
.feedback-container::-webkit-scrollbar-track {
  background-color: #F5F5F5;
  border-radius: 3px;
}

/* 移除之前的固定高度设置 */
.records-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.records-list {
  flex: 1;
  overflow-y: auto;
  padding-right: 10px;
  margin-bottom: 80px;
}

/* 修改遮罩层样式 */
:deep(.el-loading-mask) {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 80px !important;
  /* 留出分页栏的空间 */
  background-color: rgba(255, 255, 255, 0.9) !important;
  z-index: 100 !important;
}

.pagination-container {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgb(218, 231, 249);
  padding: 20px 0;
  display: flex;
  justify-content: center;
  z-index: 101;
}

.date-group {
  margin-bottom: 30px;
}

.date-header {
  font-size: 16px;
  color: #666;
  padding: 10px 0;
  margin-bottom: 15px;
  position: relative;
  padding-left: 15px;
}

.date-header::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 16px;
  background-color: #00C9A7;
  border-radius: 2px;
}

.record-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #EBEEF5;
  margin-bottom: 15px;
  transition: all 0.3s;
}

.record-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.record-title {
  font-size: 18px;
  color: #333;
  font-weight: 500;
}

.record-tag {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 14px;
}

.tag-true {
  background-color: #F6FFED;
  color: #52C41A;
}

.tag-false {
  background-color: #FFF2F2;
  color: #FF4D4F;
}

.record-content {
  color: #878787;
  line-height: 1.6;
  margin: 15px 0;
  font-size: 15px;
  padding: 0 20px;
}

.report-section {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 15px;
  margin: 10px 0;
}

.report-label {
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  font-size: 14px;
}

.report-gl {
  margin-top: 14px;
}

.full-content {
  color: #666;
  margin-bottom: 15px;
  line-height: 1.6;
}

.report-text {
  color: #666;
  line-height: 1.6;
  white-space: pre-wrap;
}

.record-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.expand-link {
  color: #00C9A7;
}

.load-more {
  text-align: center;
  color: #999;
  padding: 20px 0;
}

.settings-container {
  padding: 20px;
}

.settings-header {
  margin-bottom: 30px;
}

.settings-header h2 {
  font-size: 24px;
  color: #333;
  margin: 0;
}

.info-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.info-header {
  font-size: 18px;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.info-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-item {
  display: flex;
  align-items: center;
}

.info-label {
  width: 80px;
  color: #666;
  font-size: 16px;
}

.info-value {
  color: #333;
  font-size: 16px;
}

.avatar-preview {
  width: 80px;
  height: 80px;
}

.avatar-preview .avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.action-buttons {
  display: flex;
  gap: 20px;
  margin-top: 30px;
}

.action-buttons .el-button {
  width: 150px;
  height: 40px;
  border-radius: 20px;
}

.edit-dialog :deep(.el-dialog__body) {
  padding: 20px 30px;
}

.edit-dialog :deep(.el-form-item) {
  margin-bottom: 20px;
}

.edit-dialog :deep(.el-input__wrapper) {
  border-radius: 8px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.feedback-container {
  height: 100%;
  padding: 20px;
}

.feedback-header {
  font-size: 24px;
  font-weight: 520;
  color: #1c1c1c;
  margin-bottom: 40px;
}

.feedback-subtitle {
  font-size: 16px;
  margin-left: 10px;
  color: #454545;
  margin-top: 8px;
  font-weight: normal;
}

.feedback-form {
  max-width: 800px;
  margin: 0 auto;
}

.form-group {
  margin-bottom: 30px;
}

.form-label {
  font-size: 18px;
  color: #1a1a1a;
  margin-bottom: 12px;
}

.type-select {
  width: 100%;
}

.type-select :deep(.el-input__wrapper) {
  border-radius: 8px;
}

.feedback-textarea {
  width: 100%;
}

.feedback-textarea :deep(.el-textarea__inner) {
  border-radius: 8px;
  padding: 12px;
  font-size: 14px;
}

.upload-section {
  margin-top: 15px;
}

.upload-box {
  width: 200px;
  height: 120px;
  border: 1px dashed #d9d9d9;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  background: white;
}

.upload-box:hover {
  border-color: #00C9A7;
}

.upload-icon {
  font-size: 24px;
  color: #999;
  margin-bottom: 8px;
}

.upload-text {
  color: #666;
  font-size: 14px;
  margin-bottom: 4px;
}

.upload-hint {
  color: #999;
  font-size: 12px;
}

.contact-input {
  width: 100%;
}

.contact-input :deep(.el-input__wrapper) {
  border-radius: 8px;
}

.form-actions {
  text-align: center;
  margin-top: 40px;
}

.submit-btn {
  width: 200px;
  height: 50px;
  font-size: 20px;
  background-color: #00C9A7;
  border-color: #00C9A7;
  border-radius: 20px;
}

.submit-btn:hover {
  background-color: #00b396;
  border-color: #00b396;
}

:deep(.el-select-dropdown.feedback-select-dropdown) {
  border-radius: 8px;
}

:deep(.el-select-dropdown.feedback-select-dropdown .el-select-dropdown__item.selected) {
  color: #00C9A7;
}

:deep(.el-select-dropdown.feedback-select-dropdown .el-select-dropdown__item:hover) {
  background-color: rgba(0, 201, 167, 0.1);
}

.title-text {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 8px;
  color: #333;
}

.record-title .content-text {
  max-width: 650px;
}

.content-text {
  font-size: 14px;
  color: #666;
}

.probability-text {
  color: #666;
  font-size: 14px;
  margin-top: 8px;
  padding-left: 10px;
}

.empty-tip {
  text-align: center;
  color: #999;
  padding: 40px 0;
  font-size: 14px;
}
</style>