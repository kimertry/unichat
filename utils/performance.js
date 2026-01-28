// utils/performance.js - 性能优化工具
export const performanceUtils = {
  // 防抖函数
  debounce(func, wait, immediate = false) {
    let timeout
    return function executedFunction(...args) {
      const later = () => {
        timeout = null
        if (!immediate) func(...args)
      }
      const callNow = immediate && !timeout
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
      if (callNow) func(...args)
    }
  },
  
  // 节流函数
  throttle(func, limit) {
    let inThrottle
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args)
        inThrottle = true
        setTimeout(() => inThrottle = false, limit)
      }
    }
  },
  
  // 图片懒加载管理器
  lazyLoad: {
    observer: null,
    loadedImages: new Set(),
    
    init() {
      // #ifdef H5
      if ('IntersectionObserver' in window) {
        this.observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const img = entry.target
              const src = img.dataset.src
              if (src && !this.loadedImages.has(src)) {
                img.src = src
                this.loadedImages.add(src)
                this.observer.unobserve(img)
              }
            }
          })
        }, {
          rootMargin: '50px'
        })
      }
      // #endif
    },
    
    observe(img) {
      if (this.observer) {
        this.observer.observe(img)
      } else {
        // 降级处理
        const src = img.dataset.src
        if (src) {
          img.src = src
          this.loadedImages.add(src)
        }
      }
    },
    
    disconnect() {
      if (this.observer) {
        this.observer.disconnect()
      }
    }
  },
  
  // 内存管理
  memory: {
    // 清理缓存
    clearCache(cache, maxSize = 100) {
      if (cache.size > maxSize) {
        const keysToDelete = Array.from(cache.keys()).slice(0, cache.size - maxSize)
        keysToDelete.forEach(key => cache.delete(key))
      }
    },
    
    // 监控内存使用
    monitor() {
      // #ifdef H5
      if (performance && performance.memory) {
        return {
          used: performance.memory.usedJSHeapSize,
          total: performance.memory.totalJSHeapSize,
          limit: performance.memory.jsHeapSizeLimit,
          usage: (performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit * 100).toFixed(2)
        }
      }
      // #endif
      
      return null
    },
    
    // 垃圾回收提示
    suggestGC() {
      // #ifdef H5
      if (window.gc) {
        window.gc()
      }
      // #endif
    }
  },
  
  // 虚拟列表优化
  virtualList: {
    // 计算可见区域
    getVisibleRange(containerHeight, itemHeight, scrollTop, buffer = 5) {
      const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - buffer)
      const endIndex = Math.min(
        Math.floor((scrollTop + containerHeight) / itemHeight) + buffer,
        this.totalCount
      )
      return { startIndex, endIndex }
    },
    
    // 优化滚动性能
    optimizeScroll(callback, delay = 16) {
      let ticking = false
      return function(event) {
        if (!ticking) {
          requestAnimationFrame(() => {
            callback(event)
            ticking = false
          })
          ticking = true
        }
      }
    }
  },
  
  // 网络优化
  network: {
    // 请求缓存
    cache: new Map(),
    
    // 缓存请求
    async cachedRequest(options, cacheKey, ttl = 300000) { // 5分钟缓存
      const cached = this.cache.get(cacheKey)
      if (cached && Date.now() - cached.timestamp < ttl) {
        return cached.data
      }
      
      try {
        const response = await uni.request(options)
        this.cache.set(cacheKey, {
          data: response.data,
          timestamp: Date.now()
        })
        return response.data
      } catch (error) {
        // 如果有缓存数据，返回缓存
        if (cached) {
          return cached.data
        }
        throw error
      }
    },
    
    // 批量请求
    async batchRequests(requests, concurrency = 3) {
      const results = []
      for (let i = 0; i < requests.length; i += concurrency) {
        const batch = requests.slice(i, i + concurrency)
        const batchResults = await Promise.allSettled(
          batch.map(req => uni.request(req))
        )
        results.push(...batchResults)
      }
      return results
    }
  },
  
  // 动画优化
  animation: {
    // 优化的动画帧
    optimizedFrame(callback) {
      let lastTime = 0
      return function(timestamp) {
        if (timestamp - lastTime >= 16) { // 60fps
          callback(timestamp)
          lastTime = timestamp
        }
      }
    },
    
    // CSS动画性能优化
    optimizeCSS(element, properties) {
      // 强制使用GPU加速
      const optimizedProperties = {
        ...properties,
        transform: properties.transform || 'translateZ(0)',
        willChange: properties.willChange || 'transform'
      }
      
      Object.keys(optimizedProperties).forEach(prop => {
        element.style[prop] = optimizedProperties[prop]
      })
    }
  },
  
  // 事件优化
  events: {
    // 事件委托
    delegate(parent, selector, event, handler) {
      parent.addEventListener(event, (e) => {
        if (e.target.matches(selector)) {
          handler(e)
        }
      })
    },
    
    // 被动事件监听
    passive(element, event, handler) {
      element.addEventListener(event, handler, { passive: true })
    }
  }
}

// 性能监控
export const performanceMonitor = {
  // 标记性能时间
  marks: new Map(),
  
  // 开始计时
  start(name) {
    this.marks.set(name, Date.now())
  },
  
  // 结束计时
  end(name) {
    const startTime = this.marks.get(name)
    if (!startTime) return null
    
    const duration = Date.now() - startTime
    this.marks.delete(name)
    
    console.log(`⏱️ ${name}: ${duration}ms`)
    return duration
  },
  
  // 测量函数执行时间
  measure(name, fn) {
    this.start(name)
    const result = fn()
    this.end(name)
    return result
  },
  
  // 异步函数测量
  async measureAsync(name, fn) {
    this.start(name)
    const result = await fn()
    this.end(name)
    return result
  }
}

// 初始化性能优化
export function initPerformance() {
  // 初始化懒加载
  performanceUtils.lazyLoad.init()
  
  // 监控页面性能
  // #ifdef H5
  if ('performance' in window) {
    window.addEventListener('load', () => {
      const perfData = performance.getEntriesByType('navigation')[0]
      console.log('📊 页面加载性能:', {
        DNS: perfData.domainLookupEnd - perfData.domainLookupStart,
        TCP: perfData.connectEnd - perfData.connectStart,
        TTFB: perfData.responseStart - perfData.requestStart,
        DOM: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
        Load: perfData.loadEventEnd - perfData.loadEventStart,
        Total: perfData.loadEventEnd - perfData.navigationStart
      })
    })
  }
  // #endif
  
  // 定期清理内存
  setInterval(() => {
    performanceUtils.memory.suggestGC()
  }, 30000) // 30秒
}