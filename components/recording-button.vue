<template>
  <view 
    class="recording-button"
    :class="{ 
      'recording': isRecording,
      'has-voice': hasVoice,
      'disabled': disabled
    }"
    @touchstart="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchCancel"
    @tap="onTap"
  >
    <!-- 按钮图标 -->
    <view class="button-content">
      <uni-icons 
        :type="buttonIcon" 
        :size="iconSize" 
        :color="buttonColor"
      />
      <text v-if="showText" class="button-text">{{ buttonText }}</text>
    </view>
    
    <!-- 录音时的动画效果 -->
    <view v-if="isRecording" class="recording-indicator">
      <view class="recording-waves">
        <view 
          v-for="i in 3" 
          :key="i"
          class="wave"
          :style="{ animationDelay: `${i * 0.15}s` }"
        />
      </view>
      <text class="recording-time">{{ formattedTime }}</text>
    </view>
    
    <!-- 取消录音提示 -->
    <view v-if="showCancelHint" class="cancel-hint">
      <view class="cancel-arrow" />
      <text>松开手指，取消发送</text>
    </view>
    
    <!-- 录音时长限制提示 -->
    <view v-if="showTimeLimit" class="time-limit-hint">
      <text>最长录音60秒</text>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { mediaUtils } from '@/utils/media'

const props = defineProps({
  // 按钮类型：voice, button
  type: {
    type: String,
    default: 'voice'
  },
  // 是否禁用
  disabled: {
    type: Boolean,
    default: false
  },
  // 是否显示文字
  showText: {
    type: Boolean,
    default: false
  },
  // 图标大小
  iconSize: {
    type: Number,
    default: 28
  },
  // 最大录音时长（秒）
  maxDuration: {
    type: Number,
    default: 60
  }
})

const emit = defineEmits(['start', 'stop', 'cancel', 'complete', 'error'])

const store = useStore()

// 状态
const isRecording = ref(false)
const recordingStartTime = ref(0)
const recordingTimer = ref(null)
const recordingTime = ref(0)
const startY = ref(0)
const showCancelHint = ref(false)
const showTimeLimit = ref(false)

// 计算属性
const hasVoice = computed(() => store.getters['media/hasRecording'])
const buttonIcon = computed(() => {
  if (isRecording.value) return 'sound-filled'
  if (props.type === 'voice') return 'mic'
  return 'plus'
})

const buttonColor = computed(() => {
  if (isRecording.value) return '#ff4757'
  if (props.disabled) return '#ccc'
  return '#666'
})

const buttonText = computed(() => {
  if (isRecording.value) return '正在录音'
  if (props.type === 'voice') return '按住说话'
  return '点击开始'
})

const formattedTime = computed(() => {
  const seconds = recordingTime.value
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
})

// 监听录音状态变化
watch(
  () => store.getters['media/isRecording'],
  (isRecording) => {
    if (!isRecording && isRecording.value) {
      // 外部停止了录音
      stopRecording(false)
    }
  }
)

// 触摸开始
const onTouchStart = (e) => {
  if (props.disabled || props.type !== 'voice') return
  
  startY.value = e.touches[0].clientY
  startRecording()
}

// 触摸移动
const onTouchMove = (e) => {
  if (!isRecording.value) return
  
  const currentY = e.touches[0].clientY
  const distance = Math.abs(currentY - startY.value)
  
  // 向上滑动超过100px时显示取消提示
  if (distance > 100) {
    showCancelHint.value = true
  } else {
    showCancelHint.value = false
  }
}

// 触摸结束
const onTouchEnd = () => {
  if (!isRecording.value) return
  
  if (showCancelHint.value) {
    // 取消录音
    cancelRecording()
  } else {
    // 完成录音
    stopRecording(true)
  }
}

// 触摸取消
const onTouchCancel = () => {
  if (isRecording.value) {
    cancelRecording()
  }
}

// 点击事件（用于按钮模式）
const onTap = () => {
  if (props.disabled) return
  
  if (props.type === 'button') {
    if (hasVoice.value) {
      // 发送语音
      completeRecording()
    } else {
      // 开始录音
      startRecording()
    }
  }
}

// 开始录音
const startRecording = async () => {
  try {
    emit('start')
    
    await store.dispatch('media/startRecording')
    
    isRecording.value = true
    recordingStartTime.value = Date.now()
    recordingTime.value = 0
    
    // 开始计时
    recordingTimer.value = setInterval(() => {
      recordingTime.value = Math.floor((Date.now() - recordingStartTime.value) / 1000)
      
      // 检查最大时长
      if (recordingTime.value >= props.maxDuration) {
        showTimeLimit.value = true
        setTimeout(() => {
          stopRecording(true)
        }, 1000)
      }
    }, 100)
    
  } catch (error) {
    console.error('开始录音失败:', error)
    emit('error', error)
    
    uni.showToast({
      title: '录音失败',
      icon: 'error'
    })
  }
}

// 停止录音
const stopRecording = async (complete = true) => {
  try {
    if (recordingTimer.value) {
      clearInterval(recordingTimer.value)
      recordingTimer.value = null
    }
    
    await store.dispatch('media/stopRecording')
    
    isRecording.value = false
    showCancelHint.value = false
    showTimeLimit.value = false
    
    if (complete && recordingTime.value >= 1) { // 至少1秒才算有效录音
      emit('complete', {
        duration: recordingTime.value,
        path: store.state.media.currentRecordingPath
      })
    } else {
      // 录音时长太短，取消
      cancelRecording()
    }
    
  } catch (error) {
    console.error('停止录音失败:', error)
    emit('error', error)
  }
}

// 取消录音
const cancelRecording = () => {
  if (recordingTimer.value) {
    clearInterval(recordingTimer.value)
    recordingTimer.value = null
  }
  
  store.dispatch('media/cancelRecording')
  
  isRecording.value = false
  showCancelHint.value = false
  showTimeLimit.value = false
  recordingTime.value = 0
  
  emit('cancel')
  
  uni.showToast({
    title: '已取消录音',
    icon: 'none',
    duration: 1500
  })
}

// 完成录音发送
const completeRecording = () => {
  emit('complete', {
    duration: store.state.media.recordingDuration,
    path: store.state.media.currentRecordingPath
  })
  
  store.dispatch('media/clearRecording')
}

// 清理定时器
onUnmounted(() => {
  if (recordingTimer.value) {
    clearInterval(recordingTimer.value)
  }
})
</script>

<style lang="scss" scoped>
.recording-button {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: #f5f5f5;
  transition: all 0.3s ease;
  overflow: visible;
  
  &.recording {
    background: #ff4757;
    transform: scale(1.1);
    box-shadow: 0 8rpx 24rpx rgba(255, 71, 87, 0.3);
  }
  
  &.has-voice {
    background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
    color: #fff;
  }
  
  &.disabled {
    opacity: 0.5;
    pointer-events: none;
  }
  
  &:active {
    transform: scale(0.95);
  }
}

.button-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
  
  .button-text {
    font-size: 20rpx;
    color: inherit;
  }
}

.recording-indicator {
  position: absolute;
  top: -120rpx;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  z-index: 1000;
  
  .recording-waves {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8rpx;
    width: 120rpx;
    height: 80rpx;
    background: rgba(0, 0, 0, 0.8);
    border-radius: 16rpx;
    
    .wave {
      width: 8rpx;
      background: #fff;
      border-radius: 4rpx;
      animation: recordingWave 1s ease-in-out infinite alternate;
    }
    
    .wave:nth-child(1) {
      height: 30%;
    }
    
    .wave:nth-child(2) {
      height: 50%;
    }
    
    .wave:nth-child(3) {
      height: 70%;
    }
  }
  
  .recording-time {
    font-size: 28rpx;
    color: #333;
    font-weight: 500;
    background: rgba(255, 255, 255, 0.95);
    padding: 8rpx 16rpx;
    border-radius: 20rpx;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  }
}

.cancel-hint {
  position: absolute;
  top: -60rpx;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  z-index: 1000;
  
  .cancel-arrow {
    width: 0;
    height: 0;
    border-left: 16rpx solid transparent;
    border-right: 16rpx solid transparent;
    border-top: 16rpx solid #ff4757;
  }
  
  text {
    background: #ff4757;
    color: #fff;
    padding: 12rpx 24rpx;
    border-radius: 24rpx;
    font-size: 24rpx;
    white-space: nowrap;
    box-shadow: 0 4rpx 12rpx rgba(255, 71, 87, 0.3);
  }
}

.time-limit-hint {
  position: absolute;
  top: -40rpx;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  
  text {
    background: rgba(0, 0, 0, 0.8);
    color: #fff;
    padding: 8rpx 16rpx;
    border-radius: 20rpx;
    font-size: 24rpx;
    white-space: nowrap;
  }
}

@keyframes recordingWave {
  from { 
    opacity: 0.3;
    transform: scaleY(0.5);
  }
  to { 
    opacity: 1;
    transform: scaleY(1);
  }
}
</style>