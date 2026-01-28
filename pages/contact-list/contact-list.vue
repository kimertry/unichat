<template>
  <view class="contact-list-page">
    <view class="search-bar">
      <view class="search-input-wrap">
        <text class="search-icon">🔍</text>
        <input class="search-input" type="text" v-model="searchKeyword" placeholder="搜索联系人" @input="onSearch" />
        <text v-if="searchKeyword" class="clear-icon" @tap="clearSearch">✕</text>
      </view>
    </view>
    <scroll-view class="contact-scroll" scroll-y :show-scrollbar="false">
      <view class="contact-content">
        <template v-if="!searchKeyword">
          <view class="section">
            <view class="section-item" @tap="goNewFriends">
              <view class="section-icon add-friend"><text>+</text></view>
              <text class="section-name">新的朋友</text>
              <view v-if="pendingCount > 0" class="section-badge">{{ pendingCount }}</view>
            </view>
          </view>
          <view class="section">
            <view class="section-title">全部联系人 ({{ contacts.length }})</view>
            <view v-for="contact in contacts" :key="contact.id" class="contact-item" @tap="goDetail(contact)">
              <image :src="contact.avatar" class="contact-avatar" mode="aspectFill" />
              <text class="contact-name">{{ contact.nickname }}</text>
              <view v-if="contact.isOnline" class="online-dot"></view>
            </view>
          </view>
        </template>
        <template v-if="searchKeyword">
          <view class="search-results" v-if="searchResults.length > 0">
            <view v-for="contact in searchResults" :key="contact.id" class="contact-item" @tap="goDetail(contact)">
              <image :src="contact.avatar" class="contact-avatar" mode="aspectFill" />
              <text class="contact-name">{{ contact.nickname }}</text>
              <view v-if="contact.isOnline" class="online-dot"></view>
            </view>
          </view>
          <view v-if="searchResults.length === 0" class="no-results"><text>未找到相关联系人</text></view>
        </template>
      </view>
    </scroll-view>
  </view>
</template>
<script>
const mockContacts = [
];
const mockRequests = [
  { id: "req_001", avatar: "/static/avatars/感动.png", nickname: "钱七", signature: "一起学习进步", message: "我是通过群聊认识你的", source: "群聊：技术交流", status: "pending", timestamp: Date.now() - 3600000 },
  { id: "req_002", avatar: "/static/avatars/嘿.png", nickname: "孙八", signature: "新朋友，多多指教", message: "朋友推荐加你", source: "朋友推荐", status: "pending", timestamp: Date.now() - 7200000 },
];
export default {
  data() { return { contacts: mockContacts, friendRequests: [], pendingCount: 0, searchKeyword: "", searchResults: [] }; },
  onLoad() { this.loadData(); },
  onShow() { this.loadData(); },
  methods: {
    loadData() {
      const savedContacts = uni.getStorageSync("contacts") || [];
      const mockIds = mockContacts.map(c => c.id);
      const savedWithoutMock = savedContacts.filter(c => !mockIds.includes(c.id));
      this.contacts = [...mockContacts, ...savedWithoutMock];
      this.friendRequests = uni.getStorageSync("friendRequests") || mockRequests;
      const lastViewTime = uni.getStorageSync("newFriendsLastViewTime") || 0;
      this.pendingCount = this.friendRequests.filter(r => r.status === "pending" && r.timestamp > lastViewTime).length;
    },
    goDetail(contact) { uni.navigateTo({ url: `/pages/contact-detail/contact-detail?id=${contact.id}`, animationType: "slide-in-right", animationDuration: 300 }); },
    goNewFriends() { uni.navigateTo({ url: "/pages/new-friends/new-friends", animationType: "slide-in-right", animationDuration: 300 }); },
    onSearch() {
      if (!this.searchKeyword.trim()) { this.searchResults = []; return; }
      const keyword = this.searchKeyword.toLowerCase().trim();
      this.searchResults = this.contacts.filter(c => c.nickname.toLowerCase().includes(keyword));
    },
    clearSearch() { this.searchKeyword = ""; this.searchResults = []; },
  },
};
</script>
<style lang="scss">
.contact-list-page { height: 100vh; background: #f5f5f5; overflow: hidden; }
.search-bar { background: #fff; padding: 20rpx; border-bottom: 1rpx solid #eee; }
.search-input-wrap { display: flex; align-items: center; background: #f5f5f5; border-radius: 36rpx; padding: 16rpx 24rpx; }
.search-icon { font-size: 28rpx; margin-right: 16rpx; }
.search-input { flex: 1; font-size: 28rpx; }
.clear-icon { font-size: 28rpx; color: #999; padding: 8rpx; }
.contact-scroll { height: calc(100vh - 108rpx); }
.contact-content { padding: 20rpx; padding-bottom: calc(20rpx + env(safe-area-inset-bottom)); }
.search-results { background: #fff; border-radius: 16rpx; overflow: hidden; }
.no-results { text-align: center; padding: 60rpx 20rpx; color: #999; font-size: 28rpx; }
.section { background: #fff; margin-bottom: 20rpx; }
.section-item { display: flex; align-items: center; padding: 24rpx 30rpx; background: #fff; &:active { background: #f5f5f5; } }
.section-icon { width: 80rpx; height: 80rpx; border-radius: 20rpx; display: flex; align-items: center; justify-content: center; margin-right: 24rpx; font-size: 36rpx; color: #fff; &.add-friend { background: linear-gradient(135deg, #4caf50 0%, #45a049 100%); } }
.section-name { font-size: 32rpx; color: #333; flex: 1; }
.section-badge { background: #ff4757; color: #fff; font-size: 22rpx; padding: 4rpx 12rpx; border-radius: 20rpx; }
.section-title { font-size: 26rpx; color: #999; padding: 20rpx 30rpx 10rpx; }
.contact-item { display: flex; align-items: center; padding: 20rpx 30rpx; border-bottom: 1rpx solid #f5f5f5; &:active { background: #f5f5f5; } &:last-child { border-bottom: none; } }
.contact-avatar { width: 90rpx; height: 90rpx; border-radius: 50%; background: #ddd; margin-right: 24rpx; }
.contact-name { font-size: 32rpx; color: #333; flex: 1; }
.online-dot { width: 16rpx; height: 16rpx; border-radius: 50%; background: #4caf50; }
</style>
