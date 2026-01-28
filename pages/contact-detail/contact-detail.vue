<template>
  <view class="contact-detail-page">
    <view class="avatar-section">
      <image :src="contact.avatar" class="big-avatar" mode="aspectFill" />
      <view v-if="contact.isOnline" class="online-badge"></view>
    </view>

    <view class="info-section">
      <view class="name-row">
        <text class="nickname">{{ contact.nickname }}</text>
        <view class="gender-tag" :class="contact.gender">{{
          contact.gender || "未知"
        }}</view>
      </view>
      <text class="signature" v-if="contact.signature">{{
        contact.signature
      }}</text>
      <text class="signature empty" v-else>这个人很懒，什么都没写</text>
    </view>

    <view class="stats-section">
      <view class="stat-item">
        <text class="stat-value">{{ contact.level || 1 }}</text>
        <text class="stat-label">等级</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-value">{{ contact.region || "未知" }}</text>
        <text class="stat-label">地区</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-value">{{ contact.phone || "***" }}</text>
        <text class="stat-label">手机</text>
      </view>
    </view>

    <view class="action-section">
      <view class="action-btn primary" @tap="sendMessage">
        <text>发消息</text>
      </view>
      <view class="action-btn secondary" @tap="makeCall">
        <text>语音通话</text>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-item" @tap="setStar">
        <text>⭐ 设为星标联系人</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="setRemark">
        <text>📝 设置备注</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item danger" @tap="deleteContact">
        <text>🗑️ 删除好友</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script>
const avatarList = ["coo.png", "hello.png", "logo.png", "安详.png", "暴躁.png", "超开心.png", "调皮.png", "饿了.png", "感动.png", "乖巧.png", "哈哈.png", "害羞.png", "含蓄.png", "喊.png", "嘿.png", "惊喜.png", "惊讶.png", "开心.png", "了解.png", "脸红.png", "难过.png", "难受.png", "哦吼.png", "强壮.png", "生气.png", "思考.png", "疼.png", "哇哦.png", "无语.png", "疑问.png", "晕.png", "眨眼.png", "皱眉.png", "尊都.png"];

function getAvatarById(id) {
  if (!id) return "/static/avatars/default.jpg";
  const index = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % avatarList.length;
  return "/static/avatars/" + avatarList[index];
}

export default {
  data() {
    return {
      contactId: "",
      contact: null,
    };
  },
  onLoad(options) {
    this.contactId = options.id;
    this.loadContact();
  },
  methods: {
    loadContact() {
      const mockContacts = [
        { id: "contact_001", avatar: "/static/avatars/安详.png", nickname: "张三", signature: "热爱生活，积极向上", level: 8, isOnline: true, region: "北京", phone: "138****8000", gender: "男" },
        { id: "contact_002", avatar: "/static/avatars/开心.png", nickname: "李四", signature: "每天进步一点点", level: 5, isOnline: false, region: "上海", phone: "139****9000", gender: "女" },
        { id: "contact_003", avatar: "/static/avatars/超开心.png", nickname: "王五", signature: "技术改变世界", level: 12, isOnline: true, region: "深圳", phone: "137****7000", gender: "男" },
        { id: "contact_004", avatar: "/static/avatars/调皮.png", nickname: "赵六", signature: "很高兴认识你", level: 3, isOnline: false, region: "广州", phone: "136****6000", gender: "男" },
      ];
      const savedContacts = uni.getStorageSync("contacts") || [];
      const savedIds = savedContacts.map(c => c.id);
      const mockWithoutSaved = mockContacts.filter(c => !savedIds.includes(c.id));
      const allContacts = [...mockWithoutSaved, ...savedContacts];
      this.contact = allContacts.find((c) => c.id === this.contactId);
      if (!this.contact) {
        this.contact = {
          id: this.contactId,
          avatar: getAvatarById(this.contactId),
          nickname: "未知用户",
          signature: "",
          level: 1,
          isOnline: false,
          region: "未知",
          phone: "未设置",
          gender: "未知",
        };
      }
    },
    sendMessage() {
      let sessionId = "s_" + this.contactId;
      let sessions = uni.getStorageSync("chatSessions") || [];
      let session = sessions.find(s => s.id === sessionId);

      if (!session) {
        const now = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
        const nowTs = Date.now();
        session = {
          id: sessionId,
          contact: {
            id: this.contactId,
            avatar: this.contact.avatar,
            nickname: this.contact.nickname,
          },
          lastMessage: {
            content: "开始聊天吧",
            type: "text",
            time: now,
            ts: nowTs,
          },
          unreadCount: 0,
          isTop: false,
        };
        sessions = [session, ...sessions];
        uni.setStorageSync("chatSessions", sessions);

        const initialMessages = [{
          id: `msg_${nowTs}`,
          senderId: this.contactId,
          content: this.contact.signature || "你好！",
          type: "text",
          time: now,
          ts: nowTs,
        }];
        uni.setStorageSync(`chat_${sessionId}`, initialMessages);
      }

      uni.navigateTo({
        url: `/pages/chat-detail/chat-detail?sessionId=${sessionId}`,
        animationType: "slide-in-right",
        animationDuration: 300,
      });
    },
    makeCall() {
      uni.showToast({ title: "语音通话", icon: "none" });
    },
    setStar() {
      uni.showToast({ title: "已设为星标", icon: "success" });
    },
    setRemark() {
      uni.showToast({ title: "设置备注", icon: "none" });
    },
    deleteContact() {
      uni.showModal({
        title: "删除好友",
        content: `确定要删除${this.contact.nickname}吗？删除后聊天记录也会删除`,
        success: (res) => {
          if (res.confirm) {
            const contactId = this.contact.id;
            const contacts = uni.getStorageSync("contacts") || [];
            const newContacts = contacts.filter(c => c.id !== contactId);
            uni.setStorageSync("contacts", newContacts);
            const sessions = uni.getStorageSync("chatSessions") || [];
            const sessionToDelete = sessions.find(s => s.contact?.id === contactId);
            if (sessionToDelete) {
              uni.removeStorageSync(`chat_${sessionToDelete.id}`);
              const newSessions = sessions.filter(s => s.id !== sessionToDelete.id);
              uni.setStorageSync("chatSessions", newSessions);
            }
            uni.showToast({ title: "已删除", icon: "success" });
            setTimeout(() => uni.navigateBack(), 1000);
          }
        },
      });
    },
  },
};
</script>

<style lang="scss">
page {
  height: 100%;
  background: #f5f5f5;
  overflow-y: auto;
}

.contact-detail-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: env(safe-area-inset-bottom);
  padding-top: var(--safe-area-top);
}

.avatar-section {
  background: #fff;
  padding: 60rpx 0 40rpx;
  display: flex;
  justify-content: center;
  position: relative;
}

.big-avatar {
  width: 180rpx;
  height: 180rpx;
  border-radius: 50%;
  background: #ddd;
}

.online-badge {
  position: absolute;
  bottom: 50rpx;
  right: calc(50% - 90rpx);
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  background: #4caf50;
  border: 4rpx solid #fff;
}

.info-section {
  background: #fff;
  padding: 40rpx 30rpx;
  margin-bottom: 20rpx;
}

.name-row {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}

.nickname {
  font-size: 40rpx;
  font-weight: 600;
  color: #333;
  margin-right: 20rpx;
}

.gender-tag {
  font-size: 22rpx;
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
  background: #e3f2fd;
  color: #1976d2;

  &.女 {
    background: #fce4ec;
    color: #c2185b;
  }
}

.signature {
  font-size: 28rpx;
  color: #666;

  &.empty {
    color: #bbb;
    font-style: italic;
  }
}

.stats-section {
  background: #fff;
  display: flex;
  padding: 30rpx 0;
  margin-bottom: 20rpx;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 8rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
}

.stat-divider {
  width: 1rpx;
  background: #eee;
}

.action-section {
  display: flex;
  padding: 30rpx;
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.action-btn {
  flex: 1;
  height: 96rpx;
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 500;
  transition: all 0.3s ease;

  &:active {
    transform: scale(0.95);
  }

  &.primary {
    background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
    color: #fff;
  }

  &.secondary {
    background: #fff;
    color: #333;
    border: 1rpx solid #ddd;
  }
}

.menu-section {
  background: #fff;
  margin-bottom: 20rpx;
}

.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
  font-size: 30rpx;
  color: #333;
  transition: background 0.2s;

  &:last-child {
    border-bottom: none;
  }

  &:active {
    background: #f5f5f5;
  }

  &.danger {
    color: #ff4757;
  }
}

.menu-arrow {
  color: #ccc;
  font-size: 32rpx;
}
</style>
