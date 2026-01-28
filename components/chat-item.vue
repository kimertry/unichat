<template>
  <view class="chat-item" @tap="onTap">
    <view class="avatar-container">
      <image 
        :src="contact.avatar" 
        class="avatar"
        mode="aspectFill"
        :lazy-load="true"
      />
      <view 
        v-if="contact.isOnline" 
        class="online-status"
      />
      <view 
        v-if="session.unreadCount > 0" 
        class="unread-badge"
      >
        {{ session.unreadCount > 99 ? '99+' : session.unreadCount }}
      </view>
    </view>
    
    <view class="content">
      <view class="header">
        <text class="nickname">{{ contact.nickname }}</text>
        <text class="time">{{ session.lastMessage.time }}</text>
      </view>
      
      <view class="footer">
        <view class="last-message">
          <text 
            v-if="session.lastMessage.type === 'text'"
            class="message-text"
          >
            {{ session.lastMessage.content }}
          </text>
          <text 
            v-else-if="session.lastMessage.type === 'image'"
            class="message-type"
          >
            [图片]
          </text>
          <text 
            v-else
            class="message-type"
          >
            [{{ session.lastMessage.type }}]
          </text>
        </view>
        
        <view class="status-icons">
          <uni-icons 
            v-if="session.isTop"
            type="star-filled"
            size="16"
            color="#ff9500"
            class="top-icon"
          />
          <uni-icons 
            v-if="session.muted"
            type="sound-off"
            size="16"
            color="#999"
            class="muted-icon"
          />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'

const props = defineProps({
  session: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['tap'])

const store = useStore()

const contact = computed(() => {
  const contactId = props.session.contactId
  return store.state.chat.contacts.find(c => c.id === contactId) || {
    id: contactId,
    avatar: '/static/avatars/default.jpg',
    nickname: '未知用户',
    isOnline: false
  }
})

const onTap = () => {
  emit('tap', props.session)
}
</script>

<style lang="scss" scoped>
.chat-item {
  display: flex;
  padding: 24rpx;
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  
  &:active {
    transform: scale(0.98);
    background: #f8f9fa;
  }
  
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 6rpx;
    background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  
  &.has-new-message::before {
    opacity: 1;
  }
}

.avatar-container {
  position: relative;
  margin-right: 24rpx;
  flex-shrink: 0;
}

.avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: #f5f5f5;
}

.online-status {
  position: absolute;
  right: 6rpx;
  bottom: 6rpx;
  width: 20rpx;
  height: 20rpx;
  background: #4CAF50;
  border-radius: 50%;
  border: 3rpx solid #fff;
  box-shadow: 0 2rpx 8rpx rgba(76, 175, 80, 0.3);
}

.unread-badge {
  position: absolute;
  right: -6rpx;
  top: -6rpx;
  background: #ff4757;
  color: #fff;
  font-size: 20rpx;
  padding: 4rpx 10rpx;
  border-radius: 20rpx;
  min-width: 32rpx;
  text-align: center;
  line-height: 1.2;
  box-shadow: 0 2rpx 8rpx rgba(255, 71, 87, 0.3);
  font-weight: 500;
}

.content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 96rpx;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.nickname {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.time {
  font-size: 24rpx;
  color: #999;
  margin-left: 16rpx;
  flex-shrink: 0;
}

.footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.last-message {
  flex: 1;
  overflow: hidden;
}

.message-text {
  font-size: 28rpx;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.4;
}

.message-type {
  font-size: 28rpx;
  color: #999;
  font-style: italic;
}

.status-icons {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-left: 16rpx;
  flex-shrink: 0;
}

.top-icon {
  animation: starPulse 2s ease-in-out infinite;
}

@keyframes starPulse {
  0%, 100% { 
    transform: scale(1); 
    opacity: 1; 
  }
  50% { 
    transform: scale(1.1); 
    opacity: 0.8; 
  }
}

// 置顶会话特殊样式
.chat-item.top-item {
  background: linear-gradient(135deg, #fff9e6 0%, #fffbf0 100%);
  border: 2rpx solid #ff9500;
  
  &::before {
    opacity: 1;
    background: linear-gradient(135deg, #ff9500 0%, #ff8c00 100%);
  }
}

// 未读消息特殊样式
.chat-item.has-unread {
  .nickname {
    font-weight: 600;
    color: #333;
  }
  
  .message-text {
    color: #333;
    font-weight: 500;
  }
}
</style>