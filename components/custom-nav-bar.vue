<template>
  <view 
    class="custom-nav-bar"
    :style="{ 
      paddingTop: statusBarHeight + 'px',
      background: backgroundColor,
      color: textColor 
    }"
  >
    <view class="nav-content">
      <!-- 返回按钮 -->
      <view 
        v-if="showBack" 
        class="nav-back"
        @tap="handleBack"
        :class="{ 'back-animation': backAnimation }"
      >
        <uni-icons 
          type="left" 
          :size="iconSize" 
          :color="textColor"
        />
      </view>
      
      <!-- 标题 -->
      <view class="nav-title">
        <text 
          class="title-text"
          :style="{ 
            fontSize: titleSize + 'rpx',
            color: textColor,
            fontWeight: titleFontWeight 
          }"
        >
          {{ title }}
        </text>
      </view>
      
      <!-- 右侧插槽 -->
      <view v-if="$slots.right" class="nav-right">
        <slot name="right"></slot>
      </view>
      
      <!-- 占位 -->
      <view v-else class="nav-placeholder"></view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  showBack: {
    type: Boolean,
    default: false
  },
  backAnimation: {
    type: Boolean,
    default: false
  },
  backgroundColor: {
    type: String,
    default: 'transparent'
  },
  textColor: {
    type: String,
    default: '#333'
  },
  titleSize: {
    type: Number,
    default: 36
  },
  titleFontWeight: {
    type: String,
    default: '500'
  },
  iconSize: {
    type: Number,
    default: 24
  },
  fixed: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['back'])

const statusBarHeight = ref(44)
const navBarHeight = ref(88)

onMounted(() => {
  // 获取系统信息
  const systemInfo = uni.getSystemInfoSync()
  statusBarHeight.value = systemInfo.statusBarHeight || 44
  
  // 计算导航栏高度
  const menuButtonInfo = uni.getMenuButtonBoundingClientRect?.()
  if (menuButtonInfo) {
    navBarHeight.value = menuButtonInfo.height + (menuButtonInfo.top - statusBarHeight.value) * 2
  }
})

const handleBack = () => {
  if (props.backAnimation) {
    // 添加返回动画
    uni.navigateBack({
      animationType: 'slide-out-right',
      animationDuration: 300
    })
  } else {
    uni.navigateBack()
  }
  
  emit('back')
}

// 暴露给父组件的方法
defineExpose({
  handleBack
})
</script>

<style lang="scss" scoped>
.custom-nav-bar {
  position: relative;
  z-index: 999;
  width: 100%;
  
  &.fixed {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
  }
}

.nav-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 32rpx;
  position: relative;
}

.nav-back {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  transition: all 0.3s ease;
  position: relative;
  z-index: 1;
  
  &:active {
    background: rgba(0, 0, 0, 0.1);
    transform: scale(0.95);
  }
  
  &.back-animation {
    animation: backSlideIn 0.3s ease;
  }
}

.nav-title {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  max-width: 400rpx;
  text-align: center;
  
  .title-text {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    line-height: 1.4;
  }
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 24rpx;
  position: relative;
  z-index: 1;
  
  :deep(.uni-icons) {
    transition: all 0.3s ease;
    
    &:active {
      transform: scale(0.9);
      opacity: 0.7;
    }
  }
}

.nav-placeholder {
  width: 60rpx;
  height: 60rpx;
}

// 背景效果
.custom-nav-bar {
  &.has-background {
    backdrop-filter: blur(10rpx);
    -webkit-backdrop-filter: blur(10rpx);
    
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(255, 255, 255, 0.9);
      z-index: -1;
    }
  }
  
  &.transparent {
    background: transparent;
  }
  
  &.gradient {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.8) 100%);
    backdrop-filter: blur(10rpx);
    -webkit-backdrop-filter: blur(10rpx);
  }
}

// 动画效果
@keyframes backSlideIn {
  from {
    opacity: 0;
    transform: translateX(-20rpx);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes titleFadeIn {
  from {
    opacity: 0;
    transform: translate(-50%, -40%);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%);
  }
}

.nav-title {
  .title-text {
    animation: titleFadeIn 0.3s ease;
  }
}

// 深色模式适配
@media (prefers-color-scheme: dark) {
  .custom-nav-bar {
    &.has-background::before {
      background: rgba(0, 0, 0, 0.8);
    }
    
    &.gradient {
      background: linear-gradient(180deg, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.6) 100%);
    }
  }
  
  .nav-back:active {
    background: rgba(255, 255, 255, 0.1);
  }
}

// 响应式适配
@media screen and (max-width: 375px) {
  .nav-content {
    padding: 0 24rpx;
  }
  
  .nav-title {
    max-width: 300rpx;
  }
}

// 安全区域适配
.custom-nav-bar {
  padding-top: constant(safe-area-inset-top);
  padding-top: env(safe-area-inset-top);
}
</style>