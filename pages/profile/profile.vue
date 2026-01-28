<template>
  <view class="profile-page">
    <view class="profile-content">
      <view class="user-card">
        <view class="user-header">
          <image
            class="user-avatar"
            :src="user.avatar"
            mode="aspectFill"
            @tap="changeAvatar"
          />
          <view class="user-info">
            <text class="user-nickname">{{ user.nickname }}</text>
            <text class="user-signature">{{ user.signature }}</text>
            <view class="level-info">
              <text class="level-badge">Lv.{{ user.level }}</text>
              <view class="exp-bar">
                <view
                  class="exp-progress"
                  :style="{ width: expPercent + '%' }"
                ></view>
              </view>
              <text class="exp-text">{{ user.exp }}/{{ user.maxExp }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section-title">我的功能</view>
        <view class="function-grid">
          <view
            v-for="(item, index) in functions"
            :key="item.id"
            class="function-item"
            @tap="handleFunction(item)"
          >
            <view class="func-icon" :style="{ background: item.color }">{{
              item.icon
            }}</view>
            <text class="func-name">{{ item.name }}</text>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section-title">常用功能</view>
        <view class="menu-list">
          <view class="menu-item" @tap="handleMenu('my-qr')">
            <text class="menu-icon">📱</text>
            <text class="menu-text">我的二维码</text>
            <text class="menu-arrow">›</text>
          </view>
          <view class="menu-item" @tap="handleMenu('favorites')">
            <text class="menu-icon">⭐</text>
            <text class="menu-text">我的收藏</text>
            <text class="menu-arrow">›</text>
          </view>
          <view class="menu-item" @tap="handleMenu('files')">
            <text class="menu-icon">📁</text>
            <text class="menu-text">文件管理器</text>
            <text class="menu-arrow">›</text>
          </view>
          <view class="menu-item" @tap="handleMenu('help')">
            <text class="menu-icon">💬</text>
            <text class="menu-text">帮助与反馈</text>
            <text class="menu-arrow">›</text>
          </view>
        </view>
      </view>

      <view class="logout-btn" @tap="handleLogout">退出登录</view>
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
      user: {
        id: "user_001",
        avatar: "/static/avatars/hello.png",
        nickname: "我",
        signature: "这个人很懒，什么都没写",
        level: 5,
        exp: 35,
        maxExp: 100,
      },
      functions: [
        { id: "moments", name: "朋友圈", icon: "📭", color: "#9C27B0" },
        { id: "wallet", name: "钱包", icon: "💰", color: "#2196F3" },
        { id: "album", name: "相册", icon: "🖼️", color: "#E91E63" },
        { id: "notes", name: "笔记", icon: "📝", color: "#FF9800" },
        { id: "calendar", name: "日历", icon: "📅", color: "#00BCD4" },
        { id: "services", name: "服务", icon: "🔧", color: "#607D8B" },
      ],
    };
  },
  computed: {
    expPercent() {
      return (this.user.exp / this.user.maxExp) * 100;
    },
  },
  methods: {
    changeAvatar() {
      const avatarList = [
        "coo.png", "hello.png", "安详.png", "暴躁.png", "超开心.png",
        "调皮.png", "饿了.png", "感动.png", "乖巧.png", "哈哈.png",
        "害羞.png", "含蓄.png", "喊.png", "嘿.png", "嘿嘿 (2).png",
        "嘿嘿.png", "惊喜.png", "惊讶.png", "开心.png", "了解.png",
        "脸红.png", "难过.png", "难受.png", "哦吼.png", "强壮.png",
        "认真的？.png", "生气.png", "思考.png", "疼.png", "哇哦.png",
        "无语.png", "疑问 (2).png", "疑问.png", "晕.png", "眨眼.png",
        "皱眉.png", "尊都.png", "logo.png"
      ];
      const randomFile = avatarList[Math.floor(Math.random() * avatarList.length)];
      this.user.avatar = "/static/" + randomFile;
      uni.showToast({ title: "头像已更新", icon: "success" });
    },
    handleFunction(item) {
      const animation = uni.createAnimation({
        duration: 150,
        timingFunction: "ease",
      });
      animation.scale(0.9).step();
      this.funcAnimations = {
        ...this.funcAnimations,
        [item.id]: animation.export(),
      };

      setTimeout(() => {
        animation.scale(1).step();
        this.funcAnimations = {
          ...this.funcAnimations,
          [item.id]: animation.export(),
        };
      }, 150);

      setTimeout(() => {
        uni.showToast({ title: item.name, icon: "none" });
      }, 300);
    },
    handleMenu(id) {
      uni.showToast({ title: id, icon: "none" });
    },
    goSettings() {
      uni.showToast({ title: "设置", icon: "none" });
    },
    handleLogout() {
      uni.showModal({
        title: "提示",
        content: "确定要退出登录吗？",
        success: (res) => {
          if (res.confirm) {
            uni.showToast({ title: "已退出", icon: "success" });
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

.profile-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.profile-content {
  padding: 20rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
}

.user-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.user-header {
  display: flex;
  align-items: center;
}

.user-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
  margin-right: 24rpx;
  background: #ddd;
  transition: transform 0.3s ease;

  &:active {
    transform: scale(0.95);
  }
}

.user-info {
  flex: 1;
}

.user-nickname {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: #fff;
  margin-bottom: 8rpx;
}

.user-signature {
  display: block;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 16rpx;
}

.level-info {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.level-badge {
  background: rgba(255, 255, 255, 0.2);
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  font-size: 22rpx;
  color: #fff;
}

.exp-bar {
  flex: 1;
  height: 6rpx;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3rpx;
  overflow: hidden;
}

.exp-progress {
  height: 100%;
  background: #ffd700;
  border-radius: 3rpx;
  transition: width 0.3s ease;
}

.exp-text {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.7);
}

.section {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
}

.section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #999;
  padding: 20rpx 30rpx 16rpx;
}

.function-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
  padding: 0 20rpx 20rpx;
}

.function-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx;
  transition: transform 0.2s;

  &:active {
    transform: scale(0.9);
  }
}

.func-icon {
  width: 72rpx;
  height: 72rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  margin-bottom: 10rpx;
}

.func-name {
  font-size: 24rpx;
  color: #333;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
  transition: background 0.2s;

  &:last-child {
    border-bottom: none;
  }

  &:active {
    background: #f5f5f5;
  }

  &.logout {
    justify-content: center;
  }
}

.menu-icon {
  font-size: 36rpx;
  margin-right: 24rpx;
}

.menu-text {
  flex: 1;
  font-size: 30rpx;
  color: #333;
}

.menu-arrow {
  color: #ccc;
  font-size: 32rpx;
}

.logout-btn {
  margin: 40rpx 20rpx;
  height: 96rpx;
  background: linear-gradient(135deg, #ff6b6b 0%, #ff4757 100%);
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 32rpx;
  transition: transform 0.2s;

  &:active {
    transform: scale(0.98);
  }
}
</style>
