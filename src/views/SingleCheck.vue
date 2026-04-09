<script setup lang="ts">
import { ref } from 'vue'
import { Upload, Warning, CircleCheckFilled } from '@element-plus/icons-vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import mammoth from 'mammoth'

const inputMode = ref('text')
const inputText = ref('')
const isnews = ref('')
const isExpanded = ref(false)
const analysisContent = ref('')
const probability = ref('')
const loading = ref(false)
const checkMode = ref('pro')
const fileList = ref([])

const handleCheck = async () => {
  if (!inputText.value.trim()) {
    ElMessage.warning('请输入需要检测的新闻内容')
    return
  }

  loading.value = true
  try {
    // 创建请求参数
    const params = new URLSearchParams()
    params.append('message', inputText.value)
    params.append('userId', '123123')  // 使用固定的userid
    params.append('model', 'pro')       // 使用固定的model值

    const response = await axios({
      method: 'post',
      url: 'https://jc.lovemq.com/detection/api',
      data: params.toString(),  // 将参数转换为字符串
      timeout: 180000,
      withCredentials: true,  
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      }
    })

    if (response.data.code === 1) {
      const result = response.data.data.resultJson
      analysisContent.value = result.analyse
      probability.value = result.trueProbability

      // 设置新闻状态
      if (result.isNews === 'true' && result.decide === 'true') {
        isnews.value = 'real'
      } else {
        isnews.value = 'Eorr'
      }

      ElMessage.success('检测完成')
    } else {
      ElMessage.error('检测失败')
    }
  } catch (error: any) {
    console.error('请求失败：', error)
    if (error.response) {
      console.error('错误状态码：', error.response.status)
      console.error('错误信息：', error.response.data)
      ElMessage.error(`请求失败：${error.response.data.error || '请稍后重试'}`)
    } else {
      ElMessage.error('请求失败，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}

// 处理文件上传
const handleFileUpload = async (uploadFile: any) => {
  // 获取实际的文件对象
  const file = uploadFile.raw

  // 获取文件扩展名
  const fileExtension = file.name.split('.').pop()?.toLowerCase()

  // 检查文件扩展名
  if (!['txt', 'docx'].includes(fileExtension || '')) {
    ElMessage.error('只支持上传 txt、docx 格式的文件')
    return false
  }

  try {
    if (fileExtension === 'txt') {
      // 处理 txt 文件
      const reader = new FileReader()
      reader.onload = (e) => {
        if (e.target?.result) {
          inputText.value = e.target.result as string
          console.log('TXT文件内容：', inputText.value)
        }
      }
      reader.readAsText(file)
    } else if (fileExtension === 'docx') {
      // 处理 docx 文件
      const arrayBuffer = await file.arrayBuffer()
      const result = await mammoth.extractRawText({ arrayBuffer })
      inputText.value = result.value
      console.log('DOCX文件内容：', inputText.value)
    }
  } catch (error) {
    console.error('文件读取错误：', error)
    ElMessage.error('文件读取失败，请重试')
    return false
  }
  return false
}

// 处理文件上传前的验证
const beforeUpload = (file: File) => {
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB!')
    return false
  }
  return true
}
</script>

<template>
  <div class="single-check-container">
    <div class="page-title-header">
      <div class="page-title">单篇新闻检测</div>
    </div>

    <!-- 切换按钮 -->
    <div class="switch-mode">
      <el-radio-group v-model="inputMode" size="large">
        <el-radio-button label="text">文字输入</el-radio-button>
        <el-radio-button label="file">文件上传</el-radio-button>
      </el-radio-group>
      <el-select v-model="checkMode" class="mode-select" size="large">
        <el-option label="准确优先" value="pro" />
        <el-option label="均衡模式" value="r1" />
        <el-option label="速度优先" value="v3" />
      </el-select>
    </div>

    <!-- 文字输入区域 -->
    <div v-if="inputMode === 'text'" class="text-input-area">
      <el-input v-model="inputText" type="textarea" :rows="10" placeholder="请输入需要检测的新闻内容..." resize="none"
        :disabled="loading" />
      <el-button type="primary" class="check-button" round @click="handleCheck" :loading="loading" :disabled="loading">
        {{ loading ? '检测中...' : '开始检测' }}
      </el-button>
    </div>

    <!-- 文件上传区域 -->
    <div v-else class="upload-area" :class="{ 'loading-area': loading }">
      <el-upload class="upload-component" drag action="#" :auto-upload="false" :show-file-list="true"
        :file-list="fileList" :before-upload="beforeUpload" :on-change="handleFileUpload" accept=".txt,.docx">
        <div class="upload-icon">
          <el-icon :size="40" color="#00C9A7">
            <Upload />
          </el-icon>
        </div>
        <div class="upload-text">拖拽文件到此区域或点击上方图标导入文件</div>
        <template #tip>
          <div class="upload-tip">支持上传 txt、docx 格式文件，文件大小不超过 10MB</div>
        </template>
      </el-upload>
      <el-button type="primary" class="check-button" round @click="handleCheck" :loading="loading" :disabled="loading">
        {{ loading ? '检测中...' : '开始检测' }}
      </el-button>
    </div>

    <!-- 检测反馈区 -->
    <div class="feedback-section">
      <div class="page-title-header">
        <div class="section-title">检测反馈区</div>
      </div>

      <!-- AI生成提示 -->
      <div v-if="isnews === 'Eorr'" class="alert-message ai-alert">
        <el-icon class="alert-icon">
          <Warning />
        </el-icon>
        <span>该篇新闻有误，请注意甄别</span>
      </div>

      <!-- 真实新闻提示 -->
      <div v-else-if="isnews === 'real'" class="alert-message real-alert">
        <el-icon class="alert-icon">
          <CircleCheckFilled />
        </el-icon>
        <span>该篇新闻真实存在</span>
      </div>

      <div v-else class="alert-message no-alert">
        <!-- <el-icon class="alert-icon"><CircleCheckFilled /></el-icon> -->
        <span>&nbsp;&nbsp;&nbsp;请先上传新闻</span>
      </div>
      <!-- 详细分析报告 -->
      <div v-if="isnews" class="analysis-report">
        <div class="report-title">
          详细分析报告
          <span class="probability" v-if="probability">真实率：{{ probability }}</span>
        </div>
        <div class="report-content" :class="{ 'expanded': isExpanded }">
          <p>{{ analysisContent }}</p>
        </div>
        <div class="expand-button" @click="isExpanded = !isExpanded">
          {{ isExpanded ? '收起' : '点击展开' }}
        </div>
      </div>

      <!-- 添加加载中的反馈区域 -->
      <div v-if="loading" class="loading-feedback">
        <el-card class="loading-card">
          <div class="loading-content">
            <el-icon class="loading-icon" :size="40">
              <svg viewBox="0 0 1024 1024" class="loading">
                <path d="M512 64a448 448 0 110 896 448 448 0 010-896zm0 820a372 372 0 100-744 372 372 0 000 744z"
                  fill="#E6E6E6" />
                <path d="M512 140a372 372 0 0162 738V140c-20.8 0-41.6 0-62 0z" fill="#00C9A7" />
              </svg>
            </el-icon>
            <div class="loading-text">正在进行新闻检测分析，请耐心等待...</div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<style scoped>
.single-check-container {
  margin: 0 auto;
  margin-top: 50px;
  width: 100%;
  max-width: 1200px;
  padding: 0 20px;
  box-sizing: border-box;
}

.page-title-header {
  border-bottom: 3px solid #00C9A7;
}

.page-title {
  width: 180px;
  height: 50px;
  /* text-align: center; */
  line-height: 50px;
  background-color: rgb(0, 201, 167);
  color: white;
  font-size: 20px;
  padding-left: 24px;
  /* margin-bottom: 30px; */
  clip-path: polygon(0% 0%, 92% 0, 92% 80%, 100% 80%, 92% 100%, 49% 100%, 0 100%);
}


.upload-area {
  max-width: 1200px;
  height: 500px;
  margin: 0 auto;
  margin-top: 30px;
  margin-bottom: 30px;
  background: linear-gradient(rgb(206, 224, 244), rgb(240, 247, 255));
  border-radius: 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  box-shadow: 0 6px 12px 0 rgba(0, 0, 0, 0.05);
}

.upload-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  margin: auto;
  background-color: rgba(0, 201, 167, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.upload-icon:hover {
  transform: scale(1.05);
  background-color: rgba(0, 201, 167, 0.2);
}

.upload-text {
  color: #666;
  font-size: 18px;
}

.check-button {
  font-size: 20px;
  width: 200px;
  height: 50px;
  background-color: #00C9A7;
  border-color: #00C9A7;
  border-radius: 20px;
  margin-bottom: 30px;
}

.check-button:hover {
  background-color: #00b396;
  border-color: #00b396;
}

.feedback-section {
  margin-top: 50px;
  margin-bottom: 50px;
}

.section-title {
  width: 160px;
  height: 50px;
  line-height: 50px;
  background-color: rgb(0, 201, 167);
  color: white;
  font-size: 20px;
  padding-left: 20px;
  clip-path: polygon(0% 0%, 92% 0, 92% 80%, 100% 80%, 92% 100%, 49% 100%, 0 100%);
}

.alert-message {
  margin-top: 30px;
  padding: 16px 20px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
}

.ai-alert {
  background-color: #FFF2F2;
  color: #FF4D4F;
}

.real-alert {
  background-color: #F6FFED;
  color: #52C41A;
}

.no-alert {
  background-color: #ffffff;
  color: #000000;
  margin-bottom: 80px;
}

.alert-icon {
  font-size: 20px;
}

.analysis-report {
  margin-top: 30px;
  /* background-color: white; */
  background-color: rgb(250, 251, 255);
  border-radius: 8px;
  overflow: hidden;
}

.report-title {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 10px;
  font-size: 18px;
  color: #333;
  margin-bottom: 15px;
}

.report-content {
  max-height: 150px;
  overflow: hidden;
  transition: max-height 0.3s ease;
  background-color: rgb(250, 251, 255);
  padding: 20px;
  border-radius: 8px;
  white-space: pre-wrap;
  /* 保持文本格式 */
  line-height: 1.6;
}

.report-content.expanded {
  max-height: 1200px;
}

.expand-button {
  text-align: center;
  color: #00C9A7;
  padding: 10px;
  cursor: pointer;
  transition: color 0.3s ease;
}

.expand-button:hover {
  color: #00b396;
}

.download-button {
  display: block;
  width: 240px;
  height: 50px;
  margin: 50px auto 0;
  font-size: 19px;
  background-color: #00C9A7;
  border-color: #00C9A7;
  margin-bottom: 100px;
}

.download-button:hover {
  background-color: #00b396;
  border-color: #00b396;
}

/* 添加新的样式 */
.switch-mode {
  text-align: center;
  margin: 30px 0;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  max-width: 1200px;
  margin-left: auto;
  margin-right: auto;
}

.mode-select {
  width: 120px;
  position: absolute;
  right: 20px;
}

:deep(.el-select .el-input__wrapper) {
  background-color: #fff;
  border-color: #00C9A7;
}

:deep(.el-select .el-input__wrapper:hover) {
  border-color: #00b396;
}

:deep(.el-select .el-input__wrapper.is-focus) {
  border-color: #00C9A7;
  box-shadow: 0 0 0 1px #00C9A7;
}

.text-input-area {
  max-width: 1200px;
  margin: 0 auto;
  margin-top: 30px;
  margin-bottom: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.text-input-area :deep(.el-textarea__inner) {
  background: linear-gradient(rgb(206, 224, 244), rgb(240, 247, 255));
  border: none;
  border-radius: 18px;
  padding: 20px;
  font-size: 16px;
  color: #333;
  resize: none;
  box-shadow: 0 6px 12px 0 rgba(0, 0, 0, 0.05);
}

.text-input-area :deep(.el-textarea__inner:focus) {
  box-shadow: 0 6px 16px 0 rgba(0, 0, 0, 0.08);
}

/* 修改上传区域样式以匹配文字输入区域 */
.upload-area {
  max-width: 1200px;
  height: 400px;
  margin: 0 auto;
  margin-top: 30px;
  margin-bottom: 30px;
  background: linear-gradient(rgb(206, 224, 244), rgb(240, 247, 255));
  border-radius: 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  box-shadow: 0 6px 12px 0 rgba(0, 0, 0, 0.05);
}

/* 统一按钮样式 */
.check-button {
  font-size: 20px;
  width: 200px;
  height: 50px;
  background-color: #00C9A7;
  border-color: #00C9A7;
  margin-top: 20px;
  border-radius: 20px;
}

.check-button:hover {
  background-color: #00b396;
  border-color: #00b396;
}

/* 单选按钮组样式 */
:deep(.el-radio-button__inner) {
  background-color: #fff;
  border-color: #00C9A7;
  color: #00C9A7;
}

:deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  background-color: #00C9A7;
  border-color: #00C9A7;
  box-shadow: -1px 0 0 0 #00C9A7;
}

:deep(.el-radio-button:first-child .el-radio-button__inner) {
  border-left-color: #00C9A7;
}

:deep(.el-radio-button__inner:hover) {
  color: #00b396;
}

.probability {
  font-size: 14px;
  color: #00C9A7;
  margin-left: 10px;
}

/* 添加新的样式 */
.loading-area {
  opacity: 0.7;
  pointer-events: none;
}

.loading-feedback {
  margin-top: 30px;
}

.loading-card {
  background: rgb(250, 251, 255);
  border: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px;
  gap: 20px;
}

.loading-icon {
  color: #00C9A7;
}

.loading-text {
  color: #666;
  font-size: 16px;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.loading {
  animation: rotate 1s linear infinite;
}

/* 禁用状态样式 */
:deep(.el-textarea.is-disabled .el-textarea__inner) {
  background: linear-gradient(rgb(206, 224, 244), rgb(240, 247, 255));
  opacity: 0.7;
  cursor: not-allowed;
}

:deep(.el-button.is-loading) {
  background-color: #00C9A7;
  border-color: #00C9A7;
  opacity: 0.8;
}

.upload-component {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.upload-tip {
  color: #666;
  font-size: 14px;
  margin-top: 10px;
}

:deep(.el-upload-dragger) {
  width: 100%;
  height: 100%;
  background: transparent;
  border: none;
}

:deep(.el-upload-dragger:hover) {
  border: none;
}
</style>