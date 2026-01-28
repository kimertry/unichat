// utils/init.js - 应用初始化工具
import { getEnvConfig, platformUtils } from './env'
import { logger, errorHandler } from './logger'
import { performanceUtils, performanceMonitor } from './performance'

class AppInitializer {
  constructor() {
    this.isInitialized = false
    this.initSteps = []
    this.config = getEnvConfig()
  }
  
  // 注册初始化步骤
  registerStep(name, fn, priority = 0) {
    this.initSteps.push({ name, fn, priority })
    this.initSteps.sort((a, b) => b.priority - a.priority)
  }
  
  // 执行初始化
  async initialize() {
    if (this.isInitialized) {
      logger.warn('应用已经初始化过了')
      return
    }
    
    performanceMonitor.start('app-initialization')
    logger.info('开始应用初始化...')
    
    try {
      // 注册默认初始化步骤
      this.registerDefaultSteps()
      
      // 执行所有初始化步骤
      for (const step of this.initSteps) {
        performanceMonitor.start(`init-${step.name}`)
        
        try {
          await step.fn()
          logger.info(`初始化步骤完成: ${step.name}`)
        } catch (error) {
          logger.error(`初始化步骤失败: ${step.name}`, error)
          errorHandler.handle(error, { step: step.name })
        } finally {
          performanceMonitor.end(`init-${step.name}`)
        }
      }
      
      this.isInitialized = true
      performanceMonitor.end('app-initialization')
      
      logger.info('应用初始化完成')
      this.logInitSummary()
      
    } catch (error) {
      logger.error('应用初始化失败', error)
      errorHandler.handle(error, { context: 'app-initialization' })
      throw error
    }
  }
  
  // 注册默认初始化步骤
  registerDefaultSteps() {
    // 环境配置初始化
    this.registerStep('environment', async () => {
      logger.info('环境配置', this.config)
      
      // 设置全局环境变量
      global.__UNICHAT_ENV__ = this.config
      
      // 检查兼容性
      await this.checkCompatibility()
    }, 100)
    
    // 性能监控初始化
    this.registerStep('performance', async () => {
      // 启用性能监控
      if (this.config.ENABLE_PERFORMANCE_MONITOR) {
        performanceMonitor.start('performance-monitor')
        
        // 监控关键指标
        this.setupPerformanceMonitoring()
        
        performanceMonitor.end('performance-monitor')
      }
    }, 90)
    
    // 错误处理初始化
    this.registerStep('error-handling', async () => {
      // 设置全局错误处理器
      errorHandler.setupGlobalHandlers()
      
      // 注册自定义错误处理器
      errorHandler.registerErrorHandler('INIT', (error) => {
        logger.error('初始化错误', error)
      })
    }, 80)
    
    // 网络配置初始化
    this.registerStep('network', async () => {
      // 检查网络状态
      const networkStatus = await this.checkNetworkStatus()
      logger.info('网络状态', networkStatus)
      
      // 设置网络监听
      this.setupNetworkMonitoring()
    }, 70)
    
    // 权限检查初始化
    this.registerStep('permissions', async () => {
      if (platformUtils.isApp()) {
        await this.checkPermissions()
      }
    }, 60)
    
    // 设备信息初始化
    this.registerStep('device', async () => {
      const deviceInfo = platformUtils.getPlatform()
      const buildInfo = platformUtils.getBuildInfo()
      
      logger.info('设备信息', deviceInfo)
      logger.info('构建信息', buildInfo)
      
      // 保存设备信息到全局
      global.__DEVICE_INFO__ = deviceInfo
      global.__BUILD_INFO__ = buildInfo
    }, 50)
    
    // 存储初始化
    this.registerStep('storage', async () => {
      await this.initStorage()
    }, 40)
    
    // 主题初始化
    this.registerStep('theme', async () => {
      await this.initTheme()
    }, 30)
    
    // 国际化初始化
    this.registerStep('i18n', async () => {
      await this.initI18n()
    }, 20)
    
    // 用户状态初始化
    this.registerStep('user', async () => {
      await this.initUserState()
    }, 10)
  }
  
  // 检查兼容性
  async checkCompatibility() {
    const checks = []
    
    // 检查必要API
    const requiredAPIs = [
      'uni.request',
      'uni.getSystemInfoSync',
      'uni.getStorage',
      'uni.setStorage'
    ]
    
    for (const api of requiredAPIs) {
      const parts = api.split('.')
      let obj = uni
      
      for (const part of parts) {
        if (!obj[part]) {
          checks.push({
            type: 'error',
            message: `缺少必要API: ${api}`,
            critical: true
          })
          break
        }
        obj = obj[part]
      }
    }
    
    // 检查平台特定功能
    if (platformUtils.isApp()) {
      // App平台特定检查
      try {
        const systemInfo = uni.getSystemInfoSync()
        if (parseInt(systemInfo.system.match(/\d+/)?.[0] || '0') < 5) {
          checks.push({
            type: 'warning',
            message: 'Android版本过低，可能影响功能使用',
            critical: false
          })
        }
      } catch (e) {
        checks.push({
          type: 'error',
          message: '无法获取系统信息',
          critical: true
        })
      }
    }
    
    // 输出检查结果
    if (checks.length > 0) {
      checks.forEach(check => {
        if (check.type === 'error') {
          logger.error(`兼容性检查失败: ${check.message}`, check)
        } else {
          logger.warn(`兼容性警告: ${check.message}`, check)
        }
      })
      
      const criticalIssues = checks.filter(c => c.critical)
      if (criticalIssues.length > 0) {
        throw new Error(`发现${criticalIssues.length}个严重的兼容性问题`)
      }
    }
    
    return checks
  }
  
  // 设置性能监控
  setupPerformanceMonitoring() {
    // 监控页面加载时间
    // #ifdef H5
    if (window.performance) {
      window.addEventListener('load', () => {
        const perfData = window.performance.timing
        const loadTime = perfData.loadEventEnd - perfData.navigationStart
        
        logger.info('页面加载时间', { loadTime } + 'ms')
        
        // 如果加载时间过长，记录警告
        if (loadTime > 5000) {
          logger.warn('页面加载时间过长', { loadTime })
        }
      })
    }
    // #endif
    
    // 监控内存使用
    setInterval(() => {
      const memoryInfo = performanceUtils.memory.monitor()
      if (memoryInfo) {
        const usage = parseFloat(memoryInfo.usage)
        
        if (usage > 80) {
          logger.warn('内存使用率过高', memoryInfo)
          performanceUtils.memory.suggestGC()
        }
      }
    }, 30000) // 30秒检查一次
  }
  
  // 检查网络状态
  async checkNetworkStatus() {
    return new Promise((resolve) => {
      uni.getNetworkType({
        success: (res) => {
          resolve({
            type: res.networkType,
            isConnected: res.networkType !== 'none'
          })
        },
        fail: () => {
          resolve({
            type: 'unknown',
            isConnected: false
          })
        }
      })
    })
  }
  
  // 设置网络监控
  setupNetworkMonitoring() {
    uni.onNetworkStatusChange((status) => {
      if (status.isConnected) {
        logger.info('网络连接恢复', { type: status.networkType })
      } else {
        logger.warn('网络连接断开')
      }
    })
  }
  
  // 检查权限
  async checkPermissions() {
    const permissions = ['camera', 'microphone', 'location']
    const results = {}
    
    for (const permission of permissions) {
      try {
        const hasPermission = await this.checkPermission(permission)
        results[permission] = hasPermission
        
        if (!hasPermission) {
          logger.warn(`权限未获取: ${permission}`)
        }
      } catch (error) {
        logger.error(`权限检查失败: ${permission}`, error)
        results[permission] = false
      }
    }
    
    return results
  }
  
  // 检查单个权限
  async checkPermission(permission) {
    // 这里需要根据平台实现具体权限检查逻辑
    // 暂时返回true，实际使用时需要实现
    return true
  }
  
  // 初始化存储
  async initStorage() {
    try {
      // 检查存储可用性
      const testKey = '__UNICHAT_STORAGE_TEST__'
      const testValue = 'test'
      
      await this.asyncSetStorage(testKey, testValue)
      const retrievedValue = await this.asyncGetStorage(testKey)
      
      if (retrievedValue !== testValue) {
        throw new Error('存储功能异常')
      }
      
      // 清理测试数据
      await this.asyncRemoveStorage(testKey)
      
      logger.info('存储初始化完成')
    } catch (error) {
      logger.error('存储初始化失败', error)
      throw new Error('存储功能不可用')
    }
  }
  
  // 异步存储操作
  asyncSetStorage(key, value) {
    return new Promise((resolve, reject) => {
      uni.setStorage({
        key,
        data: value,
        success: resolve,
        fail: reject
      })
    })
  }
  
  asyncGetStorage(key) {
    return new Promise((resolve, reject) => {
      uni.getStorage({
        key,
        success: (res) => resolve(res.data),
        fail: reject
      })
    })
  }
  
  asyncRemoveStorage(key) {
    return new Promise((resolve, reject) => {
      uni.removeStorage({
        key,
        success: resolve,
        fail: reject
      })
    })
  }
  
  // 初始化主题
  async initTheme() {
    try {
      // 获取保存的主题设置
      const savedTheme = await this.asyncGetStorage('app_theme') || 'auto'
      
      // 应用主题
      this.applyTheme(savedTheme)
      
      logger.info('主题初始化完成', { theme: savedTheme })
    } catch (error) {
      logger.error('主题初始化失败', error)
      // 使用默认主题
      this.applyTheme('auto')
    }
  }
  
  // 应用主题
  applyTheme(theme) {
    // 根据平台应用主题
    if (platformUtils.isH5()) {
      document.documentElement.setAttribute('data-theme', theme)
    }
    
    // 保存主题设置
    this.asyncSetStorage('app_theme', theme)
  }
  
  // 初始化国际化
  async initI18n() {
    try {
      // 获取保存的语言设置
      const savedLanguage = await this.asyncGetStorage('app_language') || 'zh-CN'
      
      // 应用语言
      this.applyLanguage(savedLanguage)
      
      logger.info('国际化初始化完成', { language: savedLanguage })
    } catch (error) {
      logger.error('国际化初始化失败', error)
      // 使用默认语言
      this.applyLanguage('zh-CN')
    }
  }
  
  // 应用语言
  applyLanguage(language) {
    // 保存语言设置
    this.asyncSetStorage('app_language', language)
  }
  
  // 初始化用户状态
  async initUserState() {
    try {
      // 检查是否有保存的用户token
      const token = await this.asyncGetStorage('auth_token')
      
      if (token) {
        logger.info('发现已登录用户')
        // 这里可以添加token验证逻辑
      } else {
        logger.info('用户未登录')
      }
      
      // 初始化用户ID（如果没有）
      let userId = await this.asyncGetStorage('user_id')
      if (!userId) {
        userId = this.generateUserId()
        await this.asyncSetStorage('user_id', userId)
      }
      
      logger.info('用户状态初始化完成', { userId })
    } catch (error) {
      logger.error('用户状态初始化失败', error)
    }
  }
  
  // 生成用户ID
  generateUserId() {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
  
  // 记录初始化摘要
  logInitSummary() {
    const summary = {
      environment: this.config.ENV,
      platform: platformUtils.getPlatform().platform,
      buildInfo: platformUtils.getBuildInfo(),
      initSteps: this.initSteps.length,
      initTime: performanceMonitor.end('app-initialization') || 0
    }
    
    logger.info('初始化摘要', summary)
  }
  
  // 重置初始化状态
  reset() {
    this.isInitialized = false
    this.initSteps = []
  }
}

// 创建全局初始化器实例
export const appInitializer = new AppInitializer()

// 导出初始化函数
export async function initApp() {
  return appInitializer.initialize()
}

// 导出便捷方法
export function registerInitStep(name, fn, priority) {
  return appInitializer.registerStep(name, fn, priority)
}

export default appInitializer