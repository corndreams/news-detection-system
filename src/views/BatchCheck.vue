<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Upload } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import mammoth from 'mammoth'

interface NewsInput {
  id: number;
  content: string;
}

interface CheckResult {
  filename: string;
  status: string;
  result: string;
}

const inputMode = ref('text')
const fileList = ref<any[]>([])
const results = ref<CheckResult[]>([])
const loading = ref(false)
const newsInputs = ref<NewsInput[]>([{ id: 1, content: '' }])
const checkMode = ref('pro')

const handleAddNews = () => {
  newsInputs.value.push({
    id: newsInputs.value.length + 1,
    content: ''
  })
}

const handleRemoveNews = (id: number) => {
  if (newsInputs.value.length > 1) {
    newsInputs.value = newsInputs.value.filter(item => item.id !== id)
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
    fileList.value = fileList.value.filter(f => f.uid !== uploadFile.uid)
    return false
  }

  try {
    let content = ''
    if (fileExtension === 'txt') {
      // 处理 txt 文件
      const reader = new FileReader()
      content = await new Promise((resolve, reject) => {
        reader.onload = (e) => {
          if (e.target?.result) {
            resolve(e.target.result as string)
          } else {
            reject(new Error('Failed to read file'))
          }
        }
        reader.onerror = reject
        reader.readAsText(file)
      })
    } else if (fileExtension === 'docx') {
      // 处理 docx 文件
      const arrayBuffer = await file.arrayBuffer()
      const result = await mammoth.extractRawText({ arrayBuffer })
      content = result.value
    }

    // 将文件添加到文件列表
    fileList.value.push(uploadFile)

    // 清空之前的新闻输入
    if (newsInputs.value.length === 1 && !newsInputs.value[0].content) {
      newsInputs.value = []
    }

    // 将文件内容添加到新闻列表
    newsInputs.value.push({
      id: newsInputs.value.length + 1,
      content: content
    })

    return false
  } catch (error) {
    console.error('文件读取错误：', error)
    ElMessage.error('文件读取失败，请重试')
    fileList.value = fileList.value.filter(f => f.uid !== uploadFile.uid)
    return false
  }
}

// 处理文件移除
const handleFileRemove = (file: any) => {
  const index = fileList.value.findIndex(f => f.uid === file.uid)
  if (index !== -1) {
    fileList.value.splice(index, 1)
    newsInputs.value.splice(index, 1)
    if (newsInputs.value.length === 0) {
      newsInputs.value = [{ id: 1, content: '' }]
    }
  }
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

const handleCheck = async () => {
  if (inputMode.value === 'text') {
    // 检查是否有空的输入框
    const emptyInputs = newsInputs.value.some(item => !item.content.trim())
    if (emptyInputs) {
      ElMessage.warning('请填写所有新闻内容')
      return
    }
  } else {
    // 文件模式下检查是否有文件上传
    if (newsInputs.value.length <= 1 && !newsInputs.value[0].content) {
      ElMessage.warning('请上传文件')
      return
    }
  }

  loading.value = true
  results.value = [] // 清空之前的结果

  try {
    // 创建所有新闻的请求数组
    const requests = newsInputs.value.map((newsInput, index) => {
      const params = new URLSearchParams()
      params.append('message', newsInput.content)
      params.append('userId', '123123')  // 使用固定的userid
      params.append('model', checkMode.value)

      return axios({
        method: 'post',
        url: 'https://jc.lovemq.com/detection/api',
        data: params.toString(),
        timeout: 180000,
        withCredentials: true,  // 允许跨域携带cookie
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization'
        }
      }).then(response => {
        if (response.data.code === 1) {
          const result = response.data.data.resultJson
          return {
            filename: inputMode.value === 'text' ? `新闻${newsInput.id}` : fileList.value[index]?.raw?.name || `新闻${newsInput.id}`,
            status: '检测完成',
            result: result.isNews === 'true' && result.decide === 'true' ? '真实新闻' : '虚假新闻'
          }
        } else {
          return {
            filename: inputMode.value === 'text' ? `新闻${newsInput.id}` : fileList.value[index]?.raw?.name || `新闻${newsInput.id}`,
            status: '检测失败',
            result: '检测失败'
          }
        }
      }).catch(() => ({
        filename: inputMode.value === 'text' ? `新闻${newsInput.id}` : fileList.value[index]?.raw?.name || `新闻${newsInput.id}`,
        status: '检测失败',
        result: '请求失败'
      }))
    })

    // 并发执行所有请求
    const allResults = await Promise.all(requests)
    results.value = allResults
    ElMessage.success('批量检测完成')
  } catch (error) {
    console.error('检测失败：', error)
    ElMessage.error('检测失败，请重试')
  } finally {
    loading.value = false
  }
}

// 生成分析报告
const generateReport = () => {
  if (results.value.length === 0) {
    ElMessage.warning('暂无检测结果')
    return
  }

  let reportContent = '新闻检测分析报告\n\n'
  reportContent += `生成时间：${new Date().toLocaleString()}\n`
  reportContent += `检测模式：${checkMode.value === 'pro' ? '准确优先' : checkMode.value === 'r1' ? '均衡模式' : '速度优先'}\n\n`

  // 添加每条新闻的检测结果
  results.value.forEach((result, index) => {
    reportContent += `=== 第${index + 1}条新闻 ===\n`
    reportContent += `文件名：${result.filename}\n`
    reportContent += `状态：${result.status}\n`
    reportContent += `检测结果：${result.result}\n`
    reportContent += `新闻内容：\n${newsInputs.value[index].content}\n\n`
  })

  // 生成统计信息
  const totalCount = results.value.length
  const fakeCount = results.value.filter(r => r.result === '虚假新闻').length
  const realCount = results.value.filter(r => r.result === '真实新闻').length
  const failCount = results.value.filter(r => r.status === '检测失败').length

  reportContent += '=== 统计信息 ===\n'
  reportContent += `总检测数量：${totalCount}\n`
  reportContent += `真实新闻数量：${realCount}\n`
  reportContent += `虚假新闻数量：${fakeCount}\n`
  reportContent += `检测失败数量：${failCount}\n`
  reportContent += `真实率：${((realCount / totalCount) * 100).toFixed(2)}%\n`
  reportContent += `虚假率：${((fakeCount / totalCount) * 100).toFixed(2)}%\n`

  // 创建并下载文件
  const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `新闻检测报告_${new Date().toISOString().split('T')[0]}.txt`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="batch-check-container">
    <div class="page-title-header">
      <div class="page-title">批量新闻检测</div>
    </div>

    <!-- 切换按钮 -->
    <div class="switch-mode">
      <el-radio-group v-model="inputMode" size="large">
        <el-radio-button label="text">上传文字</el-radio-button>
        <el-radio-button label="file">上传文件</el-radio-button>
      </el-radio-group>
      <el-select v-model="checkMode" class="mode-select" size="large">
        <el-option label="准确优先" value="pro" />
        <el-option label="均衡模式" value="r1" />
        <el-option label="速度优先" value="v3" />
      </el-select>
    </div>

    <!-- 文字输入区域 -->
    <div v-if="inputMode === 'text'" class="text-input-area">
      <div v-for="(item, index) in newsInputs" :key="item.id" class="news-input-item">
        <div class="input-header">
          <div class="input-number">第{{ index + 1 }}篇</div>
          <el-button v-if="newsInputs.length > 1" type="danger" link @click="handleRemoveNews(item.id)">删除</el-button>
        </div>
        <el-input v-model="item.content" type="textarea" :rows="6" placeholder="请输入需要检测的新闻内容..." resize="none"
          :disabled="loading" />
      </div>

      <!-- 添加按钮 -->
      <div class="add-news">
        <div class="add-button" @click="handleAddNews">
          <el-icon>
            <Plus />
          </el-icon>
        </div>
      </div>
    </div>

    <!-- 文件上传区域 -->
    <div v-else class="file-upload-container">
      <div class="upload-area" :class="{ 'loading-area': loading }">
        <el-upload class="upload-component" drag action="#" :auto-upload="false" :show-file-list="true"
          :file-list="fileList" :before-upload="beforeUpload" :on-change="handleFileUpload"
          :on-remove="handleFileRemove" accept=".txt,.docx" multiple>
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
      </div>
    </div>

    <!-- 检测按钮 -->
    <div class="action-buttons">
      <el-button type="primary" class="check-button" round @click="handleCheck" :loading="loading" :disabled="loading">
        {{ loading ? '检测中...' : '开始检测' }}
      </el-button>
    </div>

    <!-- 检测结果区域 -->
    <div v-if="results.length" class="results-section">
      <div class="section-header">
        <h2>检测结果</h2>
      </div>
      <el-table :data="results" style="width: 100%">
        <el-table-column prop="filename" label="文件名" />
        <el-table-column prop="status" label="状态" />
        <el-table-column prop="result" label="结果">
          <template #default="{ row }">
            <span :class="{ 'fake-result': row.result === '虚假新闻' }">
              {{ row.result }}
            </span>
          </template>
        </el-table-column>
      </el-table>
      <div class="download-section">
        <el-button type="primary" class="download-button" round @click="generateReport">
          下载详细分析报告
        </el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.batch-check-container {
  margin: 0 auto;
  margin-top: 50px;
  width: 100%;
  max-width: 1200px;
  padding: 0 20px;
  box-sizing: border-box;
}

.page-title-header {
  border-bottom: 3px solid #00C9A7;
  margin-bottom: 30px;
}

.page-title {
  width: 180px;
  height: 50px;
  line-height: 50px;
  background-color: rgb(0, 201, 167);
  color: white;
  font-size: 20px;
  padding-left: 24px;
  clip-path: polygon(0% 0%, 92% 0, 92% 80%, 100% 80%, 92% 100%, 49% 100%, 0 100%);
}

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

.text-input-area {
  max-width: 1200px;
  margin: 0 auto;
  border-radius: 8px;
  margin-top: 30px;
  background: linear-gradient(rgb(206, 224, 244), rgb(240, 247, 255));
  margin-bottom: 30px;
  padding: 20px;
  gap: 20px;
}

.news-input-item {
  margin-bottom: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.input-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #EBEEF5;
}

.input-number {
  font-size: 16px;
  color: #303133;
  font-weight: 500;
}

.text-input-area :deep(.el-textarea__inner) {
  border: none;
  padding: 20px;
  font-size: 16px;
  color: #333;
  background: #fff;
}

.text-input-area :deep(.el-textarea__inner:focus) {
  box-shadow: none;
}

.add-news {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.add-button {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #00C9A7;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-button:hover {
  transform: scale(1.1);
  background: #00b396;
}

/* 文件上传区域样式 */
.file-upload-container {
  margin-top: 30px;
}

.upload-area {
  background: linear-gradient(rgb(206, 224, 244), rgb(240, 247, 255));
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.el-upload-dragger {
  background: none;
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.upload-icon {
  width: 80px;
  height: 80px;
  margin: auto;
  border-radius: 50%;
  background: rgba(0, 201, 167, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00C9A7;
}

.upload-text {
  font-size: 16px;
  color: #606266;
}

.upload-tip {
  font-size: 14px;
  color: #909399;
}

:deep(.el-upload-dragger) {
  width: 100%;
  height: auto;
  border: 2px dashed #00C9A7;
  background: #fff;
}

:deep(.el-upload-dragger:hover) {
  border-color: #00b396;
}

/* 其他样式保持不变 */
.action-buttons {
  text-align: center;
  margin: 30px 0;
}

.check-button {
  font-size: 20px;
  width: 200px;
  height: 50px;
  background-color: #00C9A7;
  border-color: #00C9A7;
}

.check-button:hover {
  background-color: #00b396;
  border-color: #00b396;
}

.results-section {
  margin-top: 50px;
  background: linear-gradient(rgb(206, 224, 244), rgb(240, 247, 255));
  border-radius: 18px;
  padding: 30px;
  margin-bottom: 50px;
}

.section-header {
  margin-bottom: 20px;
}

.section-header h2 {
  font-size: 20px;
  color: #303133;
  margin: 0;
  position: relative;
  padding-left: 12px;
}

.section-header h2::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 16px;
  background: #00C9A7;
  border-radius: 2px;
}

.fake-result {
  color: #F56C6C;
}

.download-section {
  text-align: center;
  margin-top: 30px;
}

.download-button {
  font-size: 18px;
  width: 240px;
  height: 50px;
  background-color: #00C9A7;
  border-color: #00C9A7;
}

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

:deep(.el-table) {
  background: transparent;
}

:deep(.el-table tr) {
  background: rgba(255, 255, 255, 0.5) !important;
}

:deep(.el-table th) {
  background: rgba(255, 255, 255, 0.7) !important;
}

:deep(.el-table--enable-row-hover .el-table__body tr:hover > td) {
  background: rgba(255, 255, 255, 0.7) !important;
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
</style>