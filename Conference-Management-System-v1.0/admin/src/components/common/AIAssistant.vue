<template>
  <!-- 悬浮球 -->
  <div class="ai-assistant-wrap">
    <!-- 对话框 -->
    <Transition name="chat-pop">
      <div v-if="isOpen" class="chat-window" @click.stop>
        <!-- 头部 -->
        <div class="chat-header">
          <span class="chat-title">🤖 AI 助手 <span class="dev-badge">演示</span></span>
          <button class="close-btn" @click="isOpen = false">✕</button>
        </div>

        <!-- 消息区 -->
        <div ref="msgArea" class="chat-messages">
          <!-- 欢迎语 -->
          <div class="msg-row assistant">
            <div class="bubble">
              你好！我是 AI 助手 🎉<br />
              <span class="hint">目前处于演示模式，以下是常见问题：</span>
              <div class="quick-list">
                <button
                  v-for="q in quickQuestions"
                  :key="q"
                  class="quick-btn"
                  @click="sendMessage(q)"
                >{{ q }}</button>
              </div>
            </div>
          </div>

          <!-- 历史消息 -->
          <template v-for="msg in messages" :key="msg.id">
            <div :class="['msg-row', msg.type]">
              <div class="bubble" :class="{ 'file-result': msg.isFileResult }">
                <span style="white-space: pre-wrap">{{ msg.content }}</span>
                <span class="msg-time">{{ fmtTime(msg.timestamp) }}</span>
              </div>
            </div>
          </template>

          <!-- 加载中 -->
          <div v-if="isLoading" class="msg-row assistant">
            <div class="bubble loading-bubble">
              <span class="dot" /><span class="dot" /><span class="dot" />
            </div>
          </div>
        </div>

        <!-- 输入区 -->
        <div class="chat-input-area">
          <!-- 文件上传（隐藏） -->
          <input
            ref="fileInput"
            type="file"
            accept="image/*,application/pdf,.doc,.docx,.txt"
            style="display:none"
            @change="handleFileUpload"
          />
          <button class="attach-btn" title="上传文件查重" @click="fileInput?.click()">📎</button>
          <input
            v-model="inputText"
            class="text-input"
            placeholder="输入问题..."
            @keydown.enter.prevent="sendMessage()"
          />
          <button class="send-btn" :disabled="isLoading || !inputText.trim()" @click="sendMessage()">
            发送
          </button>
        </div>
      </div>
    </Transition>

    <!-- 悬浮球按钮 -->
    <button class="fab" :class="{ 'fab-open': isOpen }" @click="isOpen = !isOpen" title="AI 助手">
      <span class="fab-icon">{{ isOpen ? '✕' : '🤖' }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, computed } from 'vue'

interface Message {
  id: number
  type: 'user' | 'assistant'
  content: string
  timestamp: Date
  isFileResult?: boolean
}

const props = defineProps<{ role: 'user' | 'admin' }>()

const isOpen = ref(false)
const inputText = ref('')
const isLoading = ref(false)
const messages = ref<Message[]>([])
const msgArea = ref<HTMLElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
let nextId = 1

// ── 快捷问题 ──────────────────────────────────────────────
const userQuestions = [
  '有哪些会议正在报名？',
  '怎么报名参加会议？',
  '如何查看我的报名记录？',
  '志愿者岗位有哪些？',
  '我怎么签到？',
]
const adminQuestions = [
  '如何创建新会议？',
  '怎么看报名人数统计？',
  '怎样审批志愿者申请？',
  '如何帮用户手动签到？',
  '导出报名数据怎么操作？',
]
const quickQuestions = computed(() => props.role === 'admin' ? adminQuestions : userQuestions)

// ── Mock 回复 ────────────────────────────────────────────
const mockReply = (text: string): string => {
  if (props.role === 'admin') {
    if (text.includes('创建') || text.includes('会议')) return '在左侧菜单点击「会议管理」→「新建会议」，填写标题、时间、地点等信息后保存即可。'
    if (text.includes('统计') || text.includes('报名人数')) return '进入「会议管理」，列表中可看到每个会议的报名人数/上限；仪表盘也展示总体统计数据。'
    if (text.includes('审批') || text.includes('志愿')) return '点击「志愿者岗位」→ 找到对应岗位 → 点击「申请」→ 对每条申请点击「通过」或「拒绝」。'
    if (text.includes('签到') || text.includes('手动')) return '进入「签到管理」页面，在输入框中填写票号（格式：TICKET_xxx），点击「签到」即可完成手动签到。'
    if (text.includes('导出')) return '【开发中】导出功能即将上线，敬请期待～'
    return '【演示模式】该问题暂无预设答案。AI 接入后可获得精准解答，敬请期待！'
  }
  if (text.includes('报名') && text.includes('哪些')) return '您可以进入「会议中心」浏览所有开放报名的会议，状态为"即将开始"的均可报名。'
  if (text.includes('怎么报名') || text.includes('如何报名')) return '打开会议详情页，点击底部「立即报名」按钮，确认后即可报名成功，系统会生成签到二维码。'
  if (text.includes('报名记录') || text.includes('我的报名')) return '登录后进入「个人中心」→「我的报名记录」，可查看所有报名及签到二维码。'
  if (text.includes('志愿者') || text.includes('岗位')) return '进入底部导航「志愿」板块，可浏览当前开放的所有志愿者岗位，点击岗位即可申请。'
  if (text.includes('签到')) return '请出示您的签到二维码给现场工作人员扫描，或在「我的报名」中查看电子票自助核验。'
  return '【开发中】AI 助手正在接入，敬请期待～您也可以尝试点击上方快捷问题获得帮助。'
}

// ── 核心逻辑 ─────────────────────────────────────────────
const scrollToBottom = async () => {
  await nextTick()
  if (msgArea.value) msgArea.value.scrollTop = msgArea.value.scrollHeight
}

const push = (msg: Omit<Message, 'id' | 'timestamp'>) => {
  messages.value.push({ ...msg, id: nextId++, timestamp: new Date() })
  scrollToBottom()
}

const sendMessage = async (text?: string) => {
  const content = (text ?? inputText.value).trim()
  if (!content || isLoading.value) return
  inputText.value = ''
  push({ type: 'user', content })
  isLoading.value = true
  await new Promise(r => setTimeout(r, 700 + Math.random() * 500))
  isLoading.value = false
  push({ type: 'assistant', content: mockReply(content) })
}

const handleFileUpload = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  ;(e.target as HTMLInputElement).value = ''
  push({ type: 'user', content: `📎 已上传文件：${file.name}（${(file.size / 1024).toFixed(1)} KB）` })
  isLoading.value = true
  await new Promise(r => setTimeout(r, 1200 + Math.random() * 800))
  isLoading.value = false
  const score = Math.floor(Math.random() * 30) + 60
  const matches = [
    { title: 'XX会议论文集（2025）', pct: Math.floor(Math.random() * 20) + 70 },
    { title: 'YY学术研讨报告', pct: Math.floor(Math.random() * 20) + 55 },
    { title: 'ZZ期刊投稿记录', pct: Math.floor(Math.random() * 15) + 40 },
  ]
  const result = `📊 查重结果（演示数据）
相似度：${score}%

主要匹配来源：
• ${matches[0].title}（${matches[0].pct}%）
• ${matches[1].title}（${matches[1].pct}%）
• ${matches[2].title}（${matches[2].pct}%）

💡 建议：${score > 75 ? '相似度偏高，建议修改重复段落后重新检测。' : '相似度在合理范围内，请人工核对标红内容。'}

⚠️ 以上为演示模式随机数据，实际查重结果以接入真实服务后为准。`
  push({ type: 'assistant', content: result, isFileResult: true })
}

const fmtTime = (d: Date) =>
  d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
</script>

<style scoped>
.ai-assistant-wrap {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
}

/* ── 悬浮球 ── */
.fab {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(79, 70, 229, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s, box-shadow 0.2s;
  flex-shrink: 0;
}
.fab:hover { transform: scale(1.1); box-shadow: 0 6px 20px rgba(79, 70, 229, 0.55); }
.fab-open { background: linear-gradient(135deg, #6b7280, #4b5563); }
.fab-icon { font-size: 22px; line-height: 1; }

/* ── 对话框 ── */
.chat-window {
  width: 380px;
  height: 500px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 暗色模式适配（前端用 .dark 类） */
:global(.dark) .chat-window {
  background: #1e1e2e;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.55);
}

/* ── 头部 ── */
.chat-header {
  padding: 12px 16px;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;
}
.chat-title { color: #fff; font-weight: 600; font-size: 14px; display: flex; align-items: center; gap: 8px; }
.dev-badge {
  font-size: 10px;
  background: rgba(255,255,255,0.25);
  color: #fff;
  padding: 1px 6px;
  border-radius: 20px;
  font-weight: 400;
}
.close-btn {
  background: none;
  border: none;
  color: rgba(255,255,255,0.8);
  cursor: pointer;
  font-size: 14px;
  padding: 2px 4px;
  border-radius: 4px;
  transition: background 0.15s;
}
.close-btn:hover { background: rgba(255,255,255,0.2); }

/* ── 消息区 ── */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  scrollbar-width: thin;
}
.msg-row { display: flex; }
.msg-row.user { justify-content: flex-end; }
.msg-row.assistant { justify-content: flex-start; }

.bubble {
  max-width: 88%;
  padding: 9px 12px;
  border-radius: 12px;
  font-size: 13px;
  line-height: 1.55;
  position: relative;
}
.msg-row.user .bubble {
  background: #4f46e5;
  color: #fff;
  border-bottom-right-radius: 4px;
}
.msg-row.assistant .bubble {
  background: #f3f4f6;
  color: #1f2937;
  border-bottom-left-radius: 4px;
}
:global(.dark) .msg-row.assistant .bubble {
  background: #2d2d3f;
  color: #e5e7eb;
}
.bubble.file-result {
  border-left: 3px solid #4f46e5;
  background: #f0f0ff;
}
:global(.dark) .bubble.file-result {
  background: #252540;
}
.msg-time {
  display: block;
  font-size: 10px;
  opacity: 0.5;
  margin-top: 4px;
  text-align: right;
}

/* 快捷问题 */
.hint { font-size: 11px; color: #6b7280; display: block; margin-bottom: 6px; }
:global(.dark) .hint { color: #9ca3af; }
.quick-list { display: flex; flex-direction: column; gap: 4px; margin-top: 4px; }
.quick-btn {
  background: rgba(79, 70, 229, 0.08);
  border: 1px solid rgba(79, 70, 229, 0.2);
  color: #4f46e5;
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 12px;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s;
}
.quick-btn:hover { background: rgba(79, 70, 229, 0.15); }
:global(.dark) .quick-btn {
  color: #a5b4fc;
  border-color: rgba(165, 180, 252, 0.25);
  background: rgba(165, 180, 252, 0.08);
}

/* 加载动画 */
.loading-bubble { padding: 12px 16px; display: flex; gap: 5px; align-items: center; }
.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #9ca3af;
  animation: bounce 1.1s infinite;
}
.dot:nth-child(2) { animation-delay: 0.18s; }
.dot:nth-child(3) { animation-delay: 0.36s; }
@keyframes bounce {
  0%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-6px); }
}

/* ── 输入区 ── */
.chat-input-area {
  padding: 10px 12px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  gap: 6px;
  align-items: center;
  flex-shrink: 0;
  background: inherit;
}
:global(.dark) .chat-input-area { border-top-color: #374151; }

.attach-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  transition: background 0.15s;
  flex-shrink: 0;
}
.attach-btn:hover { background: #f3f4f6; }
:global(.dark) .attach-btn:hover { background: #374151; }

.text-input {
  flex: 1;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 7px 12px;
  font-size: 13px;
  outline: none;
  background: #f9fafb;
  color: #1f2937;
  transition: border-color 0.15s;
}
.text-input:focus { border-color: #4f46e5; }
:global(.dark) .text-input {
  background: #374151;
  border-color: #4b5563;
  color: #e5e7eb;
}

.send-btn {
  background: #4f46e5;
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 7px 14px;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s, opacity 0.15s;
  flex-shrink: 0;
}
.send-btn:hover:not(:disabled) { background: #4338ca; }
.send-btn:disabled { opacity: 0.45; cursor: not-allowed; }

/* ── 弹出动画 ── */
.chat-pop-enter-active { animation: popIn 0.22s ease-out; }
.chat-pop-leave-active { animation: popIn 0.18s ease-in reverse; }
@keyframes popIn {
  from { opacity: 0; transform: scale(0.85) translateY(16px); transform-origin: bottom right; }
  to   { opacity: 1; transform: scale(1) translateY(0);   transform-origin: bottom right; }
}

/* ── 手机适配 ── */
@media (max-width: 480px) {
  .ai-assistant-wrap { right: 12px; bottom: 80px; }
  .chat-window { width: calc(100vw - 24px); height: 70vh; }
}
</style>
