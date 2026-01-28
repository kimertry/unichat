<template>
  <view 
    class="voice-message-container"
    :class="{ 'self': isSelf, 'playing': isPlaying }"
    @tap="togglePlay"
  >
    <!-- 语音气泡 -->
    <view class="voice-bubble">
      <!-- 播放图标 -->
      <view class="play-icon">
        <uni-icons 
          :type="isPlaying ? 'pause-filled' : 'sound-filled'" 
          :size="24" 
          :color="isSelf ? '#fff' : '#333'"
        />
      </view>
      
      <!-- 音频波形 -->
      <view class="voice-wave" :class="{ 'active': isPlaying }">
        <view 
          v-for="i in waveCount" 
          :key="i"
          class="wave-bar"
          :style="{ 
            height: isPlaying ? getRandomHeight() : '20%',
            animationDelay: `${i * 0.1}s`
          }"
        />
      </view>
      
      <!-- 时长显示 -->
      <text class="voice-duration">{{ formattedDuration }}</text>
    </view>
    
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
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { mediaUtils } from '@/utils/media'

const props = defineProps({
  message: {
    type: Object,
    required: true
  },
  isSelf: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['statusChange'])

const store = useStore()
const isPlaying = ref(false)
const waveCount = ref(12) // 波形条数量

// 计算属性
const formattedDuration = computed(() => {
  const duration = props.message.duration || 0
  if (duration < 60) {
    return `${duration}''`
  } else {
    const minutes = Math.floor(duration / 60)
    const seconds = duration % 60
    return `${minutes}'${seconds.toString().padStart(2, '0')}"`
  }
})

// 监听全局播放状态
watch(
  () => store.state.media.currentMessageId,
  (newMessageId) => {
    if (newMessageId !== props.message.id) {
      isPlaying.value = false
    }
  }
)

// 播放/暂停
const togglePlay = async () => {
  try {
    if (isPlaying.value) {
      // 停止播放
      await mediaUtils.player.stop()
      isPlaying.value = false
      store.commit('media/setCurrentMessageId', null)
    } else {
      // 开始播放
      isPlaying.value = true
      store.commit('media/setCurrentMessageId', props.message.id)
      
      // 解析音频路径
      let audioPath = props.message.content
      if (props.message.type === 'voice' && typeof props.message.content === 'object') {
        audioPath = props.message.content.url || props.message.content.tempFilePath
      }
      
      await mediaUtils.player.play(audioPath, props.message.id)
      
      // 播放结束后重置状态
      setTimeout(() => {
        if (isPlaying.value) {
          isPlaying.value = false
          store.commit('media/setCurrentMessageId', null)
        }
      }, props.message.duration * 1000)
    }
  } catch (error) {
    console.error('播放语音失败:', error)
    isPlaying.value = false
    store.commit('media/setCurrentMessageId', null)
    
    uni.showToast({
      title: '播放失败',
      icon: 'error'
    })
  }
}

// 获取随机高度用于动画
const getRandomHeight = () => {
  const heights = ['20%', '40%', '60%', '80%', '100%', '80%', '60%', '40%']
  return heights[Math.floor(Math.random() * heights.length)]
}

// 清理资源
onUnmounted(() => {
  if (isPlaying.value) {
    mediaUtils.player.stop()
  }
})
</script>

<style lang="scss" scoped>
.voice-message-container {
  display: flex;
  align-items: center;
  gap: 12rpx;
  max-width: 400rpx;
  position: relative;
  
  &.self {
    flex-direction: row-reverse;
    
    .voice-bubble {
      background: linear-gradient(135deg, #95ec69 0%, #5bcb3d 100%);
      color: #fff;
      border-radius: 20rpx 20rpx 4rpx 20rpx;
      
      &::before {
        content: '';
        position: absolute;
        right: -10rpx;
        top: 50%;
        transform: translateY(-50%);
        border: 10rpx solid transparent;
        border-left-color: #5bcb3d;
      }
    }
  }
  
  &.other {
    .voice-bubble {
      background: #fff;
      color: #333;
      border-radius: 20rpx 20rpx 20rpx 4rpx;
      box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
      
      &::before {
        content: '';
        position: absolute;
        left: -10rpx;
        top: 50%;
        transform: translateY(-50%);
        border: 10rpx solid transparent;
        border-right-color: #fff;
      }
    }
  }
}

.voice-bubble {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 24rpx;
  position: relative;
  min-width: 200rpx;
  transition: all 0.3s ease;
  
  &:active {
    transform: scale(0.95);
    opacity: 0.8;
  }
}

.play-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.voice-wave {
  display: flex;
  align-items: center;
  gap: 3rpx;
  flex: 1;
  height: 40rpx;
  
  .wave-bar {
    width: 4rpx;
    background: currentColor;
    border-radius: 2rpx;
    opacity: 0.3;
    transition: all 0.3s ease;
  }
  
  &.active .wave-bar {
    opacity: 1;
    animation: wave 1s ease-in-out infinite alternate;
  }
}

.voice-duration {
  font-size: 24rpx;
  color: inherit;
  opacity: 0.8;
  flex-shrink: 0;
  min-width: 60rpx;
  text-align: right;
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

// 播放状态特殊样式
.voice-message-container.playing {
  .voice-bubble {
    background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
    color: #fff;
  }
  
  .play-icon {
    background: rgba(255, 255, 255, 0.2);
    animation: pulse 1s ease-in-out infinite;
  }
}

@keyframes pulse {
  0%, 100% { 
    transform: scale(1); 
    opacity: 1; 
  }
  50% { 
    transform: scale(1.1); 
    opacity: 0.8; 
  }
}

// 长按效果
.voice-message-container {
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.1);
    border-radius: inherit;
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  
  &:active::after {
    opacity: 1;
  }
}
</style>