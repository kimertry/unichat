// utils/logger.js - 日志系统
export const logger = {
  // 日志级别
  levels: {
    ERROR: 0,
    WARN: 1,
    INFO: 2,
    DEBUG: 3
  },
  
  // 当前日志级别
  currentLevel: 2, // INFO
  
  // 日志存储
  logs: [],
  maxLogs: 1000,
  
  // 设置日志级别
  setLevel(level) {
    this.currentLevel = typeof level === 'string' ? this.levels[level.toUpperCase()] : level
  },
  
  // 格式化日志
  format(level, message, data = null) {
    const timestamp = new Date().toISOString()
    const levelStr = Object.keys(this.levels).find(key => this.levels[key] === level)
    
    const logEntry = {
      timestamp,
      level: levelStr,
      message,
      data,
      url: getCurrentPages().pop()?.route || '',
      userId: this.getUserId()
    }
    
    return logEntry
  },
  
  // 获取用户ID
  getUserId() {
    try {
      // 从store或缓存获取用户ID
      return getApp().globalData?.userId || 'anonymous'
    } catch (e) {
      return 'anonymous'
    }
  },
  
  // 添加日志
  addLog(level, message, data) {
    if (level <= this.currentLevel) {
      const logEntry = this.format(level, message, data)
      
      // 存储日志
      this.logs.push(logEntry)
      
      // 限制日志数量
      if (this.logs.length > this.maxLogs) {
        this.logs = this.logs.slice(-this.maxLogs)
      }
      
      // 输出到控制台
      this.outputLog(logEntry)
      
      // 上报错误日志
      if (level === this.levels.ERROR) {
        this.reportError(logEntry)
      }
    }
  },
  
  // 输出日志到控制台
  outputLog(logEntry) {
    const { timestamp, level, message, data } = logEntry
    const prefix = `[${timestamp}] ${level}:`
    
    switch (level) {
      case 'ERROR':
        console.error(prefix, message, data)
        break
      case 'WARN':
        console.warn(prefix, message, data)
        break
      case 'INFO':
        console.info(prefix, message, data)
        break
      case 'DEBUG':
        console.log(prefix, message, data)
        break
    }
  },
  
  // 上报错误
  async reportError(logEntry) {
    try {
      // 这里可以集成错误上报服务
      // 例如：Sentry、友盟统计等
      
      // 模拟上报
      await this.sendToServer({
        type: 'error',
        data: logEntry,
        device: this.getDeviceInfo(),
        app: this.getAppInfo()
      })
    } catch (e) {
      console.warn('错误上报失败:', e)
    }
  },
  
  // 获取设备信息
  getDeviceInfo() {
    const systemInfo = uni.getSystemInfoSync()
    return {
      platform: systemInfo.platform,
      system: systemInfo.system,
      model: systemInfo.model,
      version: systemInfo.version,
      SDKVersion: systemInfo.SDKVersion,
      screenWidth: systemInfo.screenWidth,
      screenHeight: systemInfo.screenHeight
    }
  },
  
  // 获取应用信息
  getAppInfo() {
    try {
      return {
        version: '1.0.0', // 从manifest.json读取
        buildTime: process.env.BUILD_TIME || new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
      }
    } catch (e) {
      return {}
    }
  },
  
  // 发送到服务器
  async sendToServer(data) {
    return new Promise((resolve) => {
      uni.request({
        url: 'https://api.example.com/logs',
        method: 'POST',
        data,
        success: resolve,
        fail: () => resolve(null)
      })
    })
  },
  
  // 获取所有日志
  getLogs(level = null) {
    if (level !== null) {
      return this.logs.filter(log => this.levels[log.level] === level)
    }
    return this.logs
  },
  
  // 清空日志
  clearLogs() {
    this.logs = []
  },
  
  // 导出日志
  exportLogs() {
    const logText = this.logs.map(log => 
      `[${log.timestamp}] ${log.level}: ${log.message} ${JSON.stringify(log.data || '')}`
    ).join('\n')
    
    return logText
  },
  
  // 便捷方法
  error(message, data) {
    this.addLog(this.levels.ERROR, message, data)
  },
  
  warn(message, data) {
    this.addLog(this.levels.WARN, message, data)
  },
  
  info(message, data) {
    this.addLog(this.levels.INFO, message, data)
  },
  
  debug(message, data) {
    this.addLog(this.levels.DEBUG, message, data)
  }
}

// 增强的错误处理器
export const errorHandler = {
  // 错误类型
  types: {
    NETWORK: 'network',
    PERMISSION: 'permission',
    VALIDATION: 'validation',
    BUSINESS: 'business',
    SYSTEM: 'system',
    UNKNOWN: 'unknown'
  },
  
  // 错误映射
  errorMap: new Map([
    ['NETWORK_ERROR', { type: 'network', message: '网络连接失败，请检查网络设置' }],
    ['TIMEOUT', { type: 'network', message: '请求超时，请稍后重试' }],
    ['PERMISSION_DENIED', { type: 'permission', message: '权限被拒绝，请开启相关权限' }],
    ['INVALID_PARAMETER', { type: 'validation', message: '参数错误，请检查输入' }],
    ['USER_NOT_FOUND', { type: 'business', message: '用户不存在' }],
    ['MESSAGE_SEND_FAILED', { type: 'business', message: '消息发送失败' }]
  ]),
  
  // 处理错误
  handle(error, context = {}) {
    const errorInfo = this.parseError(error, context)
    
    // 记录日志
    logger.error(errorInfo.message, {
      type: errorInfo.type,
      code: errorInfo.code,
      context: errorInfo.context,
      stack: errorInfo.stack
    })
    
    // 显示用户友好的错误信息
    this.showErrorToUser(errorInfo)
    
    // 上报错误
    this.reportError(errorInfo)
    
    return errorInfo
  },
  
  // 解析错误
  parseError(error, context) {
    let errorInfo = {
      type: this.types.UNKNOWN,
      code: 'UNKNOWN_ERROR',
      message: '未知错误',
      stack: null,
      context
    }
    
    if (typeof error === 'string') {
      errorInfo.message = error
    } else if (error && typeof error === 'object') {
      errorInfo.stack = error.stack || error.errMsg || null
      
      // 解析错误码
      const code = error.code || error.errCode || error.statusCode
      errorInfo.code = code || 'UNKNOWN_ERROR'
      
      // 查找预定义的错误信息
      const predefinedError = this.errorMap.get(errorInfo.code)
      if (predefinedError) {
        errorInfo = { ...errorInfo, ...predefinedError }
      } else {
        // 根据错误类型推断
        errorInfo.type = this.inferErrorType(error)
        errorInfo.message = error.message || error.errMsg || '操作失败'
      }
    }
    
    return errorInfo
  },
  
  // 推断错误类型
  inferErrorType(error) {
    if (error.statusCode >= 400 && error.statusCode < 500) {
      return this.types.BUSINESS
    } else if (error.statusCode >= 500) {
      return this.types.SYSTEM
    } else if (error.code && error.code.includes('PERMISSION')) {
      return this.types.PERMISSION
    } else if (error.code && error.code.includes('NETWORK')) {
      return this.types.NETWORK
    } else {
      return this.types.UNKNOWN
    }
  },
  
  // 显示错误给用户
  showErrorToUser(errorInfo) {
    let title = '提示'
    let icon = 'none'
    let duration = 2000
    
    switch (errorInfo.type) {
      case this.types.NETWORK:
        title = '网络错误'
        icon = 'error'
        break
      case this.types.PERMISSION:
        title = '权限错误'
        icon = 'warn'
        duration = 3000
        break
      case this.types.VALIDATION:
        title = '输入错误'
        icon = 'none'
        break
      case this.types.BUSINESS:
        title = '操作失败'
        icon = 'none'
        break
      case this.types.SYSTEM:
        title = '系统错误'
        icon = 'error'
        duration = 3000
        break
    }
    
    uni.showToast({
      title: errorInfo.message,
      icon,
      duration
    })
  },
  
  // 上报错误
  async reportError(errorInfo) {
    try {
      await logger.sendToServer({
        type: 'error_report',
        data: errorInfo,
        timestamp: Date.now()
      })
    } catch (e) {
      console.warn('错误上报失败:', e)
    }
  }
}

// 初始化日志系统
export function initLogger() {
  // 开发环境显示详细日志
  if (process.env.NODE_ENV === 'development') {
    logger.setLevel(logger.levels.DEBUG)
  } else {
    logger.setLevel(logger.levels.INFO)
  }
  
  // 监听全局错误
  // #ifdef H5
  window.addEventListener('error', (event) => {
    errorHandler.handle(event.error, {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno
    })
  })
  
  window.addEventListener('unhandledrejection', (event) => {
    errorHandler.handle(event.reason, {
      type: 'unhandled_rejection'
    })
  })
  // #endif
  
  // 监听小程序错误
  // #ifndef H5
  uni.onError((error) => {
    errorHandler.handle(error, {
      type: 'uniapp_error'
    })
  })
  
  uni.onUnhandledRejection((event) => {
    errorHandler.handle(event.reason, {
      type: 'uniapp_unhandled_rejection'
    })
  })
  // #endif
  
  logger.info('日志系统初始化完成')
}