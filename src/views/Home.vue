<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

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

// 从模拟数据中提取虚假新闻和新闻中心的数据
const fakeNews = ref(newsData.filter(news => news.head === '虚假新闻案例').map(news => ({
  id: news.id,
  title: news.title,
  date: news.date
})))

const newsCenter = ref(newsData.filter(news => news.head === '新闻中心').map(news => ({
  id: news.id,
  title: news.title,
  date: news.date
})))

const handleNewsClick = (newsId: number) => {
  router.push(`/news/${newsId}`)
}
</script>

<template>
  <div class="home-container">
    <div class="hero-section">
      <h1>新闻检测系统</h1>
      <p>为您提供准确、及时的工具</p>
      <p>我们是您获取真实信息的有力助手</p>
    </div>

    <div class="sections">
      <div class="news-section">
        <div class="section-header">
          <div class="section-header-title">
            <h2>虚假新闻案例</h2>
          </div>
          <el-link type="primary" class="more-link">更多+</el-link>
        </div>
        <div class="news-list">
          <div v-for="(news, index) in fakeNews" :key="index" class="news-item" @click="handleNewsClick(news.id)">
            <div class="news-dot"></div>
            <span class="news-title">{{ news.title }}</span>
            <span class="news-date">{{ news.date }}</span>
          </div>
        </div>
      </div>

      <div class="news-section">
        <div class="section-header">
          <div class="section-header-title">
            <h2>新闻中心</h2>
          </div>
          <el-link type="primary" class="more-link">更多+</el-link>
        </div>
        <div class="news-list">
          <div v-for="(news, index) in newsCenter" :key="index" class="news-item" @click="handleNewsClick(news.id)">
            <div class="news-dot"></div>
            <span class="news-title">{{ news.title }}</span>
            <span class="news-date">{{ news.date }}</span>
          </div>
        </div>
      </div>
    </div>


  </div>
</template>

<style scoped>
.home-container {
  width: 100%;
  margin: 0;
  padding: 0;
  overflow-x: hidden;
}

.hero-section {
  text-align: center;
  padding-top: 60px;
  padding-bottom: 200px;
  margin-bottom: 40px;
  background-image: url('../assets/home-bg.jpg');
  background-size: 100% 100%;
  width: 100%;
}

.sections {
  max-width: 1200px;
  margin: auto;
  padding: 0 20px;
  box-sizing: border-box;
}

.news-section {
  /* background: #fff; */
  /* border-radius: 18px; */
  padding: 20px;
  margin-bottom: 20px;
  /* box-shadow: 0 2px 12px 0 rgba(0,0,0,0.4); */
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 3px solid #00C9A7;
}

.section-header h2 {
  font-size: 20px;
  color: #ffffff;
  margin: 0;
  position: relative;
  padding-left: 12px;
}

.section-header-title {
  width: 160px;
  height: 52px;
  line-height: 50px;
  background-color: rgb(0, 201, 167);
  clip-path: polygon(0% 0%, 92% 0, 92% 80%, 100% 80%, 92% 100%, 49% 100%, 0 100%);
}

.news-list {
  display: flex;
  flex-direction: column;
  gap: 2.5px;
  background-color: rgb(250, 251, 255);
  border-radius: 0 0 18px 18px;
  background: linear-gradient(to right, rgb(255, 255, 255) 70%, rgba(255, 255, 255, 0.1) 30%);
  background-size: 20px 100%;
}

.news-item {
  height: 100px;
  background: rgb(228, 234, 246);
  /* border-radius: 18px; */
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  color: #666;
  text-decoration: none;
  cursor: pointer;
}

.news-item:hover {
  color: #00C9A7;
  background: rgb(233, 240, 252);
}

.news-item:last-of-type {
  border-radius: 0 0 18px 18px;
}

.news-item::after {
  border-bottom: 1px solid #00C9A7;
}

.news-item:hover .news-title {
  text-decoration: underline;
}

.news-item:hover .news-date {
  text-decoration: underline;
}

.news-dot {
  width: 5px;
  height: 5px;
  background-color: #666;
  border-radius: 50%;
  margin-right: 8px;
  margin-top: 2px;
}

.news-item:hover .news-dot {
  background-color: #00C9A7;
}

.news-title {
  flex: 1;
  font-size: 17px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.news-date {
  text-align: right;
  color: #999;
  font-size: 16px;
  flex-shrink: 0;
}

.news-item:hover .news-date {
  color: #00C9A7;
}

.hero-section h1 {
  font-size: 36px;
  color: #ffffff;
  margin-bottom: 20px;
}

.hero-section p {
  margin-top: 10px;
  font-size: 26px;
  color: #ffffff;
  margin: 10px 0;
}

.section-card {
  margin-bottom: 20px;
}

.section-card h2 {
  margin-bottom: 20px;
  color: #303133;
}

.more-link {
  text-align: right;
  margin-top: 10px;
  margin-right: 20px;
}
</style>
