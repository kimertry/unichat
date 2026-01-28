<template>
  <view class="new-friends-page">
    <view v-if="unreadCount > 0" class="unread-badge" @tap="clearUnread">
      <text class="unread-text">有 {{ unreadCount }} 条新好友请求</text>
      <text class="clear-icon">×</text>
    </view>
    <scroll-view class="content" scroll-y>
      <view class="section-title" v-if="displayRequests.length > 0"
        >好友请求 ({{ displayRequests.length }})</view
      >

      <view
        v-for="(request, index) in displayRequests"
        :key="request.id"
        class="request-item"
      >
        <image :src="request.avatar" class="request-avatar" mode="aspectFill" />
        <view class="request-info">
          <text class="request-name">{{ request.nickname }}</text>
          <text class="request-msg">{{
            request.message || "请求添加您为好友"
          }}</text>
          <text class="request-source" v-if="request.source"
            >来自：{{ request.source }}</text
          >
        </view>
        <view class="request-actions">
          <view class="action-btn accept" @tap="acceptRequest(request)"
            >同意</view
          >
          <view class="action-btn reject" @tap="rejectRequest(request)"
            >拒绝</view
          >
        </view>
      </view>

      <view v-if="displayRequests.length === 0" class="empty">
        <text class="empty-text">暂无好友请求</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
const mockRequests = [
  {
    id: "req_001",
    avatar: "/static/avatars/安详.png",
    nickname: "张三",
    signature: "热爱生活，积极向上",
    message: "你好，我是张三，想加个好友",
    source: "手机号查找",
    status: "pending",
    timestamp: Date.now() - 3600000,
  },
  {
    id: "req_002",
    avatar: "/static/avatars/开心.png",
    nickname: "李四",
    signature: "每天进步一点点",
    message: "通过朋友推荐找到你",
    source: "朋友推荐",
    status: "pending",
    timestamp: Date.now() - 7200000,
  },
  {
    id: "req_003",
    avatar: "/static/avatars/超开心.png",
    nickname: "王五",
    signature: "技术改变世界",
    message: "我是做开发的，加个好友交流一下",
    source: "群聊：技术交流",
    status: "pending",
    timestamp: Date.now() - 10800000,
  },
  {
    id: "req_004",
    avatar: "/static/avatars/调皮.png",
    nickname: "赵六",
    signature: "很高兴认识你",
    message: "很高兴认识你，加个好友吧",
    source: "扫码添加",
    status: "pending",
    timestamp: Date.now() - 14400000,
  },
];

export default {
  data() {
    return {
      requests: [],
      unreadCount: 0,
    };
  },
  computed: {
    displayRequests() {
      return this.requests.filter((r) => r.status === "pending").map(r => {
        if (!r.avatar) {
          const avatarMap = {
            "req_001": "/static/avatars/感动.png",
            "req_002": "/static/avatars/开心.png"
          };
          r.avatar = avatarMap[r.id] || "/static/avatars/default.jpg";
        }
        return r;
      });
    },
  },
  onLoad() {
    this.loadRequests();
  },
  onShow() {
    this.updateLastViewTime();
  },
  methods: {
    loadRequests() {
      const lastViewTime = uni.getStorageSync("newFriendsLastViewTime") || 0;
      uni.setStorageSync("friendRequests", mockRequests);
      this.requests = mockRequests;
      this.unreadCount = this.requests.filter(
        r => r.status === "pending" && r.timestamp > lastViewTime
      ).length;
    },
    saveRequests() {
      uni.setStorageSync("friendRequests", this.requests);
    },
    updateLastViewTime() {
      uni.setStorageSync("newFriendsLastViewTime", Date.now());
      this.unreadCount = 0;
    },
    clearUnread() {
      this.updateLastViewTime();
    },
    acceptRequest(request) {
      request.status = "accepted";
      this.saveRequests();

      const newContactId = "c_" + request.id.replace("req_", "");
      
      const newContact = {
        id: newContactId,
        avatar: request.avatar,
        nickname: request.nickname,
        signature: request.signature || "新好友",
      };

      const contacts = uni.getStorageSync("contacts") || [];
      contacts.push(newContact);
      uni.setStorageSync("contacts", contacts);

      const sessionId = "s_" + newContactId;
      const now = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
      const nowTs = Date.now();

      const newSession = {
        id: sessionId,
        contact: {
          id: newContactId,
          avatar: newContact.avatar,
          nickname: newContact.nickname,
        },
        lastMessage: {
          content: request.message || "请求添加您为好友",
          type: "text",
          time: now,
          ts: nowTs,
        },
        unreadCount: 0,
        isTop: false,
      };

      const sessions = uni.getStorageSync("chatSessions") || [];
      sessions.unshift(newSession);
      uni.setStorageSync("chatSessions", sessions);

      const initialMessage = {
        id: `msg_${nowTs}`,
        senderId: newContactId,
        content: request.message || "请求添加您为好友",
        type: "text",
        time: now,
        ts: nowTs,
      };
      uni.setStorageSync(`chat_${sessionId}`, [initialMessage]);

      uni.showToast({ title: "已同意", icon: "success" });
      
      setTimeout(() => {
        uni.switchTab({ url: '/pages/chat-list/chat-list' });
      }, 1000);
    },
    rejectRequest(request) {
      request.status = "rejected";
      this.saveRequests();
      uni.showToast({ title: "已拒绝", icon: "none" });
    },
  },
};
</script>

<style lang="scss">
.new-friends-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.unread-badge {
  background: #4caf50;
  padding: 20rpx 30rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.unread-text {
  font-size: 28rpx;
  color: #fff;
}

.clear-icon {
  font-size: 36rpx;
  color: #fff;
  padding: 10rpx;
}

.content {
  height: calc(100vh - 88rpx);
}

.section-title {
  font-size: 26rpx;
  color: #999;
  padding: 24rpx 30rpx 16rpx;
}

.request-item {
  display: flex;
  align-items: center;
  background: #fff;
  padding: 24rpx 30rpx;
  margin-bottom: 2rpx;

  &.processed {
    opacity: 0.6;
  }
}

.request-avatar {
  width: 90rpx;
  height: 90rpx;
  border-radius: 50%;
  background: #ddd;
  margin-right: 24rpx;
}

.request-info {
  flex: 1;
  min-width: 0;
}

.request-name {
  display: block;
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
  margin-bottom: 8rpx;
}

.request-msg {
  display: block;
  font-size: 26rpx;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 4rpx;
}

.request-source {
  display: block;
  font-size: 24rpx;
  color: #bbb;
}

.request-status {
  font-size: 26rpx;
  color: #999;
}

.request-actions {
  display: flex;
  gap: 16rpx;
}

.action-btn {
  padding: 16rpx 32rpx;
  border-radius: 36rpx;
  font-size: 26rpx;
  font-weight: 500;

  &.accept {
    background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
    color: #fff;
  }

  &.reject {
    background: #fff;
    color: #999;
    border: 1rpx solid #ddd;
  }
}

.empty {
  padding: 100rpx 30rpx;
  text-align: center;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}
</style>
