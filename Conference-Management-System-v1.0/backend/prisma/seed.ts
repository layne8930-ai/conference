import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // 清空现有数据
  await prisma.application.deleteMany()
  await prisma.registration.deleteMany()
  await prisma.volunteerPosition.deleteMany()
  await prisma.conference.deleteMany()
  await prisma.user.deleteMany()

  // 创建测试用户
  const hashed = await bcrypt.hash('123456', 10)
  await prisma.user.create({
    data: { username: 'admin123', password: hashed, email: 'admin@example.com', role: 'user' },
  })
  // 管理员账号
  const adminHashed = await bcrypt.hash('admin123', 10)
  await prisma.user.create({
    data: { username: 'admin', password: adminHashed, email: 'admin@meeting.com', role: 'admin' },
  })

  // 三条测试会议
  const c1 = await prisma.conference.create({
    data: {
      title: '数字化审计与企业治理峰会',
      description: '在数据成为新生产要素的当下，审计与治理正经历范式转移。本届峰会汇聚学界、四大与监管机构，围绕智能审计、ESG 披露与内部控制再造展开深谈。',
      agenda: JSON.stringify([
        { time: '09:00', title: '开幕致辞', speaker: '李教授 · 南财会计学院院长' },
        { time: '09:30', title: '主旨演讲：智能审计的边界', speaker: '陈博士 · 普华永道' },
        { time: '10:30', title: '圆桌：ESG 披露的中国路径', speaker: '四位嘉宾' },
        { time: '14:00', title: '案例分享 · 工作坊', speaker: '分会场' },
      ]),
      speakers: JSON.stringify(['陈博士', '李教授', '王合伙人', '张教授', '刘审计师', '周经理']),
      location: '南京财经大学 · 仙林校区 · 综合楼 A101',
      startDate: new Date('2026-06-15T09:00:00+08:00'),
      endDate: new Date('2026-06-15T17:00:00+08:00'),
      maxAttendees: 500,
      status: 'upcoming',
    },
  })

  const c2 = await prisma.conference.create({
    data: {
      title: 'ESG 报告与会计准则前沿论坛',
      description: '聚焦 ESG 披露标准的国际接轨与本土化实践，探讨准则制定机构、监管方与企业三方视角。',
      agenda: JSON.stringify([
        { time: '14:00', title: 'ESG 国际准则最新动态', speaker: '张研究员 · 财政部' },
        { time: '15:00', title: '企业实践分享', speaker: '王总监 · 某头部央企' },
        { time: '16:00', title: '圆桌讨论', speaker: '全体嘉宾' },
      ]),
      speakers: JSON.stringify(['张研究员', '王总监', '李副教授']),
      location: '线上 · 腾讯会议',
      startDate: new Date('2026-06-22T14:00:00+08:00'),
      endDate: new Date('2026-06-22T17:30:00+08:00'),
      maxAttendees: 200,
      status: 'upcoming',
    },
  })

  await prisma.conference.create({
    data: {
      title: 'AI 时代的财务分析工作坊',
      description: '动手实操工作坊：使用大语言模型辅助年报分析、财务预测与异常检测。定员 60 人，请从速报名。',
      agenda: JSON.stringify([
        { time: '19:00', title: 'LLM 在财务分析中的应用概述', speaker: '何博士' },
        { time: '19:45', title: '实操：年报摘要与问答', speaker: '助教团队' },
        { time: '21:00', title: '成果展示与点评', speaker: '何博士' },
      ]),
      speakers: JSON.stringify(['何博士', '助教 A', '助教 B']),
      location: '学院楼 B305',
      startDate: new Date('2026-07-03T19:00:00+08:00'),
      endDate: new Date('2026-07-03T21:30:00+08:00'),
      maxAttendees: 60,
      status: 'upcoming',
    },
  })

  // 两个志愿者岗位
  await prisma.volunteerPosition.create({
    data: {
      conferenceId: c1.id,
      title: '签到组志愿者',
      description: '负责会议当日来宾签到、引导入场、临时问题处理。要求着装得体、普通话流利、能站立服务 4 小时。',
      requirements: '在校本科生或研究生\n曾参加过至少一次校园活动\n具备基本的礼仪与表达能力',
      maxCount: 8,
      currentCount: 5,
    },
  })

  await prisma.volunteerPosition.create({
    data: {
      conferenceId: c2.id,
      title: '线上技术支持志愿者',
      description: '负责腾讯会议直播间管理、弹幕审核、问答整理及技术故障排查。',
      requirements: '熟悉腾讯会议操作\n反应迅速，能处理突发情况',
      maxCount: 4,
      currentCount: 2,
    },
  })

  console.log('✅ Seed 完成')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => await prisma.$disconnect())
