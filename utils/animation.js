// utils/animation.js - 优化版本
import { platform } from './platform'

// 预设动画配置
const ANIMATION_PRESETS = {
  ease: 'ease',
  easeIn: 'ease-in',
  easeOut: 'ease-out',
  easeInOut: 'ease-in-out',
  linear: 'linear',
  cubicBezier: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  elastic: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)'
}

// 页面转场动画
export const pageTransitions = {
  // 页面入场动画
  enterAnimation(type = 'slide-in-right', options = {}) {
    const types = {
      'slide-in-right': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.easeInOut,
        transform: 'translateX(100%)'
      },
      'slide-in-left': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.easeInOut,
        transform: 'translateX(-100%)'
      },
      'slide-in-bottom': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.easeInOut,
        transform: 'translateY(100%)'
      },
      'slide-in-top': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.easeInOut,
        transform: 'translateY(-100%)'
      },
      'fade-in': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.easeInOut,
        opacity: 0
      },
      'scale-in': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.cubicBezier,
        opacity: 0,
        transform: 'scale(0.9)'
      },
      'bounce-in': {
        duration: 500,
        timingFunction: ANIMATION_PRESETS.bounce,
        opacity: 0,
        transform: 'scale(0.3)'
      },
      'flip-in': {
        duration: 400,
        timingFunction: ANIMATION_PRESETS.easeInOut,
        opacity: 0,
        transform: 'rotateY(90deg)'
      }
    }
    
    const config = { ...types[type], ...options }
    return uni.createAnimation(config)
  },
  
  // 页面出场动画
  leaveAnimation(type = 'slide-out-left', options = {}) {
    const types = {
      'slide-out-left': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.easeInOut,
        transform: 'translateX(-100%)'
      },
      'slide-out-right': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.easeInOut,
        transform: 'translateX(100%)'
      },
      'slide-out-bottom': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.easeInOut,
        transform: 'translateY(100%)'
      },
      'slide-out-top': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.easeInOut,
        transform: 'translateY(-100%)'
      },
      'fade-out': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.easeInOut,
        opacity: 0
      },
      'scale-out': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.cubicBezier,
        opacity: 0,
        transform: 'scale(1.1)'
      },
      'bounce-out': {
        duration: 500,
        timingFunction: ANIMATION_PRESETS.bounce,
        opacity: 0,
        transform: 'scale(1.3)'
      },
      'flip-out': {
        duration: 400,
        timingFunction: ANIMATION_PRESETS.easeInOut,
        opacity: 0,
        transform: 'rotateY(-90deg)'
      }
    }
    
    const config = { ...types[type], ...options }
    return uni.createAnimation(config)
  },
  
  // 自定义导航栏返回动画
  customBackAnimation(options = {}) {
    const animation = uni.createAnimation({
      duration: options.duration || 200,
      timingFunction: options.timingFunction || ANIMATION_PRESETS.ease,
      ...options
    })
    
    return animation.opacity(0).scale(0.8).step().export()
  }
}

// UI元素动画
export const elementAnimations = {
  // 按钮点击动画
  buttonClick(scale = 0.95, duration = 150) {
    return new Promise(resolve => {
      const animation = uni.createAnimation({
        duration,
        timingFunction: ANIMATION_PRESETS.easeInOut
      })
      
      animation.scale(scale).step()
      animation.scale(1).step()
      
      setTimeout(resolve, duration * 2)
      return animation.export()
    })
  },
  
  // 卡片悬浮效果
  cardHover(lift = 10, duration = 200) {
    const animation = uni.createAnimation({
      duration,
      timingFunction: ANIMATION_PRESETS.easeInOut
    })
    
    return animation.translateY(-lift).shadow(10, 10, 20, 'rgba(0,0,0,0.1)').step().export()
  },
  
  // 消息气泡动画
  messageBubble(type = 'slide-up') {
    const animations = {
      'slide-up': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.cubicBezier,
        opacity: 0,
        transform: 'translateY(20px)'
      },
      'slide-down': {
        duration: 300,
        timingFunction: ANIMATION_PRESETS.cubicBezier,
        opacity: 0,
        transform: 'translateY(-20px)'
      },
      'pop-in': {
        duration: 400,
        timingFunction: ANIMATION_PRESETS.elastic,
        opacity: 0,
        transform: 'scale(0)'
      }
    }
    
    const config = animations[type]
    const animation = uni.createAnimation(config)
    
    animation.opacity(1).translateY(0).scale(1).step()
    return animation.export()
  },
  
  // 徽章脉冲动画
  badgePulse(duration = 1000) {
    return new Promise(resolve => {
      const animation = uni.createAnimation({
        duration: duration / 2,
        timingFunction: ANIMATION_PRESETS.easeInOut
      })
      
      // 放大
      animation.scale(1.2).step()
      
      // 恢复
      animation.scale(1).step()
      
      setTimeout(resolve, duration)
      return animation.export()
    })
  },
  
  // 加载旋转动画
  loadingRotate(duration = 1000) {
    const animation = uni.createAnimation({
      duration,
      timingFunction: ANIMATION_PRESETS.linear
    })
    
    return animation.rotate(360).step().export()
  },
  
  // 淡入淡出
  fadeIn(duration = 300) {
    const animation = uni.createAnimation({
      duration,
      timingFunction: ANIMATION_PRESETS.easeInOut
    })
    
    return animation.opacity(1).step().export()
  },
  
  fadeOut(duration = 300) {
    const animation = uni.createAnimation({
      duration,
      timingFunction: ANIMATION_PRESETS.easeInOut
    })
    
    return animation.opacity(0).step().export()
  }
}

// 复合动画管理器
export class AnimationManager {
  constructor() {
    this.animations = new Map()
    this.queue = []
    this.isRunning = false
  }
  
  // 创建动画实例
  create(id, config) {
    const animation = uni.createAnimation(config)
    this.animations.set(id, animation)
    return animation
  }
  
  // 批量执行动画
  async executeBatch(animationConfigs) {
    const promises = animationConfigs.map(config => {
      return new Promise(resolve => {
        const animation = this.create(config.id, config.config)
        animation.step()
        setTimeout(resolve, config.config.duration || 300)
      })
    })
    
    await Promise.all(promises)
  }
  
  // 顺序执行动画
  async executeSequence(animationConfigs) {
    for (const config of animationConfigs) {
      await new Promise(resolve => {
        const animation = this.create(config.id, config.config)
        animation.step()
        setTimeout(resolve, config.config.duration || 300)
      })
    }
  }
  
  // 延迟动画
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
  
  // 清除动画
  clear(id) {
    this.animations.delete(id)
  }
  
  // 清除所有动画
  clearAll() {
    this.animations.clear()
    this.queue = []
    this.isRunning = false
  }
}

// 性能优化的动画工具
export const performanceAnimations = {
  // 使用 requestAnimationFrame 优化动画
  rafAnimate(element, keyframes, duration = 300) {
    return new Promise(resolve => {
      const startTime = Date.now()
      
      const animate = () => {
        const elapsed = Date.now() - startTime
        const progress = Math.min(elapsed / duration, 1)
        
        // 计算当前帧的值
        const currentFrame = keyframes.map(keyframe => {
          return {
            ...keyframe,
            value: this.interpolate(keyframe.from, keyframe.to, progress)
          }
        })
        
        // 应用到元素 - 兼容不同环境
        if (element && element.style) {
          currentFrame.forEach(frame => {
            element.style[frame.property] = frame.value
          })
        }
        
        if (progress < 1) {
          // 兼容不同环境
          if (typeof requestAnimationFrame !== 'undefined') {
            requestAnimationFrame(animate)
          } else {
            setTimeout(animate, 16)
          }
        } else {
          resolve()
        }
      }
      
      // 使用平台检测的动画帧
      platform.requestAnimationFrame(animate)
    })
  },
  
  // 线性插值
  interpolate(from, to, progress) {
    if (typeof from === 'number') {
      return from + (to - from) * progress
    }
    return to
  },
  
  // 防抖动画
  debounceAnimation(func, delay = 16) {
    let timeoutId
    return function(...args) {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => func.apply(this, args), delay)
    }
  }
}

// 创建全局动画管理器实例
export const globalAnimationManager = new AnimationManager()

// 导出常用动画函数
export const createAnimation = uni.createAnimation.bind(uni)

export default {
  pageTransitions,
  elementAnimations,
  AnimationManager,
  performanceAnimations,
  globalAnimationManager,
  createAnimation,
  ANIMATION_PRESETS
}