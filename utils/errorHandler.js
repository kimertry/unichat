// utils/errorHandler.js - 全局错误处理和加载状态管理
import { useStore } from 'vuex'
import { computed } from 'vue'

// 错误类型枚举
export const ERROR_TYPES = {
  NETWORK: 'network',
  VALIDATION: 'validation',
  PERMISSION: 'permission',
  BUSINESS: 'business',
  SYSTEM: 'system',
  TIMEOUT: 'timeout'
}

// 错误级别枚举
export const ERROR_LEVELS = {
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  CRITICAL: 'critical'
}

// 全局错误处理器
export class GlobalErrorHandler {
  constructor() {
    this.errorQueue = []
    this.maxQueueSize = 100
    this.retryConfig = {
      maxRetries: 3,
      retryDelay: 1000,
      backoffFactor: 2
    }
    this.errorHandlers = new Map()
    this.setupGlobalHandlers()
  }
  
  // 设置全局错误监听
  setupGlobalHandlers() {
    // 监听未捕获的Promise错误
    try {
      if (typeof window !== 'undefined' && window.addEventListener) {
        window.addEventListener('unhandledrejection', this.handleUnhandledRejection.bind(this))
        window.addEventListener('error', this.handleGlobalError.bind(this))
      }
    } catch (e) {
      console.warn('全局错误监听设置失败:', e)
    }
    
    // uni-app 特定错误监听
    try {
      if (uni && uni.onNetworkStatusChange) {
        uni.onNetworkStatusChange(this.handleNetworkChange.bind(this))
      }
    } catch (e) {
      console.warn('网络状态监听设置失败:', e)
    }
  }
  
  // 处理Promise未捕获错误
  handleUnhandledRejection(event) {
    const error = {
      type: ERROR_TYPES.SYSTEM,
      level: ERROR_LEVELS.ERROR,
      message: '未捕获的Promise错误',
      details: event.reason,
      timestamp: Date.now(),
      stack: event.reason?.stack
    }
    
    this.logError(error)
    this.handleError(error)
  }
  
  // 处理全局错误
  handleGlobalError(event) {
    const error = {
      type: ERROR_TYPES.SYSTEM,
      level: ERROR_LEVELS.ERROR,
      message: event.message || '全局错误',
      details: event.error,
      timestamp: Date.now(),
      stack: event.error?.stack
    }
    
    this.logError(error)
    this.handleError(error)
  }
  
  // 处理网络状态变化
  handleNetworkChange(status) {
    if (!status.isConnected) {
      const error = {
        type: ERROR_TYPES.NETWORK,
        level: ERROR_LEVELS.WARNING,
        message: '网络连接已断开',
        timestamp: Date.now()
      }
      
      this.handleError(error)
    }
  }
  
  // 记录错误
  logError(error) {
    // 添加到队列
    this.errorQueue.push(error)
    
    // 限制队列大小
    if (this.errorQueue.length > this.maxQueueSize) {
      this.errorQueue.shift()
    }
    
    // 控制台输出
    console.error(`[GlobalErrorHandler] ${error.type}: ${error.message}`, error.details)
    
    // 上报到服务器（生产环境）
    if (process.env.NODE_ENV === 'production') {
      this.reportToServer(error)
    }
  }
  
  // 处理错误
  handleError(error) {
    // 调用注册的错误处理器
    const handler = this.errorHandlers.get(error.type)
    if (handler) {
      handler(error)
    }
    
    // 显示用户友好的错误信息
    this.showUserError(error)
  }
  
  // 显示用户错误信息
  showUserError(error) {
    const messages = {
      [ERROR_TYPES.NETWORK]: '网络连接异常，请检查网络设置',
      [ERROR_TYPES.VALIDATION]: '输入信息有误，请检查后重试',
      [ERROR_TYPES.PERMISSION]: '权限不足，请检查应用权限设置',
      [ERROR_TYPES.BUSINESS]: error.message || '操作失败，请稍后重试',
      [ERROR_TYPES.SYSTEM]: '系统异常，请重启应用后重试',
      [ERROR_TYPES.TIMEOUT]: '请求超时，请检查网络连接'
    }
    
    const message = messages[error.type] || '未知错误，请联系客服'
    
    // 根据错误级别选择显示方式
    switch (error.level) {
      case ERROR_LEVELS.INFO:
        uni.showToast({ title: message, icon: 'none', duration: 2000 })
        break
      case ERROR_LEVELS.WARNING:
        uni.showToast({ title: message, icon: 'none', duration: 3000 })
        break
      case ERROR_LEVELS.ERROR:
        uni.showModal({
          title: '错误提示',
          content: message,
          showCancel: false,
          confirmText: '确定'
        })
        break
      case ERROR_LEVELS.CRITICAL:
        uni.showModal({
          title: '严重错误',
          content: message + '\\n\\n建议重启应用',
          showCancel: false,
          confirmText: '立即重启',
          success: () => {
            // 重启应用
            plus && plus.runtime.restart()
          }
        })
        break
    }
  }
  
  // 注册错误处理器
  registerErrorHandler(type, handler) {
    this.errorHandlers.set(type, handler)
  }
  
  // 移除错误处理器
  removeErrorHandler(type) {
    this.errorHandlers.delete(type)
  }
  
  // 上报错误到服务器
  async reportToServer(error) {
    try {
      await uni.request({
        url: '/api/errors/report',
        method: 'POST',
        data: {
          error,
          userAgent: uni.getSystemInfoSync(),
          timestamp: Date.now()
        }
      })
    } catch (e) {
      console.error('Error reporting failed:', e)
    }
  }
  
  // 获取错误队列
  getErrorQueue() {
    return [...this.errorQueue]
  }
  
  // 清空错误队列
  clearErrorQueue() {
    this.errorQueue = []
  }
  
  // 带重试的请求
  async retryRequest(requestFn, options = {}) {
    const { maxRetries = this.retryConfig.maxRetries } = options
    let lastError
    
    for (let i = 0; i <= maxRetries; i++) {
      try {
        return await requestFn()
      } catch (error) {
        lastError = error
        
        if (i === maxRetries) {
          break
        }
        
        // 指数退避
        const delay = this.retryConfig.retryDelay * Math.pow(this.retryConfig.backoffFactor, i)
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
    
    throw lastError
  }
}

// 加载状态管理器
export class LoadingManager {
  constructor() {
    this.loadingStates = new Map()
    this.globalLoading = false
    this.loadingQueue = []
  }
  
  // 设置加载状态
  setLoading(key, loading, message = '') {
    if (loading) {
      this.loadingStates.set(key, { loading: true, message, startTime: Date.now() })
    } else {
      this.loadingStates.delete(key)
    }
    
    this.updateGlobalLoading()
  }
  
  // 获取加载状态
  getLoading(key) {
    const state = this.loadingStates.get(key)
    return state ? state.loading : false
  }
  
  // 获取加载消息
  getLoadingMessage(key) {
    const state = this.loadingStates.get(key)
    return state ? state.message : ''
  }
  
  // 更新全局加载状态
  updateGlobalLoading() {
    const wasLoading = this.globalLoading
    this.globalLoading = this.loadingStates.size > 0
    
    // 状态变化时触发事件
    if (wasLoading !== this.globalLoading) {
      this.emitLoadingChange(this.globalLoading)
    }
  }
  
  // 触发加载状态变化事件
  emitLoadingChange(loading) {
    if (loading) {
      uni.showLoading({
        title: '加载中...',
        mask: true
      })
    } else {
      uni.hideLoading()
    }
    
    // 触发自定义事件
    uni.$emit('loading-change', { loading })
  }
  
  // 显示自定义加载
  showCustomLoading(message = '加载中...') {
    uni.showLoading({
      title: message,
      mask: true
    })
  }
  
  // 隐藏加载
  hideLoading() {
    uni.hideLoading()
  }
  
  // 清空所有加载状态
  clearAll() {
    this.loadingStates.clear()
    this.globalLoading = false
    this.hideLoading()
    uni.$emit('loading-change', { loading: false })
  }
  
  // 获取所有加载状态
  getAllLoadingStates() {
    const states = {}
    this.loadingStates.forEach((value, key) => {
      states[key] = value
    })
    return states
  }
  
  // 获取加载时长
  getLoadingDuration(key) {
    const state = this.loadingStates.get(key)
    if (!state) return 0
    return Date.now() - state.startTime
  }
}

// 创建全局实例
export const globalErrorHandler = new GlobalErrorHandler()
export const globalLoadingManager = new LoadingManager()

// Vue组合式API Hook
export function useErrorHandler() {
  const store = useStore()
  
  const handleError = (error, type = ERROR_TYPES.BUSINESS) => {
    const errorObj = {
      type,
      level: ERROR_LEVELS.ERROR,
      message: error.message || error,
      details: error,
      timestamp: Date.now()
    }
    
    globalErrorHandler.handleError(errorObj)
    
    // 更新store中的错误状态
    store.dispatch('setError', errorObj)
  }
  
  const clearError = () => {
    store.dispatch('clearError')
  }
  
  const retryRequest = (requestFn, options) => {
    return globalErrorHandler.retryRequest(requestFn, options)
  }
  
  return {
    handleError,
    clearError,
    retryRequest,
    errorTypes: ERROR_TYPES,
    errorLevels: ERROR_LEVELS
  }
}

// Vue组合式API Hook for Loading
export function useLoading() {
  const setLoading = (key, loading, message) => {
    globalLoadingManager.setLoading(key, loading, message)
  }
  
  const getLoading = (key) => {
    return globalLoadingManager.getLoading(key)
  }
  
  const clearAll = () => {
    globalLoadingManager.clearAll()
  }
  
  return {
    setLoading,
    getLoading,
    clearAll,
    globalLoading: { value: globalLoadingManager.globalLoading }
  }
}

// 网络请求包装器
export function wrapRequest(requestFn, options = {}) {
  const { 
    loadingKey = 'default', 
    showLoading = true, 
    errorMessage = '请求失败',
    retryOptions = {}
  } = options
  
  return async (...args) => {
    if (showLoading) {
      globalLoadingManager.setLoading(loadingKey, true, '请求中...')
    }
    
    try {
      const result = await globalErrorHandler.retryRequest(
        () => requestFn(...args),
        retryOptions
      )
      
      return result
    } catch (error) {
      const errorObj = {
        type: ERROR_TYPES.NETWORK,
        level: ERROR_LEVELS.ERROR,
        message: errorMessage,
        details: error,
        timestamp: Date.now()
      }
      
      globalErrorHandler.handleError(errorObj)
      throw error
    } finally {
      if (showLoading) {
        globalLoadingManager.setLoading(loadingKey, false)
      }
    }
  }
}

export default {
  globalErrorHandler,
  globalLoadingManager,
  useErrorHandler,
  useLoading,
  wrapRequest,
  ERROR_TYPES,
  ERROR_LEVELS
}