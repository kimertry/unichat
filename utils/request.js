// utils/request.js - 网络请求工具
import { getEnvConfig } from './env'
import { globalErrorHandler } from './errorHandler'
import { performanceUtils } from './performance'

class Request {
  constructor() {
    this.config = getEnvConfig()
    this.requestQueue = new Map()
    this.interceptors = {
      request: [],
      response: []
    }
    
    this.setupInterceptors()
  }
  
  // 设置拦截器
  setupInterceptors() {
    // 请求拦截器
    this.interceptors.request.push({
      fulfilled: (config) => {
        // 添加公共参数
        config.data = config.data || {}
        config.header = config.header || {}
        
        // 添加时间戳防止缓存
        if (config.method === 'GET') {
          config.data._t = Date.now()
        }
        
        // 添加认证token
        const token = this.getToken()
        if (token) {
          config.header.Authorization = `Bearer ${token}`
        }
        
        // 添加设备信息
        config.header['X-Device-Id'] = this.getDeviceId()
        config.header['X-Platform'] = this.getPlatform()
        config.header['X-Version'] = this.getVersion()
        
        // 记录请求开始时间
        config._startTime = Date.now()
        
        return config
      },
      rejected: (error) => {
        return Promise.reject(error)
      }
    })
    
    // 响应拦截器
    this.interceptors.response.push({
      fulfilled: (response) => {
        // 计算请求耗时
        const duration = Date.now() - response.config._startTime
        console.log(`[Request] ${response.config.url} - ${duration}ms`)
        
        // 检查业务状态码
        const { data, statusCode } = response
        
        if (statusCode >= 200 && statusCode < 300) {
          // 业务成功
          if (data.code === 0 || data.success) {
            return data.data || data
          } else {
            // 业务失败
            const error = new Error(data.message || '请求失败')
            error.code = data.code
            error.response = response
            return Promise.reject(error)
          }
        } else {
          // HTTP错误
          const error = new Error(`HTTP ${statusCode}`)
          error.statusCode = statusCode
          error.response = response
          return Promise.reject(error)
        }
      },
      rejected: (error) => {
        // 网络错误处理
        const errorInfo = {
          type: 'NETWORK',
          message: this.getErrorMessage(error),
          code: error.statusCode || error.code || 'NETWORK_ERROR',
          error
        }
        
        globalErrorHandler.handleError(errorInfo)
        return Promise.reject(error)
      }
    })
  }
  
  // 执行请求拦截器
  async processRequestInterceptors(config) {
    let processedConfig = config
    
    for (const interceptor of this.interceptors.request) {
      try {
        processedConfig = await interceptor.fulfilled(processedConfig)
      } catch (error) {
        if (interceptor.rejected) {
          processedConfig = await interceptor.rejected(error)
        } else {
          return Promise.reject(error)
        }
      }
    }
    
    return processedConfig
  }
  
  // 执行响应拦截器
  async processResponseInterceptors(response) {
    let processedResponse = response
    
    for (const interceptor of this.interceptors.response) {
      try {
        processedResponse = await interceptor.fulfilled(processedResponse)
      } catch (error) {
        if (interceptor.rejected) {
          processedResponse = await interceptor.rejected(error)
        } else {
          return Promise.reject(error)
        }
      }
    }
    
    return processedResponse
  }
  
  // 基础请求方法
  async request(config) {
    try {
      // 处理请求拦截器
      const processedConfig = await this.processRequestInterceptors(config)
      
      // 生成请求唯一ID
      const requestId = this.generateRequestId(processedConfig)
      
      // 检查是否已有相同请求在进行
      if (processedConfig.preventDuplicate && this.requestQueue.has(requestId)) {
        return this.requestQueue.get(requestId)
      }
      
      // 创建请求Promise
      const requestPromise = this.executeRequest(processedConfig)
      
      // 添加到队列
      if (processedConfig.preventDuplicate) {
        this.requestQueue.set(requestId, requestPromise)
      }
      
      try {
        const response = await requestPromise
        return await this.processResponseInterceptors(response)
      } finally {
        // 清理队列
        this.requestQueue.delete(requestId)
      }
    } catch (error) {
      return Promise.reject(error)
    }
  }
  
  // 执行实际请求
  async executeRequest(config) {
    const url = this.resolveUrl(config.url)
    const requestConfig = {
      url,
      method: config.method || 'GET',
      data: config.data,
      header: config.header,
      dataType: config.dataType || 'json',
      responseType: config.responseType || 'text',
      timeout: config.timeout || 30000,
      enableCache: config.enableCache || false,
      enableHttp2: config.enableHttp2 || false,
      enableQuic: config.enableQuic || false,
      sslVerify: config.sslVerify !== false
    }
    
    return new Promise((resolve, reject) => {
      uni.request({
        ...requestConfig,
        success: resolve,
        fail: reject
      })
    })
  }
  
  // 解析URL
  resolveUrl(url) {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url
    }
    
    if (url.startsWith('/api/')) {
      return this.config.API_URL + url
    }
    
    if (url.startsWith('/mock/')) {
      return url // Mock请求直接返回
    }
    
    return this.config.BASE_URL + url
  }
  
  // GET请求
  get(url, params = {}, options = {}) {
    return this.request({
      url,
      method: 'GET',
      data: params,
      ...options
    })
  }
  
  // POST请求
  post(url, data = {}, options = {}) {
    return this.request({
      url,
      method: 'POST',
      data,
      ...options
    })
  }
  
  // PUT请求
  put(url, data = {}, options = {}) {
    return this.request({
      url,
      method: 'PUT',
      data,
      ...options
    })
  }
  
  // DELETE请求
  delete(url, params = {}, options = {}) {
    return this.request({
      url,
      method: 'DELETE',
      data: params,
      ...options
    })
  }
  
  // 文件上传
  upload(url, filePath, options = {}) {
    return new Promise((resolve, reject) => {
      const uploadConfig = {
        url: this.resolveUrl(url),
        filePath,
        name: options.name || 'file',
        formData: options.formData || {},
        header: {
          ...options.header,
          'Content-Type': 'multipart/form-data'
        },
        timeout: options.timeout || 60000
      }
      
      // 添加token
      const token = this.getToken()
      if (token) {
        uploadConfig.header.Authorization = `Bearer ${token}`
      }
      
      uni.uploadFile({
        ...uploadConfig,
        success: (res) => {
          try {
            const data = JSON.parse(res.data)
            if (data.code === 0 || data.success) {
              resolve(data.data || data)
            } else {
              reject(new Error(data.message || '上传失败'))
            }
          } catch (e) {
            resolve(res.data)
          }
        },
        fail: reject
      })
    })
  }
  
  // 文件下载
  download(url, options = {}) {
    return new Promise((resolve, reject) => {
      uni.downloadFile({
        url: this.resolveUrl(url),
        header: {
          ...options.header,
          Authorization: this.getToken() ? `Bearer ${this.getToken()}` : ''
        },
        timeout: options.timeout || 60000,
        success: resolve,
        fail: reject
      })
    })
  }
  
  // 并发请求
  async all(requests) {
    return Promise.all(requests.map(req => this.request(req)))
  }
  
  // 并发请求（allSettled）
  async allSettled(requests) {
    return Promise.allSettled(requests.map(req => this.request(req)))
  }
  
  // 生成请求ID
  generateRequestId(config) {
    const { url, method, data } = config
    const key = `${method}:${url}:${JSON.stringify(data || {})}`
    return btoa(key).slice(0, 16)
  }
  
  // 获取错误信息
  getErrorMessage(error) {
    if (error.statusCode) {
      switch (error.statusCode) {
        case 400:
          return '请求参数错误'
        case 401:
          return '未授权，请重新登录'
        case 403:
          return '拒绝访问'
        case 404:
          return '请求资源不存在'
        case 500:
          return '服务器内部错误'
        case 502:
          return '网关错误'
        case 503:
          return '服务不可用'
        case 504:
          return '网关超时'
        default:
          return `请求失败 (${error.statusCode})`
      }
    }
    
    if (error.errMsg) {
      return error.errMsg
    }
    
    return '网络请求失败'
  }
  
  // 获取token
  getToken() {
    try {
      return uni.getStorageSync('auth_token')
    } catch (e) {
      return ''
    }
  }
  
  // 获取设备ID
  getDeviceId() {
    try {
      return uni.getStorageSync('device_id') || 'unknown'
    } catch (e) {
      return 'unknown'
    }
  }
  
  // 获取平台信息
  getPlatform() {
    const systemInfo = uni.getSystemInfoSync()
    return systemInfo.platform || 'unknown'
  }
  
  // 获取版本信息
  getVersion() {
    try {
      // #ifdef APP-PLUS
      return plus.runtime.version
      // #endif
      
      // #ifndef APP-PLUS
      const manifest = require('/manifest.json')
      return manifest.versionName || '1.0.0'
      // #endif
    } catch (e) {
      return '1.0.0'
    }
  }
  
  // 添加请求拦截器
  addRequestInterceptor(fulfilled, rejected) {
    this.interceptors.request.push({ fulfilled, rejected })
  }
  
  // 添加响应拦截器
  addResponseInterceptor(fulfilled, rejected) {
    this.interceptors.response.push({ fulfilled, rejected })
  }
  
  // 取消请求
  cancel(requestId) {
    // uni-app不支持取消特定请求，这里只是标记
    this.requestQueue.delete(requestId)
  }
  
  // 清空请求队列
  clearQueue() {
    this.requestQueue.clear()
  }
}

// 创建实例
const request = new Request()

// 便捷方法
export const http = {
  get: (url, params, options) => request.get(url, params, options),
  post: (url, data, options) => request.post(url, data, options),
  put: (url, data, options) => request.put(url, data, options),
  delete: (url, params, options) => request.delete(url, params, options),
  upload: (url, filePath, options) => request.upload(url, filePath, options),
  download: (url, options) => request.download(url, options),
  all: (requests) => request.all(requests),
  allSettled: (requests) => request.allSettled(requests),
  interceptors: {
    request: {
      use: (fulfilled, rejected) => request.addRequestInterceptor(fulfilled, rejected)
    },
    response: {
      use: (fulfilled, rejected) => request.addResponseInterceptor(fulfilled, rejected)
    }
  }
}

export default request