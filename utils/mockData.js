// utils/mockData.js - Mock数据初始化和管理
import { getEnvConfig } from './env'
import { DataValidator } from './dataValidation'

// 统一的Mock数据管理器
export class MockDataManager {
  constructor() {
    this.data = {}
    this.initialized = false
    this.cache = new Map()
    this.cacheTimeout = 5 * 60 * 1000 // 5分钟缓存
  }
  
  // 初始化数据
  async initialize() {
    if (this.initialized) {
      return this.data
    }
    
    console.log('🔄 初始化Mock数据...')
    
    try {
      // 加载基础数据
      this.data = {
        // 用户数据
        user: this.getDefaultUser(),
        
        // 会话数据
        sessions: this.getSessions(),
        
        // 消息数据
        messages: this.getMessages(),
        
        // 联系人数据
        contacts: this.getContacts(),
        
        // 好友请求数据
        friendRequests: this.getFriendRequests(),
        
        // 设置数据
        settings: this.getSettings(),
        
        // 通知数据
        notifications: this.getNotifications()
      }
      
      // 验证数据完整性
      const validation = DataValidator.validateDataset(this.data)
      
      if (!validation.isValid) {
        console.warn('⚠️ Mock数据验证发现问题:')
        console.warn(`  - 错误数: ${validation.totalErrors}`)
        console.warn(`  - 警告数: ${validation.totalWarnings}`)
        
        if (validation.totalErrors > 0) {
          console.error('❌ 数据验证失败，请检查数据格式')
          // 输出详细错误信息
          Object.entries(validation.summary).forEach(([key, item]) => {
            if (item.errors > 0) {
              console.error(`  ${key}: ${item.errors} 个错误`)
            }
          })
        }
      } else {
        console.log('✅ Mock数据验证通过')
      }
      
      this.initialized = true
      console.log('✅ Mock数据初始化完成')
      
      return this.data
    } catch (error) {
      console.error('❌ Mock数据初始化失败:', error)
      throw error
    }
  }
  
  // 获取默认用户信息
  getDefaultUser() {
    return {
      id: 'user_demo_001',
      avatar: '/static/avatars/default.jpg',
      nickname: '演示用户',
      signature: '这是演示账号，您可以体验所有功能',
      level: 1,
      exp: 0,
      maxExp: 100,
      gender: '未知',
      region: '未知',
      phone: '',
      email: '',
      createTime: new Date().toISOString(),
      updateTime: new Date().toISOString(),
      isOnline: true,
      lastActiveTime: Date.now()
    }
  }
  
  // 获取会话列表
  getSessions() {
    return [
      {
        id: 'session_001',
        contactId: 'contact_001',
        lastMessage: {
          content: '好的，明天见！',
          type: 'text',
          time: this.formatTime(Date.now() - 3600000),
          timestamp: Date.now() - 3600000
        },
        unreadCount: 3,
        isTop: true,
        muted: false,
        createTime: Date.now() - 86400000 * 30,
        updateTime: Date.now() - 3600000
      },
      {
        id: 'session_002',
        contactId: 'contact_002',
        lastMessage: {
          content: '收到，谢谢！',
          type: 'text',
          time: this.formatTime(Date.now() - 7200000),
          timestamp: Date.now() - 7200000
        },
        unreadCount: 0,
        isTop: false,
        muted: false,
        createTime: Date.now() - 86400000 * 20,
        updateTime: Date.now() - 7200000
      },
      {
        id: 'session_003',
        contactId: 'contact_003',
        lastMessage: {
          content: '[图片]',
          type: 'image',
          time: this.formatTime(Date.now() - 86400000),
          timestamp: Date.now() - 86400000
        },
        unreadCount: 1,
        isTop: false,
        muted: false,
        createTime: Date.now() - 86400000 * 10,
        updateTime: Date.now() - 86400000
      },
      {
        id: 'session_004',
        contactId: 'contact_004',
        lastMessage: {
          content: '[语音]',
          type: 'voice',
          duration: 15,
          time: this.formatTime(Date.now() - 172800000),
          timestamp: Date.now() - 172800000
        },
        unreadCount: 0,
        isTop: false,
        muted: true,
        createTime: Date.now() - 86400000 * 5,
        updateTime: Date.now() - 172800000
      }
    ]
  }
  
  // 获取消息数据
  getMessages() {
    return {
      'session_001': [
        {
          id: 'msg_001',
          senderId: 'user_demo_001',
          receiverId: 'contact_001',
          content: '你好，最近怎么样？',
          type: 'text',
          time: this.formatTime(Date.now() - 7200000),
          timestamp: Date.now() - 7200000,
          status: 'sent'
        },
        {
          id: 'msg_002',
          senderId: 'contact_001',
          receiverId: 'user_demo_001',
          content: '挺好的，正在忙项目',
          type: 'text',
          time: this.formatTime(Date.now() - 6000000),
          timestamp: Date.now() - 6000000,
          status: 'sent'
        },
        {
          id: 'msg_003',
          senderId: 'user_demo_001',
          receiverId: 'contact_001',
          content: '辛苦了，记得休息',
          type: 'text',
          time: this.formatTime(Date.now() - 4800000),
          timestamp: Date.now() - 4800000,
          status: 'sent'
        },
        {
          id: 'msg_004',
          senderId: 'contact_001',
          receiverId: 'user_demo_001',
          content: '谢谢，明天见！',
          type: 'text',
          time: this.formatTime(Date.now() - 3600000),
          timestamp: Date.now() - 3600000,
          status: 'sent'
        }
      ],
      'session_002': [
        {
          id: 'msg_005',
          senderId: 'contact_002',
          receiverId: 'user_demo_001',
          content: '文件已发送',
          type: 'file',
          fileName: '项目文档.pdf',
          fileSize: '2.5MB',
          time: this.formatTime(Date.now() - 10800000),
          timestamp: Date.now() - 10800000,
          status: 'sent'
        },
        {
          id: 'msg_006',
          senderId: 'user_demo_001',
          receiverId: 'contact_002',
          content: '收到，谢谢！',
          type: 'text',
          time: this.formatTime(Date.now() - 7200000),
          timestamp: Date.now() - 7200000,
          status: 'sent'
        }
      ],
      'session_003': [
        {
          id: 'msg_007',
          senderId: 'contact_003',
          receiverId: 'user_demo_001',
          content: '/static/images/demo.jpg',
          type: 'image',
          time: this.formatTime(Date.now() - 86400000),
          timestamp: Date.now() - 86400000,
          status: 'sent'
        }
      ],
      'session_004': [
        {
          id: 'msg_008',
          senderId: 'contact_004',
          receiverId: 'user_demo_001',
          content: '/static/voices/demo.mp3',
          type: 'voice',
          duration: 15,
          time: this.formatTime(Date.now() - 172800000),
          timestamp: Date.now() - 172800000,
          status: 'sent'
        }
      ]
    }
  }
  
  // 获取联系人列表
  getContacts() {
    return [
      {
        id: 'contact_001',
        avatar: '/static/avatars/contact1.jpg',
        nickname: '张三',
        signature: '热爱生活，积极向上',
        isOnline: true,
        isStar: true,
        level: 8,
        tags: ['同事', '游戏好友'],
        gender: '男',
        region: '北京',
        phone: '138****8000',
        email: 'zhangsan@example.com',
        lastActive: '刚刚',
        remark: '同事张三',
        createTime: '2023-01-15',
        birthday: '1990-05-20',
        isBlocked: false
      },
      {
        id: 'contact_002',
        avatar: '/static/avatars/contact2.jpg',
        nickname: '李四',
        signature: '每天都要进步一点点',
        isOnline: false,
        isStar: false,
        level: 5,
        tags: ['同学'],
        gender: '女',
        region: '上海',
        phone: '139****9000',
        email: 'lisi@example.com',
        lastActive: '2小时前',
        remark: '大学同学',
        createTime: '2023-02-20',
        birthday: '1992-08-15',
        isBlocked: false
      },
      {
        id: 'contact_003',
        avatar: '/static/avatars/contact3.jpg',
        nickname: '王五',
        signature: '技术改变世界',
        isOnline: true,
        isStar: true,
        level: 12,
        tags: ['技术大佬', '同事'],
        gender: '男',
        region: '深圳',
        phone: '137****7000',
        email: 'wangwu@example.com',
        lastActive: '在线',
        remark: '技术总监',
        createTime: '2022-12-10',
        birthday: '1988-03-10',
        isBlocked: false
      }
    ]
  }
  
  // 获取好友请求
  getFriendRequests() {
    return [
      {
        id: 'req_001',
        userId: 'contact_004',
        avatar: '/static/avatars/contact4.jpg',
        nickname: '赵六',
        signature: '很高兴认识你',
        message: '你好，我是通过群聊认识你的，想加个好友',
        source: '群聊:技术交流',
        status: 'pending',
        time: '2024-01-20T10:30:00Z',
        timestamp: Date.now() - 3600000
      },
      {
        id: 'req_002',
        userId: 'contact_005',
        avatar: '/static/avatars/contact5.jpg',
        nickname: '钱七',
        signature: '一起学习进步',
        message: '看了你的技术分享，想和你交流学习',
        source: '扫一扫',
        status: 'pending',
        time: '2024-01-19T14:20:00Z',
        timestamp: Date.now() - 7200000
      }
    ]
  }
  
  // 获取设置数据
  getSettings() {
    return {
      theme: 'auto',
      language: 'zh-CN',
      notification: {
        message: true,
        friendRequest: true,
        system: false,
        sound: true,
        vibrate: true
      },
      privacy: {
        onlineStatus: true,
        lastSeen: true,
        readReceipt: true
      },
      chat: {
        autoPlayVoice: false,
        downloadImage: true,
        showSticker: true,
        fontSize: 16
      }
    }
  }
  
  // 获取通知数据
  getNotifications() {
    return [
      {
        id: 'notif_001',
        type: 'message',
        title: '新消息',
        content: '张三: 你好，最近怎么样？',
        data: { sessionId: 'session_001' },
        isRead: false,
        createTime: Date.now() - 1800000
      },
      {
        id: 'notif_002',
        type: 'friend_request',
        title: '好友请求',
        content: '赵六 请求添加您为好友',
        data: { requestId: 'req_001' },
        isRead: true,
        createTime: Date.now() - 3600000
      }
    ]
  }
  
  // 格式化时间
  formatTime(timestamp) {
    const now = Date.now()
    const diff = now - timestamp
    const date = new Date(timestamp)
    
    if (diff < 60000) {
      return '刚刚'
    } else if (diff < 3600000) {
      return Math.floor(diff / 60000) + '分钟前'
    } else if (diff < 86400000) {
      return Math.floor(diff / 3600000) + '小时前'
    } else if (diff < 86400000 * 7) {
      return Math.floor(diff / 86400000) + '天前'
    } else {
      return date.toLocaleDateString('zh-CN')
    }
  }
  
  // 获取数据
  getData(key) {
    if (!this.initialized) {
      console.warn('Mock数据未初始化，请先调用 initialize()')
      return null
    }
    
    return this.data[key] || null
  }
  
  // 更新数据
  updateData(key, value) {
    if (!this.initialized) {
      console.warn('Mock数据未初始化，请先调用 initialize()')
      return false
    }
    
    this.data[key] = value
    return true
  }
  
  // 重置数据
  reset() {
    this.data = {}
    this.initialized = false
    this.cache.clear()
    console.log('Mock数据已重置')
  }
  
  // 导出数据
  export() {
    if (!this.initialized) {
      console.warn('Mock数据未初始化')
      return null
    }
    
    return JSON.stringify(this.data, null, 2)
  }
  
  // 导入数据
  import(jsonData) {
    try {
      this.data = JSON.parse(jsonData)
      this.initialized = true
      console.log('Mock数据导入成功')
      return true
    } catch (error) {
      console.error('Mock数据导入失败:', error)
      return false
    }
  }
}

// 创建全局实例
export const mockDataManager = new MockDataManager()

// 导出便捷函数
export async function initMockData() {
  return await mockDataManager.initialize()
}

export function getMockData(key) {
  return mockDataManager.getData(key)
}

export function updateMockData(key, value) {
  return mockDataManager.updateData(key, value)
}

export function resetMockData() {
  mockDataManager.reset()
}

export default mockDataManager