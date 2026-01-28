// utils/env.js - 环境配置和检测
export const envConfig = {
  // 环境类型
  development: {
    BASE_URL: 'http://localhost:3000',
    API_URL: 'http://localhost:3000/api',
    WS_URL: 'ws://localhost:3000/ws',
    UPLOAD_URL: 'http://localhost:3000/upload',
    LOG_LEVEL: 'debug',
    MOCK_ENABLE: true,
    ENABLE_CONSOLE: true
  },
  
  production: {
    BASE_URL: 'https://api.unichat.com',
    API_URL: 'https://api.unichat.com/v1',
    WS_URL: 'wss://api.unichat.com/ws',
    UPLOAD_URL: 'https://upload.unichat.com',
    LOG_LEVEL: 'error',
    MOCK_ENABLE: false,
    ENABLE_CONSOLE: false
  },
  
  testing: {
    BASE_URL: 'http://test-api.unichat.com',
    API_URL: 'http://test-api.unichat.com/v1',
    WS_URL: 'ws://test-api.unichat.com/ws',
    UPLOAD_URL: 'http://test-upload.unichat.com',
    LOG_LEVEL: 'warn',
    MOCK_ENABLE: true,
    ENABLE_CONSOLE: true
  }
}

// 获取当前环境
export function getCurrentEnv() {
  // #ifdef H5
  const hostname = window.location.hostname
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'development'
  } else if (hostname.includes('test')) {
    return 'testing'
  } else {
    return 'production'
  }
  // #endif
  
  // #ifndef H5
  // 对于小程序和App，通过编译时变量判断
  if (process.env.NODE_ENV === 'development') {
    return 'development'
  } else if (process.env.UNI_PLATFORM === 'mp-weixin') {
    // 微信小程序特殊处理
    return 'production'
  } else {
    return 'production'
  }
  // #endif
}

// 获取环境配置
export function getEnvConfig() {
  const env = getCurrentEnv()
  return {
    ...envConfig[env],
    ENV: env
  }
}

// 平台检测
export const platformUtils = {
  // 获取平台信息
  getPlatform() {
    const systemInfo = uni.getSystemInfoSync()
    
    return {
      platform: systemInfo.platform,
      system: systemInfo.system,
      model: systemInfo.model,
      brand: systemInfo.brand,
      version: systemInfo.version,
      SDKVersion: systemInfo.SDKVersion,
      screenWidth: systemInfo.screenWidth,
      screenHeight: systemInfo.screenHeight,
      windowWidth: systemInfo.windowWidth,
      windowHeight: systemInfo.windowHeight,
      pixelRatio: systemInfo.pixelRatio,
      language: systemInfo.language,
      theme: systemInfo.theme,
      // uni-app 特定
      uniPlatform: systemInfo.uniPlatform,
      uniRuntimeVersion: systemInfo.uniRuntimeVersion
    }
  },
  
  // 检查是否为特定平台
  isPlatform(platform) {
    const systemInfo = uni.getSystemInfoSync()
    return systemInfo.platform === platform
  },
  
  // 检查是否为移动端
  isMobile() {
    const platform = this.getPlatform().platform
    return ['android', 'ios'].includes(platform)
  },
  
  // 检查是否为桌面端
  isDesktop() {
    const platform = this.getPlatform().platform
    return ['windows', 'mac', 'linux'].includes(platform)
  },
  
  // 检查是否为小程序
  isMiniProgram() {
    // #ifdef MP-WEIXIN
    return true
    // #endif
    
    // #ifdef MP-ALIPAY
    return true
    // #endif
    
    // #ifndef MP-WEIXIN || MP-ALIPAY
    return false
    // #endif
  },
  
  // 检查是否为H5
  isH5() {
    // #ifdef H5
    return true
    // #endif
    
    // #ifndef H5
    return false
    // #endif
  },
  
  // 检查是否为App
  isApp() {
    // #ifdef APP-PLUS
    return true
    // #endif
    
    // #ifndef APP-PLUS
    return false
    // #endif
  },
  
  // 获取设备唯一标识
  getDeviceId() {
    try {
      // #ifdef APP-PLUS
      return plus.device.uuid
      // #endif
      
      // #ifdef MP-WEIXIN
      return wx.getStorageSync('deviceId') || this.generateDeviceId()
      // #endif
      
      // #ifdef H5
      let deviceId = localStorage.getItem('deviceId')
      if (!deviceId) {
        deviceId = this.generateDeviceId()
        localStorage.setItem('deviceId', deviceId)
      }
      return deviceId
      // #endif
      
      // #ifndef APP-PLUS || MP-WEIXIN || H5
      return uni.getStorageSync('deviceId') || this.generateDeviceId()
      // #endif
    } catch (e) {
      return this.generateDeviceId()
    }
  },
  
  // 生成设备ID
  generateDeviceId() {
    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).substr(2, 9)
    const deviceId = `device_${timestamp}_${random}`
    
    // 保存到本地存储
    try {
      // #ifdef H5
      localStorage.setItem('deviceId', deviceId)
      // #endif
      
      // #ifndef H5
      uni.setStorageSync('deviceId', deviceId)
      // #endif
    } catch (e) {
      console.warn('保存设备ID失败:', e)
    }
    
    return deviceId
  },
  
  // 获取应用版本
  getAppVersion() {
    // #ifdef APP-PLUS
    return plus.runtime.version
    // #endif
    
    // #ifndef APP-PLUS
    try {
      const manifest = require('/manifest.json')
      return manifest.versionName || '1.0.0'
    } catch (e) {
      return '1.0.0'
    }
    // #endif
  },
  
  // 获取构建信息
  getBuildInfo() {
    return {
      version: this.getAppVersion(),
      buildTime: process.env.BUILD_TIME || new Date().toISOString(),
      env: getCurrentEnv(),
      platform: this.getPlatform().uniPlatform,
      deviceId: this.getDeviceId()
    }
  }
}

// 权限检查工具
export const permissionUtils = {
  // 检查权限
  async checkPermission(permission) {
    try {
      // #ifdef APP-PLUS
      switch (permission) {
        case 'camera':
          return await this.checkCameraPermission()
        case 'microphone':
          return await this.checkMicrophonePermission()
        case 'location':
          return await this.checkLocationPermission()
        case 'storage':
          return await this.checkStoragePermission()
        default:
          return true
      }
      // #endif
      
      // #ifndef APP-PLUS
      // 对于小程序和H5，权限在调用API时自动申请
      return true
      // #endif
    } catch (e) {
      console.error('权限检查失败:', e)
      return false
    }
  },
  
  // 申请权限
  async requestPermission(permission) {
    try {
      // #ifdef APP-PLUS
      switch (permission) {
        case 'camera':
          return await this.requestCameraPermission()
        case 'microphone':
          return await this.requestMicrophonePermission()
        case 'location':
          return await this.requestLocationPermission()
        case 'storage':
          return await this.requestStoragePermission()
        default:
          return true
      }
      // #endif
      
      // #ifndef APP-PLUS
      return true
      // #endif
    } catch (e) {
      console.error('权限申请失败:', e)
      return false
    }
  },
  
  // #ifdef APP-PLUS
  async checkCameraPermission() {
    return new Promise((resolve) => {
      plus.android.requestPermissions(
        ['android.permission.CAMERA'],
        (result) => {
          resolve(result.granted && result.granted.includes('android.permission.CAMERA'))
        },
        (error) => {
          resolve(false)
        }
      )
    })
  },
  
  async requestCameraPermission() {
    return this.checkCameraPermission()
  },
  
  async checkMicrophonePermission() {
    return new Promise((resolve) => {
      plus.android.requestPermissions(
        ['android.permission.RECORD_AUDIO'],
        (result) => {
          resolve(result.granted && result.granted.includes('android.permission.RECORD_AUDIO'))
        },
        (error) => {
          resolve(false)
        }
      )
    })
  },
  
  async requestMicrophonePermission() {
    return this.checkMicrophonePermission()
  },
  
  async checkLocationPermission() {
    return new Promise((resolve) => {
      plus.android.requestPermissions(
        ['android.permission.ACCESS_FINE_LOCATION', 'android.permission.ACCESS_COARSE_LOCATION'],
        (result) => {
          const hasPermission = result.granted && 
            (result.granted.includes('android.permission.ACCESS_FINE_LOCATION') || 
             result.granted.includes('android.permission.ACCESS_COARSE_LOCATION'))
          resolve(hasPermission)
        },
        (error) => {
          resolve(false)
        }
      )
    })
  },
  
  async requestLocationPermission() {
    return this.checkLocationPermission()
  },
  
  async checkStoragePermission() {
    // Android 13+ 需要特殊处理
    const systemInfo = uni.getSystemInfoSync()
    const androidVersion = parseInt(systemInfo.system.split(' ')[1])
    
    if (androidVersion >= 13) {
      return new Promise((resolve) => {
        plus.android.requestPermissions(
          ['android.permission.READ_MEDIA_IMAGES', 'android.permission.READ_MEDIA_VIDEO', 'android.permission.READ_MEDIA_AUDIO'],
          (result) => {
            resolve(result.granted && result.granted.length > 0)
          },
          (error) => {
            resolve(false)
          }
        })
      })
    } else {
      return new Promise((resolve) => {
        plus.android.requestPermissions(
          ['android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE'],
          (result) => {
            resolve(result.granted && 
              (result.granted.includes('android.permission.READ_EXTERNAL_STORAGE') || 
               result.granted.includes('android.permission.WRITE_EXTERNAL_STORAGE')))
          },
          (error) => {
            resolve(false)
          }
        })
      })
    }
  },
  
  async requestStoragePermission() {
    return this.checkStoragePermission()
  }
  // #endif
}

// 导出默认配置
export default {
  getEnvConfig,
  getCurrentEnv,
  platformUtils,
  permissionUtils
}