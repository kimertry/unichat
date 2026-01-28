// utils/messageAnimation.js
export class MessageAnimation {
    constructor() {
      this.animations = new Map()
    }
    
    // 发送消息动画
    async sendMessageAnimation(message, fromRect, toRect) {
      return new Promise((resolve) => {
        const animation = uni.createAnimation({
          duration: 500,
          timingFunction: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        })
        
        // 第一阶段：从输入框弹出
        animation
          .translate(fromRect.x, fromRect.y)
          .scale(0.5)
          .opacity(0.8)
          .step()
          
        // 第二阶段：飞向目标位置
        animation
          .translate(toRect.x, toRect.y - 50)
          .scale(1)
          .opacity(1)
          .step({ duration: 300 })
          
        // 第三阶段：到达目标位置并消失
        animation
          .translate(toRect.x, toRect.y)
          .scale(1.1)
          .opacity(0)
          .step({ duration: 200 })
          
        this.animations.set(message.id, animation.export())
        
        setTimeout(() => {
          this.animations.delete(message.id)
          resolve()
        }, 500)
      })
    }
    
    // 消息进入动画
    messageEnterAnimation(message, index) {
      const animation = uni.createAnimation({
        duration: 400,
        timingFunction: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        delay: index * 50
      })
      
      animation
        .translateY(20)
        .opacity(0)
        .step()
        .translateY(0)
        .opacity(1)
        .step()
        
      return animation.export()
    }
    
    // 消息状态更新动画
    statusUpdateAnimation() {
      const animation = uni.createAnimation({
        duration: 300,
        timingFunction: 'ease'
      })
      
      animation
        .scale(1.2)
        .step()
        .scale(1)
        .step()
        
      return animation.export()
    }
  }