<template>
  <view 
    class="message-bubble"
    :class="{
      'self': isSelf,
      'other': !isSelf,
      'text': message.type === 'text',
      'image': message.type === 'image',
      'voice': message.type === 'voice',
      'location': message.type === 'location'
    }"
    @tap="onTap"
    @longpress="onLongPress"
  >
    <!-- 文本消息 -->
    <template v-if="message.type === 'text'">
      <text class="message-text">{{ message.content }}</text>
    </template>
    
    <!-- 图片消息 -->
    <template v-else-if="message.type === 'image'">
      <image 
        :src="message.content"
        mode="widthFix"
        class="message-image"
        :lazy-load="true"
        @load="onImageLoad"
        @error="onImageError"
      />
    </template>
    
    <!-- 语音消息 -->
    <template v-else-if="message.type === 'voice'">
      <view class="voice-message" @tap="playVoice">
        <uni-icons 
          :type="isPlaying ? 'pause-filled' : 'sound-filled'" 
          :size="24" 
          :color="isSelf ? '#fff' : '#333'"
        />
        <text class="voice-duration">{{ message.duration }}''</text>
        <view 
          v-if="isPlaying" 
          class="voice-wave"
          :class="{ 'playing': isPlaying }"
        />
      </view>
    </template>
    
    <!-- 位置消息 -->
    <template v-else-if="message.type === 'location'">
      <view class="location-message" @tap="openLocation">
        <view class="location-map">
          <image 
            :src="`https://api.map.baidu.com/staticimage/v2?center=${locationData.longitude},${locationData.latitude}&width=300&height=200&zoom=15`"
            mode="aspectFill"
            class="location-image"
          />
        </view>
        <view class="location-info">
          <text class="location-name">{{ locationData.name }}</text>
          <text class="location-address">{{ locationData.address }}</text>
        </view>
      </view>
    </template>
    
    <!-- 文件消息 -->
    <template v-else-if="message.type === 'file'">
      <view class="file-message" @tap="openFile">
        <view class="file-icon">
          <uni-icons type="folder" size="32" color="#666" />
        </view>
        <view class="file-info">
          <text class="file-name">{{ fileData.name }}</text>
          <text class="file-size">{{ formatFileSize(fileData.size) }}</text>
        </view>
      </view>
    </template>
    
    <!-- 消息状态 -->
    <view v-if="isSelf" class="message-status">
      <uni-icons 
        v-if="message.status === 'sending'"
        type="spinner-cycle" 
        size="14" 
        class="sending-icon" 
      />
      <uni-icons 
        v-else-if="message.status === 'sent'"
        type="checkmarkempty" 
        size="14" 
        color="#999" 
      />
      <uni-icons 
        v-else-if="message.status === 'delivered'"
        type="checkmarkempty" 
        size="14" 
        color="#4CAF50" 
      />
      <uni-icons 
        v-else-if="message.status === 'read'"
        type="checkmarkempty" 
        size="14" 
        color="#2196F3" 
      />
      <uni-icons 
        v-else-if="message.status === 'failed'"
        type="closeempty" 
        size="14" 
        color="#ff4757" 
      />
    </view>
    
    <!-- 已读回执 -->
    <view v-if="showReadReceipt" class="read-receipt">
      <text class="read-text">已读</text>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useStore } from 'vuex'

const props = defineProps({
  message: {
    type: Object,
    required: true
  },
  isSelf: {
    type: Boolean,
    default: false
  },
  showReadReceipt: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['tap', 'longpress'])

const store = useStore()
const isPlaying = ref(false)

// 计算属性
const userId = computed(() => store.state.user.id)
const locationData = computed(() => {
  if (props.message.type === 'location') {
    try {
      return JSON.parse(props.message.content)
    } catch (e) {
      return {
        name: '位置信息',
        address: '获取地址中...',
        longitude: 0,
        latitude: 0
      }
    }
  }
  return {}
})

const fileData = computed(() => {
  if (props.message.type === 'file') {
    try {
      return JSON.parse(props.message.content)
    } catch (e) {
      return {
        name: '未知文件',
        size: 0,
        url: ''
      }
    }
  }
  return {}
})

// 事件处理
const onTap = () => {
  emit('tap', props.message)
}

const onLongPress = () => {
  emit('longpress', props.message)
}

const onImageLoad = (e) => {
  console.log('图片加载完成:', e)
}

const onImageError = (e) => {
  console.error('图片加载失败:', e)
}

const playVoice = () => {
  if (isPlaying.value) {
    // 停止播放
    isPlaying.value = false
    // 这里可以添加停止音频播放的逻辑
  } else {
    // 开始播放
    isPlaying.value = true
    // 这里可以添加播放音频的逻辑
    uni.createInnerAudioContext().play()
    
    // 模拟播放结束
    setTimeout(() => {
      isPlaying.value = false
    }, props.message.duration * 1000)
  }
}

const openLocation = () => {
  uni.openLocation({
    latitude: locationData.value.latitude,
    longitude: locationData.value.longitude,
    name: locationData.value.name,
    address: locationData.value.address
  })
}

const openFile = () => {
  uni.downloadFile({
    url: fileData.value.url,
    success: (res) => {
      uni.openDocument({
        filePath: res.tempFilePath,
        success: () => {
          console.log('打开文件成功')
        },
        fail: (err) => {
          console.error('打开文件失败:', err)
        }
      })
    },
    fail: (err) => {
      console.error('下载文件失败:', err)
    }
  })
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
</script>

<style lang="scss" scoped>
.message-bubble {
  max-width: 500rpx;
  padding: 20rpx 24rpx;
  position: relative;
  word-break: break-word;
  line-height: 1.5;
  border-radius: 20rpx;
  transition: all 0.3s ease;
  
  &.self {
    background: linear-gradient(135deg, #95ec69 0%, #5bcb3d 100%);
    color: #fff;
    border-radius: 20rpx 20rpx 4rpx 20rpx;
    
    &::before {
      content: '';
      position: absolute;
      right: -10rpx;
      top: 0;
      border: 10rpx solid transparent;
      border-left-color: #5bcb3d;
      border-top-color: #5bcb3d;
    }
  }
  
  &.other {
    background: #fff;
    color: #333;
    border-radius: 20rpx 20rpx 20rpx 4rpx;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
    
    &::before {
      content: '';
      position: absolute;
      left: -10rpx;
      top: 0;
      border: 10rpx solid transparent;
      border-right-color: #fff;
      border-top-color: #fff;
    }
  }
  
  &.image {
    padding: 0;
    background: none;
    box-shadow: none;
    
    .message-image {
      max-width: 400rpx;
      border-radius: 12rpx;
      overflow: hidden;
    }
  }
  
  &.voice {
    padding: 16rpx 20rpx;
    
    .voice-message {
      display: flex;
      align-items: center;
      gap: 12rpx;
      
      .voice-duration {
        font-size: 24rpx;
        color: inherit;
        opacity: 0.8;
      }
      
      .voice-wave {
        width: 30rpx;
        height: 20rpx;
        display: flex;
        align-items: center;
        gap: 2rpx;
        
        &::before,
        &::after {
          content: '';
          width: 4rpx;
          height: 100%;
          background: currentColor;
          border-radius: 2rpx;
          opacity: 0.3;
        }
        
        &.playing::before,
        &.playing::after {
          animation: wave 0.6s ease-in-out infinite alternate;
        }
        
        &.playing::after {
          animation-delay: 0.3s;
        }
      }
    }
  }
  
  &.location {
    padding: 0;
    background: #fff;
    border-radius: 12rpx;
    overflow: hidden;
    
    .location-message {
      display: flex;
      flex-direction: column;
      
      .location-map {
        width: 100%;
        height: 200rpx;
        
        .location-image {
          width: 100%;
          height: 100%;
        }
      }
      
      .location-info {
        padding: 16rpx;
        
        .location-name {
          font-size: 28rpx;
          font-weight: 500;
          color: #333;
          margin-bottom: 8rpx;
          display: block;
        }
        
        .location-address {
          font-size: 24rpx;
          color: #666;
          display: block;
        }
      }
    }
  }
  
  &.file {
    .file-message {
      display: flex;
      align-items: center;
      gap: 16rpx;
      
      .file-icon {
        width: 60rpx;
        height: 60rpx;
        background: #f5f5f5;
        border-radius: 12rpx;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .file-info {
        flex: 1;
        
        .file-name {
          font-size: 28rpx;
          color: #333;
          margin-bottom: 4rpx;
          display: block;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        
        .file-size {
          font-size: 24rpx;
          color: #999;
          display: block;
        }
      }
    }
  }
}

.message-text {
  font-size: 32rpx;
}

.message-status {
  position: absolute;
  bottom: -20rpx;
  right: 0;
  display: flex;
  align-items: center;
  gap: 4rpx;
  
  .sending-icon {
    animation: rotate 1s linear infinite;
  }
}

.read-receipt {
  position: absolute;
  bottom: -20rpx;
  right: 0;
  
  .read-text {
    font-size: 20rpx;
    color: #2196F3;
  }
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes wave {
  from { 
    opacity: 0.3;
    transform: scaleY(0.5);
  }
  to { 
    opacity: 1;
    transform: scaleY(1);
  }
}

// 按压效果
.message-bubble:active {
  transform: scale(0.98);
  opacity: 0.8;
}
</style>