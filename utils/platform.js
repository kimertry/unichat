// utils/platform.js - 平台兼容性检测
export const Platform = {
  // 检测当前平台
  get platform() {
    // #ifdef H5
    return 'h5'
    // #endif
    
    // #ifdef MP-WEIXIN
    return 'mp-weixin'
    // #endif
    
    // #ifdef MP-ALIPAY
    return 'mp-alipay'
    // #endif
    
    // #ifdef MP-BAIDU
    return 'mp-baidu'
    // #endif
    
    // #ifdef MP-TOUTIAO
    return 'mp-toutiao'
    // #endif
    
    // #ifdef MP-QQ
    return 'mp-qq'
    // #endif
    
    // #ifdef APP-PLUS
    return 'app-plus'
    // #endif
    
    // #ifdef QUICKAPP
    return 'quickapp'
    // #endif
    
    return 'unknown'
  },
  
  // 是否为小程序环境
  get isMP() {
    return this.platform.includes('mp-')
  },
  
  // 是否为 H5 环境
  get isH5() {
    return this.platform === 'h5'
  },
  
  // 是否为 App 环境
  get isApp() {
    return this.platform === 'app-plus'
  },
  
  // 是否支持 DOM API
  get hasDOM() {
    return this.isH5 || this.isApp
  },
  
  // 是否支持 ResizeObserver
  get hasResizeObserver() {
    return typeof ResizeObserver !== 'undefined' && this.hasDOM
  },
  
  // 是否支持 IntersectionObserver
  get hasIntersectionObserver() {
    return typeof IntersectionObserver !== 'undefined' && this.hasDOM
  },
  
  // 是否支持 requestAnimationFrame
  get hasRAF() {
    return typeof requestAnimationFrame !== 'undefined'
  },
  
  // 安全获取元素
  getElement(selector, context = document) {
    if (!this.hasDOM) return null
    try {
      return context.querySelector(selector)
    } catch (e) {
      console.warn('获取元素失败:', selector, e)
      return null
    }
  },
  
  // 安全获取元素列表
  getElements(selector, context = document) {
    if (!this.hasDOM) return []
    try {
      return Array.from(context.querySelectorAll(selector))
    } catch (e) {
      console.warn('获取元素列表失败:', selector, e)
      return []
    }
  },
  
  // 安全添加事件监听
  addEventListener(element, event, handler, options = {}) {
    if (!element) return false
    
    try {
      if (element.addEventListener) {
        element.addEventListener(event, handler, options)
        return true
      } else if (element.on) {
        // 小程序环境
        element.on(event, handler)
        return true
      } else if (element[`on${event.charAt(0).toUpperCase() + event.slice(1)}`] !== undefined) {
        // 某些小程序的 onXxx 写法
        element[`on${event.charAt(0).toUpperCase() + event.slice(1)}`] = handler
        return true
      }
    } catch (e) {
      console.warn('添加事件监听失败:', event, e)
    }
    
    return false
  },
  
  // 安全移除事件监听
  removeEventListener(element, event, handler) {
    if (!element) return false
    
    try {
      if (element.removeEventListener) {
        element.removeEventListener(event, handler)
        return true
      } else if (element.off) {
        // 小程序环境
        element.off(event, handler)
        return true
      } else if (element[`on${event.charAt(0).toUpperCase() + event.slice(1)}`] !== undefined) {
        // 某些小程序的 onXxx 写法
        element[`on${event.charAt(0).toUpperCase() + event.slice(1)}`] = null
        return true
      }
    } catch (e) {
      console.warn('移除事件监听失败:', event, e)
    }
    
    return false
  },
  
  // 获取元素尺寸
  getElementSize(element) {
    if (!element) return { width: 0, height: 0 }
    
    try {
      if (element.getBoundingClientRect) {
        const rect = element.getBoundingClientRect()
        return {
          width: rect.width || 0,
          height: rect.height || 0
        }
      } else if (element.width !== undefined && element.height !== undefined) {
        return {
          width: element.width,
          height: element.height
        }
      }
    } catch (e) {
      console.warn('获取元素尺寸失败:', e)
    }
    
    return { width: 0, height: 0 }
  },
  
  // 获取滚动位置
  getScrollPosition(element) {
    if (!element) return { top: 0, left: 0 }
    
    try {
      if (element.scrollTop !== undefined && element.scrollLeft !== undefined) {
        return {
          top: element.scrollTop || 0,
          left: element.scrollLeft || 0
        }
      } else if (element.detail) {
        // 小程序 scroll-view
        return {
          top: element.detail.scrollTop || 0,
          left: element.detail.scrollLeft || 0
        }
      }
    } catch (e) {
      console.warn('获取滚动位置失败:', e)
    }
    
    return { top: 0, left: 0 }
  },
  
  // 设置滚动位置
  setScrollPosition(element, top, left = 0, animated = false) {
    if (!element) return false
    
    try {
      if (element.scrollTop !== undefined && element.scrollLeft !== undefined) {
        // DOM 元素
        element.scrollTop = top
        element.scrollLeft = left
        return true
      } else if (element.scrollTo) {
        // uni-app scroll-view
        element.scrollTo({
          top,
          left,
          animated
        })
        return true
      }
    } catch (e) {
      console.warn('设置滚动位置失败:', e)
    }
    
    return false
  },
  
  // 动画兼容性处理
  requestAnimationFrame(callback) {
    if (this.hasRAF) {
      return requestAnimationFrame(callback)
    } else {
      return setTimeout(callback, 16)
    }
  },
  
  cancelAnimationFrame(id) {
    if (this.hasRAF && cancelAnimationFrame) {
      cancelAnimationFrame(id)
    } else {
      clearTimeout(id)
    }
  }
}

// 创建平台检测实例
export const platform = Platform

// 导出便捷方法
export const isMP = Platform.isMP
export const isH5 = Platform.isH5
export const isApp = Platform.isApp
export const hasDOM = Platform.hasDOM

export default Platform