// utils/debounce.js
export function debounce(func, wait, immediate) {
    let timeout
    
    return function executedFunction(...args) {
      const context = this
      
      const later = () => {
        timeout = null
        if (!immediate) func.apply(context, args)
      }
      
      const callNow = immediate && !timeout
      
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
      
      if (callNow) func.apply(context, args)
    }
  }
  
  export function throttle(func, limit) {
    let inThrottle
    
    return function(...args) {
      const context = this
      
      if (!inThrottle) {
        func.apply(context, args)
        inThrottle = true
        setTimeout(() => inThrottle = false, limit)
      }
    }
  }
  
  // 使用示例
  import { debounce, throttle } from './utils/debounce'
  
  // 在输入框中防抖
  const handleInput = debounce((value) => {
    searchMessages(value)
  }, 300)
  
  // 在滚动事件中节流
  const handleScroll = throttle(() => {
    updateReadStatus()
  }, 1000)