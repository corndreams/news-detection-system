<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// 模拟新闻数据
const newsData = [
  {
    id: 1,
    head: '虚假新闻案例',
    title: '持续强降雨导致北京卢沟桥坍塌',
    date: '2023-3-20',
    content: '虚假新闻案例:2023年3月20日，持续强降雨导致北京卢沟桥坍塌',
    isFake: true,
    analysis: '新闻提及2023年3月20日北京卢沟桥因持续强降雨坍塌，但权威资料显示，2023年一季度北京及周边地区的自然灾害以干旱、风雹、低温冷冻和雪灾为主，洪涝灾害虽有发生但未提及卢沟桥坍塌事件。此外，2023年7月底至8月初北京确实遭遇极端强降雨（如门头沟区降雨量达580.9毫米），但该时段与新闻所述时间不符。卢沟桥作为国家级重点文物保护单位，若发生坍塌必然引发广泛关注，但查阅政府公开报告及主流媒体均无相关记录，因此判定该新闻为虚假'
  },
  {
    id: 2,
    head: '虚假新闻案例',
    title: '四川广安遭遇9.8级大地震',
    date: '2023-5-8',
    content: '虚假新闻案例:2023年5月8日，四川广安遭遇9.8级大地震',
    isFake: true,
    analysis: '1.地震震级存在明显错误，9.8级地震远超人类观测史上最高记录（1960年智利9.5级地震），且四川地区地质构造不具备发生此类超强地震的条件；2.广安市人民政府官网发布的2023年预算文件及2024-2025年防灾应急相关公告中均无地震灾情记录；3.2023年5月至今的政府工作动态中未见任何灾后重建或应急响应内容，与新闻所述时间存在矛盾。'
  },
  {
    id: 3,
    head: '虚假新闻案例',
    title: '2024年医保缴费新政：职工医保缴费将不再划入个人账户',
    date: '2024-10-21',
    content: '虚假新闻案例:2024年医保缴费新政：职工医保缴费将不再划入个人账户',
    isFake: true,
    analysis: '该新闻宣称“2024年职工医保缴费将不再划入个人账户”属于不实信息。经核查，国家医保局及地方政府已明确辟谣，强调职工医保个人账户制度仍将保留，且保持个人账户结余归属不变、在职职工个人缴费流向不变、退休人员不缴费政策不变三大原则。2024年部分地区的医保政策调整仅涉及缴费年限标准的渐进式改革，例如珠海要求2030年前逐步提高至25年，天津引入视同缴费年限等，均未涉及取消个人账户。目前全国职工医保门诊共济保障改革仍以提升门诊待遇为核心，个人账户制度未发生根本性改变。'
  },
  {
    id: 4,
    head: '新闻中心',
    title: '党的二十届三中全会审议通过《中共中央关于进一步全面深化改革、推进中国式现代化的决定》',
    date: '2024-7-18',
    content: '党的二十届三中全会于2024年7月15日至18日在北京举行。会议审议通过《中共中央关于进一步全面深化改革、推进中国式现代化的决定》。',
    isFake: false,
    analysis: '新闻内容与权威信源完全吻合。央视网2024年7月22日报道及《求是》杂志2024年9月、2025年1月发布的文件均确认：二十届三中全会于2024年7月15日至18日在北京召开，审议通过了《中共中央关于进一步全面深化改革、推进中国式现代化的决定》。多篇官方报道详细阐述了会议议程、决议内容和改革部署，时间节点、文件名称与核心内容均高度一致，具有完整的证据链支撑。'
  },
  {
    id: 5,
    head: '新闻中心',
    title: '2024年9月13日，全国人大常委会会议表决通过了关于实施渐进式延迟法定退休年龄的决定',
    date: '2024-9-13',
    content: '2024年9月13日，全国人大常委会会议表决通过了关于实施渐进式延迟法定退休年龄的决定，从2025年1月1日起，我国将用15年时间，逐步将男职工的法定退休年龄从原60周岁延迟到63周岁，将女职工的法定退休年龄从原50周岁、55周岁，分别延迟到55周岁、58周岁。',
    isFake: false,
    analysis: '新闻内容与权威政府文件完全一致。第十四届全国人大常委会第十一次会议于2024年9月13日正式通过《关于实施渐进式延迟法定退休年龄的决定》，明确自2025年1月1日起分15年逐步调整男女职工法定退休年龄，具体调整方案与新闻描述完全吻合。该决定已通过立法程序并发布于政府官网，文件编号为011378025/2024-34289，具有法律效力。'
  },
  {
    id: 6,
    head: '新闻中心',
    title: '2024年9月4日至6日，近年大规模主场外交——中非合作论坛北京峰会举行。',
    date: '2024-9-6',
    content: '2024年9月4日至6日，近年大规模主场外交——中非合作论坛北京峰会举行。',
    isFake: false,
    analysis: '权威官方报道明确记载，2024年中非合作论坛北京峰会于9月举行，是中国近年来举办的规模最大、外国领导人出席最多的主场外交。多篇官方文章均提及习近平主席出席该峰会，并与非洲领导人举行多场活动，事件时间、性质与新闻文本完全一致。'
  }
]

const newsDetail = ref({
  head: '',
  title: '',
  date: '',
  content: '',
  isFake: false,
  analysis: '',
})

// 推荐新闻数据
const recommendNews = ref([
  { id: 1, title: '2023年3月20日，持续强降雨导致北京卢沟桥坍塌', date: '2025-3-1' },
  { id: 2, title: '某知名企业将大规模裁员，员工集体抗议', date: '2025-3-2' },
  { id: 3, title: '某地发生重大食品安全事件，多人住院', date: '2025-3-3' },
  { id: 4, title: '国家发布新政策，支持中小企业发展', date: '2025-3-4' },
  { id: 5, title: '某地成功举办国际文化交流活动', date: '2025-3-5' },
  { id: 6, title: '科学家发现新型环保材料，可降解塑料替代品', date: '2025-3-6' }
])

// 获取新闻详情的函数
const fetchNewsDetail = (newsId: number) => {
  // 根据ID查找对应的新闻数据
  const foundNews = newsData.find(news => news.id === newsId)

  if (foundNews) {
    // 如果找到对应的新闻，更新详情数据
    newsDetail.value = foundNews

    // 更新推荐新闻，排除当前新闻
    recommendNews.value = newsData
      .filter(news => news.id !== newsId)
      .map(news => ({
        id: news.id,
        title: news.title,
        date: news.date
      }))
  } else {
    // 如果未找到对应的新闻，显示默认数据
    newsDetail.value = {
      head: '新闻不存在',
      title: '未找到相关新闻',
      date: '未知',
      content: '抱歉，您请求的新闻不存在或已被删除。',
      isFake: false,
      analysis: '请返回首页查看其他新闻。'
    }
  }
}

onMounted(() => {
  // 获取路由参数中的新闻ID
  const newsId = Number(route.params.id)
  fetchNewsDetail(newsId)
})

// 监听路由参数变化
watch(() => route.params.id, (newId) => {
  if (newId) {
    fetchNewsDetail(Number(newId))
  }
})

const handleBackHome = () => {
  router.push('/')
}

const handleNextNews = () => {
  // 获取当前新闻ID
  const currentId = Number(route.params.id)

  // 查找当前新闻在数组中的索引
  const currentIndex = newsData.findIndex(news => news.id === currentId)

  // 计算下一篇新闻的索引（如果是最后一篇，则回到第一篇）
  const nextIndex = (currentIndex + 1) % newsData.length

  // 跳转到下一篇新闻
  router.push(`/news/${newsData[nextIndex].id}`)
}
</script>

<template>
  <div class="news-detail-container">
    <div class="page-title-header">
      <div class="page-title">{{ newsDetail.head }}</div>
    </div>
    <div class="news-detail-card">
      <div class="fake-news-alert" :class="{ 'is-fake': newsDetail.isFake }">
        <div class="alert-icon">
          <i class="el-icon-warning"></i>
        </div>
        <div class="alert-content">
          <h2>{{ newsDetail.isFake ? '虚假新闻提醒' : '真实新闻提醒' }}</h2>
          <p>{{ newsDetail.isFake ? '该新闻已被证实为虚假信息，请勿传播' : '该新闻已通过真实性验证' }}</p>
        </div>
      </div>

      <div class="news-header">
        <h1 class="news-title">{{ newsDetail.title }}</h1>
        <div class="news-meta">
          <span class="news-date">发布时间：{{ newsDetail.date }}</span>
          <span class="news-status" :class="{ 'fake': newsDetail.isFake }">
            {{ newsDetail.isFake ? '虚假新闻' : '真实新闻' }}
          </span>
        </div>
      </div>

      <div class="news-content">
        <div class="content-section">
          <h2>新闻内容</h2>
          <p>{{ newsDetail.content }}</p>
        </div>

        <div class="content-section">
          <h2>分析报告</h2>
          <p>{{ newsDetail.analysis }}</p>
        </div>
      </div>

      <div class="action-buttons">
        <el-button type="primary" @click="handleBackHome">返回首页</el-button>
        <el-button type="primary" @click="handleNextNews">下一篇</el-button>
      </div>
    </div>

    <div class="recommend-section">
      <div class="section-header">
        <h2>最新推荐</h2>
      </div>
      <div class="recommend-list">
        <div v-for="(news, index) in recommendNews" :key="index" class="recommend-item"
          @click="router.push(`/news/${news.id}`)">
          <div class="news-dot"></div>
          <span class="news-title">{{ news.title }}</span>
          <span class="news-date">{{ news.date }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-title-header {
  border-bottom: 3px solid #00C9A7;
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

.news-detail-container {
  margin: 0 auto;
  margin-top: 50px;
  width: 100%;
  max-width: 1200px;
  padding: 0 20px;
  box-sizing: border-box;
  margin-bottom: 50px;
}

.news-detail-card {
  margin-top: 40px;
  background: linear-gradient(rgb(206, 224, 244), rgb(240, 247, 255));
  border-radius: 18px;
  padding: 30px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.news-header {
  border-bottom: 2px solid #faf6f6;
  padding-bottom: 20px;
  margin-bottom: 30px;
}

.news-title {
  font-size: 24px;
  color: #303133;
  margin-bottom: 20px;
  font-weight: bold;
}

.news-meta {
  display: flex;
  gap: 20px;
  color: #787a7e;
  font-size: 14px;
  align-items: center;
}

.news-status {
  padding: 2px 8px;
  border-radius: 4px;
  background: #67C23A;
  color: #fff;
  font-size: 12px;
}

.news-status.fake {
  background: #F56C6C;
}

.content-section {
  margin-bottom: 30px;
}

.content-section h2 {
  font-size: 18px;
  color: #303133;
  margin-bottom: 15px;
  font-weight: bold;
  position: relative;
  padding-left: 10px;
}

.content-section h2::before {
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

.content-section p {
  line-height: 1.8;
  color: #606266;
  font-size: 16px;
  margin: 0;
}

.evidence-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.evidence-list li {
  position: relative;
  padding-left: 20px;
  margin-bottom: 10px;
  line-height: 1.8;
  color: #606266;
  font-size: 16px;
}

.evidence-list li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 6px;
  height: 6px;
  background: #00C9A7;
  border-radius: 50%;
}

.fake-news-alert {
  display: flex;
  align-items: center;
  padding: 20px;
  margin-bottom: 30px;
  background: #f0f9eb;
  border-radius: 8px;
  border: 1px solid #e1f3d8;
}

.fake-news-alert.is-fake {
  background: #fef0f0;
  border: 1px solid #fde2e2;
}

.alert-icon {
  margin-right: 20px;
  font-size: 24px;
  color: #67C23A;
}

.fake-news-alert.is-fake .alert-icon {
  color: #F56C6C;
}

.alert-content h2 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #303133;
}

.alert-content p {
  margin: 0;
  font-size: 16px;
  color: #606266;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #EBEEF5;
}

.recommend-section {
  margin-top: 40px;
  background: linear-gradient(rgb(206, 224, 244), rgb(240, 247, 255));
  border-radius: 18px;
  padding: 30px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.section-header {
  margin-bottom: 20px;
  border-bottom: 2px solid #faf6f6;
  padding-bottom: 15px;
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

.recommend-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.recommend-item {
  display: flex;
  align-items: center;
  padding: 15px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.recommend-item:hover {
  background: rgba(255, 255, 255, 0.8);
  transform: translateX(5px);
}

.recommend-item .news-dot {
  width: 6px;
  height: 6px;
  background-color: #00C9A7;
  border-radius: 50%;
  margin-right: 12px;
}

.recommend-item .news-title {
  flex: 1;
  font-size: 16px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recommend-item .news-date {
  color: #909399;
  font-size: 14px;
  margin-left: 15px;
}
</style>