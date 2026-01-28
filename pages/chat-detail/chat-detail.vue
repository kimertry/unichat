<template>
  <view class="chat-detail-page">
    <view class="nav-bar">
      <view class="nav-back" @tap="goBack">
        <text class="back-icon">‹</text>
      </view>
      <view class="nav-contact" @tap="goContactDetail">
        <image :src="contactAvatar" class="nav-avatar" mode="aspectFill" />
        <text class="nav-title">{{ contactName }}</text>
      </view>
      <view class="nav-more" @tap="showMoreMenu">
        <text class="more-icon">⋮</text>
      </view>
    </view>

    <view v-if="showMenu" class="action-mask" @tap="hideMenu"></view>
    <view v-if="showMenu" class="more-menu">
      <view class="menu-item" @tap="goContactDetail">
        <text class="menu-text">查看联系人详情</text>
      </view>
      <view class="menu-item danger" @tap="clearMessages">
        <text class="menu-text">清空聊天记录</text>
      </view>
      <view class="menu-item" @tap="deleteContact">
        <text class="menu-text">删除好友</text>
      </view>
    </view>

    <scroll-view
      class="message-list"
      scroll-y
      :scroll-into-view="scrollIntoView"
      :scroll-with-animation="scrollAnimation"
      id="messageScroll"
      ref="scrollView"
    >
      <view
        v-for="(msg, index) in messages"
        :key="msg.id"
        :id="'msg_' + msg.id"
        class="message-wrapper"
        :class="{ self: msg.senderId === userId, 'new-message': msg.isNew }"
      >
        <image
          :src="msg.senderId === userId ? userAvatar : contactAvatar"
          class="msg-avatar"
          mode="aspectFill"
        />
        <image
            v-if="msg.type === 'image'"
            :src="msg.content"
            class="msg-image"
            mode="widthFix"
            @tap="previewImage(msg.content)"
          />
          <view v-else class="message-bubble" :class="msg.type">
            <text class="msg-text">{{ msg.content }}</text>
          </view>
      </view>
      <view id="scrollBottomAnchor"></view>
    </scroll-view>

    <view class="input-area">
      <view class="input-wrapper">
        <view class="tool-btn" @tap="chooseImage">
          <text class="tool-icon">⊕</text>
        </view>
        <input
          class="message-input"
          v-model="inputText"
          type="text"
          placeholder="发送消息..."
          :adjust-position="false"
          @confirm="sendMessage"
        />
        <view class="send-btn" @tap="inputText.trim() ? sendMessage() : null" :class="{ active: inputText.trim().length > 0 }">
          <text class="send-icon">➤</text>
        </view>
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

const mockContacts = [
  { id: "req_001", avatar: getAvatarById("req_001"), nickname: "张三", signature: "热爱生活，积极向上", level: 8, isOnline: true, region: "北京", phone: "138****8000", gender: "男" },
  { id: "req_002", avatar: getAvatarById("req_002"), nickname: "李四", signature: "每天进步一点点", level: 5, isOnline: false, region: "上海", phone: "139****9000", gender: "女" },
  { id: "req_003", avatar: getAvatarById("req_003"), nickname: "王五", signature: "技术改变世界", level: 12, isOnline: true, region: "深圳", phone: "137****7000", gender: "男" },
  { id: "req_004", avatar: getAvatarById("req_004"), nickname: "赵六", signature: "很高兴认识你", level: 3, isOnline: false, region: "广州", phone: "136****6000", gender: "男" },
];

const mockMessages = {
  session_001: [
    {
      id: "msg_001",
      senderId: "user_001",
      content: "你好，最近怎么样？",
      type: "text",
      time: "14:25",
    },
    {
      id: "msg_002",
      senderId: "contact_001",
      content: "挺好的，在忙项目",
      type: "text",
      time: "14:26",
    },
    {
      id: "msg_003",
      senderId: "user_001",
      content: "辛苦了，注意休息",
      type: "text",
      time: "14:28",
    },
    {
      id: "msg_004",
      senderId: "contact_001",
      content: "好的，明天见！",
      type: "text",
      time: "14:30",
    },
  ],
  session_002: [
    {
      id: "msg_005",
      senderId: "contact_002",
      content: "文件已发送，请查收",
      type: "text",
      time: "12:10",
    },
    {
      id: "msg_006",
      senderId: "user_001",
      content: "收到，谢谢！",
      type: "text",
      time: "12:15",
    },
  ],
  session_003: [
    {
      id: "msg_007",
      senderId: "contact_003",
      content: "/static/images/demo.jpg",
      type: "image",
      time: "昨天",
    },
  ],
  session_004: [
    {
      id: "msg_008",
      senderId: "contact_004",
      content: "[语音消息]",
      type: "text",
      time: "2天前",
    },
  ],
};

export default {
  data() {
    return {
      sessionId: "",
      contact: null,
      messages: [],
      inputText: "",
      scrollIntoView: "",
      scrollAnimation: false,
      isScrolling: false,
      userId: "user_001",
      userAvatar: "/static/avatars/coo.png",
      contactAvatar: "/static/avatars/安详.png",
      isTyping: false,
      showMenu: false,
    };
  },
  computed: {
    contactName() {
      return this.contact?.nickname || "聊天";
    },
    canSend() {
      return this.inputText.trim().length > 0;
    },
  },
  onLoad(options) {
    const sessionId = options.sessionId;
    this.sessionId = sessionId;
    this.loadData(sessionId);
  },
  onShow() {
    uni.setStorageSync(`viewed_${this.sessionId}`, Date.now());
    this.clearUnread();
    if (this.sessionId && this.messages.length > 0) {
      const lastMsg = this.messages[this.messages.length - 1];
      this.updateSessionLastMessage(lastMsg);
    }
  },
  onUnload() {
    if (this.messages.length > 0) {
      uni.setStorageSync(`scroll_${this.sessionId}`, "msg_" + this.messages[this.messages.length - 1].id);
    }
  },
methods: {
loadData(sessionId) {
      const sessions = uni.getStorageSync("chatSessions") || [];
      const session = sessions.find(s => s.id === sessionId);

      if (session?.contact) {
        this.contact = session.contact;
      } else {
        let contactId = sessionId;
        if (sessionId.startsWith("s_")) {
          contactId = sessionId.replace("s_", "");
        }
        const found = mockContacts.find(c => c.id === contactId);
        if (found) {
          this.contact = found;
        } else {
          this.contact = {
            id: contactId,
            avatar: getAvatarById(contactId),
            nickname: "未知联系人"
          };
        }
      }

      if (this.contact?.avatar) {
        this.contactAvatar = this.contact.avatar;
      } else {
        this.contactAvatar = "/static/avatars/default.jpg";
      }

      this.contactAvatar = this.contact.avatar;
      const storageKey = `chat_${sessionId}`;
      const isCleared = uni.getStorageSync(`cleared_${sessionId}`) || false;
      
      if (isCleared) {
        this.messages = [];
      } else {
        const savedMessages = uni.getStorageSync(storageKey) || [];
        this.messages = savedMessages.map((m) => ({ ...m, isNew: false }));
      }
      
      this.$nextTick(() => {
        const key = `scroll_${sessionId}`;
        const saved = uni.getStorageSync(key);
        if (saved) {
          this.scrollIntoView = saved;
          setTimeout(() => {
            this.scrollIntoView = "";
          }, 300);
        } else {
          this.scrollToBottom();
        }
      });
    },
    scrollToBottom() {
      if (this.isScrolling) return;
      this.isScrolling = true;
      const msgId = "msg_" + this.messages[this.messages.length - 1].id;
      this.scrollIntoView = msgId + "_temp";
      setTimeout(() => {
        this.scrollIntoView = msgId;
        setTimeout(() => {
          this.isScrolling = false;
        }, 350);
      }, 100);
    },
    clearUnread() {
      const sessions = uni.getStorageSync("chatSessions") || [];
      const sessionIndex = sessions.findIndex(s => s.id === this.sessionId);
      if (sessionIndex > -1) {
        sessions[sessionIndex].unreadCount = 0;
        uni.setStorageSync("chatSessions", sessions);
      }
    },
    async sendMessage() {
      if (!this.inputText.trim()) return;
      const content = this.inputText.trim();
      this.inputText = "";
      const msg = {
        id: `msg_${Date.now()}`,
        senderId: this.userId,
        content: content,
        type: "text",
        time: new Date().toLocaleTimeString("zh-CN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        ts: Date.now(),
        isNew: true,
      };
      this.messages.push(msg);
      this.saveMessages();
      this.updateSessionLastMessage(msg);
      this.$nextTick(() => {
        this.scrollToBottom();
        setTimeout(() => {
          msg.isNew = false;
        }, 400);
      });
      if (Math.random() > 0.5) {
        this.showTyping();
      }
    },
    updateSessionLastMessage(msg) {
      const sessions = uni.getStorageSync("chatSessions") || [];
      const sessionIndex = sessions.findIndex(s => s.id === this.sessionId);
      if (sessionIndex > -1) {
        sessions[sessionIndex].lastMessage = {
          content: msg.type === "text" ? msg.content : (msg.type === "image" ? "[图片]" : msg.type === "voice" ? "[语音]" : msg.content || ""),
          type: msg.type,
          time: msg.time,
          ts: msg.ts,
        };
        uni.setStorageSync("chatSessions", sessions);
      }
    },
    saveMessages() {
      const storageKey = `chat_${this.sessionId}`;
      const savedMessages = this.messages
        .filter((m) => {
          const baseMessages = mockMessages[this.sessionId] || [];
          return !baseMessages.find((bm) => bm.id === m.id);
        })
        .map((m) => ({ ...m, isNew: false, timeStamp: Date.now() }));
      uni.setStorageSync(storageKey, savedMessages);
    },
    showTyping() {
      this.isTyping = true;
      setTimeout(() => {
        this.isTyping = false;
        const replies = ["好的，收到！", "没问题～", "哈哈", "知道了", "稍等"];
        const imageUrls = [
          "/static/avatars/安详.png",
          "/static/avatars/开心.png",
          "/static/avatars/超开心.png",
          "/static/avatars/调皮.png",
          "/static/avatars/感动.png",
          "/static/avatars/乖巧.png",
          "/static/avatars/哈哈.png",
          "/static/avatars/害羞.png",
          "/static/avatars/含蓄.png",
          "/static/avatars/嘿.png"
        ];

        const isImage = Math.random() > 0.7;
        const replyMsg = {
          id: `msg_${Date.now()}`,
          senderId: this.contact?.id || "contact",
          content: isImage ? imageUrls[Math.floor(Math.random() * imageUrls.length)] : replies[Math.floor(Math.random() * replies.length)],
          type: isImage ? "image" : "text",
          time: new Date().toLocaleTimeString("zh-CN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          ts: Date.now(),
          isNew: true,
        };
        setTimeout(() => {
          replyMsg.isNew = false;
          this.saveMessages();
        }, 400);
        this.messages.push(replyMsg);
        this.updateSessionLastMessage(replyMsg);
        this.$nextTick(() => {
          this.scrollToBottom();
        });
      }, 1500);
    },
    previewImage(url) {
      const urls = this.messages
        .filter((m) => m.type === "image")
        .map((m) => m.content);
      uni.previewImage({ current: url, urls: urls });
    },
    chooseImage() {
      uni.chooseImage({
        count: 1,
        success: (res) => {
          const tempFilePath = res.tempFilePaths[0];
          this.sendImage(tempFilePath);
        },
        fail: (err) => {
          console.error("选择图片失败:", err);
        },
      });
    },
    sendImage(content) {
      const msg = {
        id: `msg_${Date.now()}`,
        senderId: this.userId,
        content: content,
        type: "image",
        time: new Date().toLocaleTimeString("zh-CN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        ts: Date.now(),
        isNew: true,
      };
      this.messages.push(msg);
      this.saveMessages();
      this.updateSessionLastMessage(msg);
      this.$nextTick(() => {
        this.scrollToBottom();
        setTimeout(() => {
          msg.isNew = false;
        }, 400);
      });
      if (Math.random() > 0.5) {
        this.showTyping();
      }
    },
    showMoreMenu() {
      this.showMenu = true;
    },
    hideMenu() {
      this.showMenu = false;
    },
    clearMessages() {
      uni.showModal({
        title: "清空聊天记录",
        content: "确定要清空所有聊天记录吗？",
        success: (res) => {
          if (res.confirm) {
            this.messages = [];
            uni.removeStorageSync(`chat_${this.sessionId}`);
            uni.setStorageSync(`cleared_${this.sessionId}`, true);
            
            const sessions = uni.getStorageSync("chatSessions") || [];
            const sessionIndex = sessions.findIndex(s => s.id === this.sessionId);
            if (sessionIndex > -1) {
              sessions[sessionIndex].isCleared = true;
              sessions[sessionIndex].lastMessage = {
                content: "",
                type: "text",
                time: "",
                ts: 0,
              };
              uni.setStorageSync("chatSessions", sessions);
            }
            
            uni.showToast({ title: "已清空", icon: "success" });
          }
          this.hideMenu();
        },
      });
    },
    deleteContact() {
      uni.showModal({
        title: "删除好友",
        content: `确定要删除${this.contact?.nickname || "该联系人"}吗？聊天记录也将删除`,
        success: (res) => {
          if (res.confirm) {
            const contacts = uni.getStorageSync("contacts") || [];
            const newContacts = contacts.filter(c => c.id !== this.contactId);
            uni.setStorageSync("contacts", newContacts);
            
            const sessions = uni.getStorageSync("chatSessions") || [];
            const newSessions = sessions.filter(s => s.id !== this.sessionId);
            uni.setStorageSync("chatSessions", newSessions);
            
            uni.removeStorageSync(`chat_${this.sessionId}`);
            uni.removeStorageSync(`cleared_${this.sessionId}`);
            uni.removeStorageSync(`viewed_${this.sessionId}`);
            
            uni.showToast({ title: "已删除", icon: "success" });
            setTimeout(() => uni.navigateBack(), 1000);
          }
          this.hideMenu();
        },
      });
    },
    goContactDetail() {
      const contactId = this.contact?.id || this.sessionId.replace(/^s_/, '');
      this.hideMenu();
      uni.navigateTo({
        url: `/pages/contact-detail/contact-detail?id=${contactId}`,
        animationType: "slide-in-right",
        animationDuration: 300,
      });
    },
    goBack() {
      uni.navigateBack({
        animationType: "slide-out-right",
        animationDuration: 300,
      });
    },
  },
};
</script>

<style lang="scss">
.chat-detail-page {
  height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 88rpx;
  background: #fff;
  display: flex;
  align-items: center;
  padding: 0 20rpx;
  border-bottom: 1rpx solid #eee;
  padding-top: var(--safe-area-top);
  z-index: 100;
}

.nav-back,
.nav-more {
  width: 80rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  font-size: 48rpx;
  color: #333;
}

.nav-contact {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
}

.nav-avatar {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: #ddd;
}

.nav-title {
  font-size: 34rpx;
  font-weight: 500;
  color: #333;
}

.more-icon {
  font-size: 36rpx;
  color: #333;
}

.message-list {
  flex: 1;
  padding: 20rpx;
  padding-bottom: 120rpx;
  padding-top: calc(108rpx + var(--safe-area-top));
  height: calc(
    100vh - 88rpx - var(--safe-area-top) - 120rpx - var(--safe-area-bottom)
  );
}

.message-wrapper {
  display: flex;
  align-items: flex-start;
  margin-bottom: 30rpx;

  &.self {
    flex-direction: row-reverse;

    .message-bubble {
      background: linear-gradient(135deg, #95ec69 0%, #5bcb3d 100%);
      border-radius: 20rpx 20rpx 4rpx 20rpx;
    }

    &.new-message .message-bubble {
      animation: unfoldRight 0.6s ease-out forwards;
      transform-origin: right center;
    }

    &.new-message .msg-avatar {
      animation: slideUpFadeIn 0.3s ease-out forwards;
    }

    .msg-image {
      margin-top: 20rpx;
      margin-right: 20rpx;
    }
  }

  &:not(.self) {
    &.new-message .message-bubble {
      animation: unfoldLeft 0.3s ease-out forwards;
      transform-origin: left center;
    }

    &.new-message .msg-avatar {
      animation: slideUpFadeIn 0.3s ease-out forwards;
    }

    .msg-image {
      margin-top: 20rpx;
      margin-left: 100rpx;
    }
  }
}

@keyframes unfoldLeft {
  from {
    opacity: 0;
    transform: scaleX(0);
  }
  to {
    opacity: 1;
    transform: scaleX(1);
  }
}

@keyframes unfoldRight {
  from {
    opacity: 0;
    mask-image: linear-gradient(to right, transparent 0%, black 100%);
    -webkit-mask-image: linear-gradient(to right, transparent 0%, black 100%);
    mask-size: 500% 100%;
    -webkit-mask-size: 500% 100%;
    mask-position: right center;
    -webkit-mask-position: right center;
  }
  to {
    opacity: 1;
    mask-position: left center;
    -webkit-mask-position: left center;
  }
}

@keyframes slideUpFadeIn {
  from {
    opacity: 0;
    transform: translateY(40rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.msg-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: #ddd;
  flex-shrink: 0;
}

.message-bubble {
  max-width: 70%;
  padding: 20rpx 24rpx;
  background: #fff;
  border-radius: 20rpx 20rpx 20rpx 4rpx;
  margin: 0 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);

  &.image {
    padding: 0;
    background: transparent;
    box-shadow: none;
  }
}

.msg-text {
  font-size: 30rpx;
  color: #333;
  line-height: 1.5;
  word-break: break-word;
}

.msg-image {
  width: 240rpx;
  height: 240rpx;
  border-radius: 12rpx;
  object-fit: cover;
}

#scrollBottomAnchor {
  height: 1rpx;
}

.input-area {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  border-top: 1rpx solid #eee;
  padding: 16rpx 20rpx;
  padding-bottom: calc(16rpx + var(--safe-area-bottom));
  z-index: 10;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 40rpx;
  padding: 12rpx 16rpx;
}

.tool-btn {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 8rpx;
}

.tool-icon {
  font-size: 36rpx;
  color: #666;
}

.message-input {
  flex: 1;
  font-size: 30rpx;
  height: 56rpx;
  line-height: 56rpx;
  padding: 0 16rpx;
}

.send-btn {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 12rpx;
  transition: all 0.3s ease;

  &.active {
    background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  }

  &:active {
    transform: scale(0.9);
  }
}

.send-icon {
  color: #fff;
  font-size: 28rpx;
}

.action-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 998;
}

.more-menu {
  position: fixed;
  top: 88rpx;
  right: 20rpx;
  background: #fff;
  border-radius: 16rpx;
  padding: 10rpx 0;
  min-width: 200rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.15);
  z-index: 999;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  padding: 0 30rpx;

  &:active {
    background: #f5f5f5;
  }

  .menu-text {
    font-size: 28rpx;
    color: #333;
  }

  &.danger .menu-text {
    color: #ff4757;
  }
}
</style>
