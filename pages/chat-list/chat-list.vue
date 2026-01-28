<template>
  <view class="chat-list-page">
    <view class="search-bar">
      <view class="search-input-wrap">
        <text class="search-icon">🔍</text>
        <input class="search-input" type="text" v-model="searchKeyword" placeholder="搜索聊天" @input="onSearch" />
      </view>
    </view>
    <scroll-view class="chat-list" scroll-y refresher-enabled :refresher-triggered="isRefreshing" @refresherrefresh="onRefresh">
      <view class="chat-list-content">
        <view v-if="searchKeyword && searchResults.length > 0" class="search-results">
          <view v-for="session in searchResults" :key="session.id" class="chat-item" @tap="goToChat(session)">
            <image :src="session.contact.avatar" class="avatar" mode="aspectFill" />
            <view class="content">
              <view class="top">
                <text class="name">{{ session.contact.nickname }}</text>
                <text class="time">{{ session.lastMessage?.time || "" }}</text>
              </view>
              <view class="bottom">
                <text class="preview">{{ formatPreview(session.lastMessage) }}</text>
              </view>
            </view>
          </view>
        </view>
        <template v-if="!searchKeyword">
          <view v-if="topSessions.length > 0" class="top-section">
            <view v-for="session in displayTopSessions" :key="session.id" class="chat-item top-item" @tap="goToChat(session)" @longpress="showActionMenu(session)">
              <image :src="session.contact.avatar" class="avatar" mode="aspectFill" />
              <view class="content">
                <view class="top">
                  <text class="name">{{ session.contact.nickname }}</text>
                  <text class="time">{{ session.lastMessage?.time || "" }}</text>
                </view>
                <view class="bottom">
                  <text class="preview">{{ formatPreview(session.lastMessage) }}</text>
                  <view v-if="session.unreadCount > 0" class="badge">{{ session.unreadCount }}</view>
                </view>
              </view>
            </view>
            <view v-if="topSessions.length > 1" class="top-expand" @tap="toggleTopExpand">
              <text class="expand-text">{{ topExpanded ? '收起' : '还有' + (topSessions.length - 1) + '个置顶聊天' }}</text>
              <text class="expand-arrow" :class="{ expanded: topExpanded }">▼</text>
            </view>
          </view>
          <view v-if="normalSessions.length > 0" class="normal-section">
            <view v-for="session in normalSessions" :key="session.id" class="chat-item" @tap="goToChat(session)" @longpress="showActionMenu(session)">
              <image :src="session.contact.avatar" class="avatar" mode="aspectFill" />
              <view class="content">
                <view class="top">
                  <text class="name">{{ session.contact.nickname }}</text>
                  <text class="time">{{ session.lastMessage?.time || "" }}</text>
                </view>
                <view class="bottom">
                  <text class="preview">{{ formatPreview(session.lastMessage) }}</text>
                  <view v-if="session.unreadCount > 0" class="badge">{{ session.unreadCount > 99 ? '99+' : session.unreadCount }}</view>
                </view>
              </view>
            </view>
          </view>
          <view v-if="sessions.length === 0" class="empty">
            <text class="empty-text">暂无消息</text>
          </view>
        </template>
        <view v-if="searchKeyword && searchResults.length === 0" class="no-results">
          <text>未找到相关聊天</text>
        </view>
      </view>
    </scroll-view>
    <view v-if="showMenu" class="action-mask" @tap="hideActionMenu"></view>
    <view v-if="showMenu" class="action-menu">
      <view class="menu-item" @tap="toggleUnread">
        <text class="menu-text">{{ currentSession?.unreadCount > 0 ? '标为已读' : '标记未读' }}</text>
      </view>
      <view class="menu-item" @tap="toggleTop">
        <text class="menu-text">{{ currentSession?.isTop ? '取消置顶' : '置顶' }}</text>
      </view>
      <view class="menu-item delete" @tap="deleteSession">
        <text class="menu-text">删除</text>
      </view>
    </view>
  </view>
</template>
<script>
const contactAvatarMap = {
  "req_001": "/static/avatars/安详.png",
  "req_002": "/static/avatars/开心.png",
  "req_003": "/static/avatars/超开心.png",
  "req_004": "/static/avatars/调皮.png",
  "c_001": "/static/avatars/安详.png",
  "c_002": "/static/avatars/开心.png",
  "c_003": "/static/avatars/超开心.png",
  "c_004": "/static/avatars/调皮.png",
  "s_c_001": "/static/avatars/安详.png",
  "s_c_002": "/static/avatars/开心.png",
  "s_c_003": "/static/avatars/超开心.png",
  "s_c_004": "/static/avatars/调皮.png",
};

const contactNicknameMap = {
  "req_001": "张三",
  "req_002": "李四",
  "req_003": "王五",
  "req_004": "赵六",
  "c_001": "张三",
  "c_002": "李四",
  "c_003": "王五",
  "c_004": "赵六",
  "s_c_001": "张三",
  "s_c_002": "李四",
  "s_c_003": "王五",
  "s_c_004": "赵六",
};

export default {
  data() { return { sessions: [], isRefreshing: false, showMenu: false, currentSession: null, searchKeyword: "", searchResults: [], topExpanded: false }; },
  computed: {
    topSessions() { return [...this.sessions].filter(s => s.isTop); },
    displayTopSessions() { return this.topExpanded || this.topSessions.length <= 1 ? this.topSessions : [this.topSessions[0]]; },
    normalSessions() { return [...this.sessions].filter(s => !s.isTop).sort((a, b) => (b.lastMessage?.ts || 0) - (a.lastMessage?.ts || 0)); },
  },
  onLoad() {
    this.loadSessions();
    uni.$on('refreshChatList', () => { this.loadSessions(); });
  },
  onUnload() { uni.$off('refreshChatList'); },
  onShow() { this.loadSessions(); },
  methods: {
    loadSessions() {
      const sessions = uni.getStorageSync("chatSessions") || [];
      const processedSessions = sessions.map(s => {
        let contactId = s.id;
        if (s.id.startsWith("s_")) contactId = s.id.substring(2);
        const avatar = s.contact?.avatar || contactAvatarMap[contactId] || "/static/avatars/default.jpg";
        const nickname = s.contact?.nickname || contactNicknameMap[contactId] || "未知";
        const messages = uni.getStorageSync(`chat_${s.id}`) || [];
        const lastMsg = messages.length > 0 ? messages[messages.length - 1] : null;
        return {
          id: s.id,
          contact: { id: contactId, avatar, nickname },
          lastMessage: lastMsg ? { content: lastMsg.content || "", type: lastMsg.type || "text", time: lastMsg.time || "", ts: lastMsg.ts || Date.now() } : (s.lastMessage || { content: "", time: "", ts: 0 }),
          unreadCount: s.unreadCount || 0,
          isTop: s.isTop || false,
        };
      }).sort((a, b) => {
        if (a.isTop && !b.isTop) return -1;
        if (!a.isTop && b.isTop) return 1;
        return (b.lastMessage?.ts || 0) - (a.lastMessage?.ts || 0);
      });
      this.sessions = processedSessions;
    },
    async onRefresh() { this.isRefreshing = true; await new Promise(r => setTimeout(r, 500)); this.isRefreshing = false; uni.showToast({ title: "刷新成功", icon: "success" }); },
    onSearch() { if (!this.searchKeyword.trim()) { this.searchResults = []; return; } const k = this.searchKeyword.toLowerCase().trim(); this.searchResults = this.sessions.filter(s => s.contact.nickname.toLowerCase().includes(k)); },
    formatPreview(m) { if (!m) return ""; if (m.type === "text") return m.content || ""; if (m.type === "image") return "[图片]"; if (m.type === "voice") return "[语音]"; return m.content || ""; },
    showActionMenu(s) { this.currentSession = s; this.showMenu = true; },
    hideActionMenu() { this.showMenu = false; this.currentSession = null; },
    toggleTopExpand() { this.topExpanded = !this.topExpanded; },
    toggleUnread() { if (!this.currentSession) return; this.currentSession.unreadCount = this.currentSession.unreadCount > 0 ? 0 : 1; this.saveSessions(); uni.showToast({ title: this.currentSession.unreadCount > 0 ? "已标记未读" : "已标为已读", icon: "none" }); this.hideActionMenu(); },
    toggleTop() { if (!this.currentSession) return; this.currentSession.isTop = !this.currentSession.isTop; this.saveSessions(); uni.showToast({ title: this.currentSession.isTop ? "已置顶" : "已取消置顶", icon: "none" }); this.hideActionMenu(); },
    saveSessions() { const sessions = uni.getStorageSync("chatSessions") || []; sessions.forEach(s => { if (s.id === this.currentSession.id) { s.unreadCount = this.currentSession.unreadCount; s.isTop = this.currentSession.isTop; } }); uni.setStorageSync("chatSessions", sessions); },
    deleteSession() {
      if (!this.currentSession) return;
      uni.showModal({ title: "提示", content: `确定要删除与 ${this.currentSession.contact.nickname} 的聊天吗？`, success: (res) => {
        if (res.confirm) {
          const sessionId = this.currentSession.id;
          const sessions = uni.getStorageSync("chatSessions") || [];
          const newSessions = sessions.filter(s => s.id !== sessionId);
          uni.setStorageSync("chatSessions", newSessions);
          uni.removeStorageSync(`chat_${sessionId}`);
          const deletedSessions = uni.getStorageSync("deletedSessions") || [];
          if (!deletedSessions.includes(sessionId)) { deletedSessions.push(sessionId); uni.setStorageSync("deletedSessions", deletedSessions); }
          const i = this.sessions.findIndex(s => s.id === sessionId);
          if (i > -1) { this.sessions.splice(i, 1); }
          uni.showToast({ title: "删除成功", icon: "success" });
        }
        this.hideActionMenu();
      }});
    },
    goToChat(s) { uni.navigateTo({ url: "/pages/chat-detail/chat-detail?sessionId=" + s.id }); },
  },
};
</script>
<style lang="scss">
.chat-list-page { background: #f5f5f5; height: 100vh; }
.search-bar { background: #fff; padding: 20rpx; border-bottom: 1rpx solid #eee; }
.search-input-wrap { display: flex; align-items: center; background: #f5f5f5; border-radius: 36rpx; padding: 16rpx 24rpx; }
.search-icon { font-size: 28rpx; margin-right: 16rpx; }
.search-input { flex: 1; font-size: 28rpx; }
.chat-list { height: calc(100vh - 108rpx); }
.chat-list-content { padding: 20rpx; padding-bottom: calc(20rpx + env(safe-area-inset-bottom)); }
.top-section { background: #fff9e6; border: 1rpx solid #ff9500; border-radius: 16rpx; margin: 0 20rpx 16rpx; overflow: hidden; }
.normal-section { background: #fff; border-radius: 16rpx; margin: 0 20rpx 20rpx; overflow: hidden; }
.chat-item { display: flex; align-items: center; background: #fff; padding: 24rpx 30rpx; border-bottom: 1rpx solid #f5f5f5; &:last-child { border-bottom: none; } &.top-item { background: #fff9e6; } }
.avatar { width: 90rpx; height: 90rpx; border-radius: 50%; background: #ddd; margin-right: 24rpx; }
.content { flex: 1; min-width: 0; }
.top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12rpx; }
.name { font-size: 32rpx; font-weight: 500; color: #333; }
.time { font-size: 24rpx; color: #999; }
.bottom { display: flex; justify-content: space-between; align-items: center; }
.preview { font-size: 28rpx; color: #999; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-right: 16rpx; }
.badge { background: #ff4757; color: #fff; font-size: 20rpx; padding: 4rpx 12rpx; border-radius: 20rpx; min-width: 36rpx; text-align: center; }
.empty { padding: 100rpx 30rpx; text-align: center; }
.empty-text { font-size: 28rpx; color: #999; }
.no-results { text-align: center; padding: 60rpx; color: #999; }
.top-expand { padding: 16rpx; text-align: center; display: flex; align-items: center; justify-content: center; gap: 8rpx; margin-top: 12rpx; }
.expand-text, .expand-arrow { font-size: 26rpx; color: #888; }
.expand-arrow { transition: transform 0.3s; &.expanded { transform: rotate(180deg); } }
.action-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.4); z-index: 998; }
.action-menu { position: fixed; bottom: 0; left: 0; right: 0; background: #fff; border-radius: 24rpx 24rpx 0 0; padding: 20rpx 0 env(safe-area-inset-bottom); z-index: 999; }
.menu-item { display: flex; align-items: center; justify-content: center; height: 100rpx; border-bottom: 1rpx solid #f0f0f0; &:last-child { border-bottom: none; } .menu-text { font-size: 32rpx; font-weight: 500; } &.delete .menu-text { color: #ff4757; } }
</style>
