// Mock API 拦截器
export function mockInterceptor(args) {
  const mockData = getMockData(args.url)

  return new Promise(resolve => {
    // 模拟网络延迟
    setTimeout(
      () => {
        resolve({
          data: mockData,
          statusCode: 200,
          header: {
            'content-type': 'application/json',
          },
        })
      },
      Math.random() * 300 + 100
    ) // 100-400ms 随机延迟
  })
}

function getMockData(url) {
  const mockRoutes = {
    '/mock/chat-sessions.json': [
      {
        id: 'session_001',
        contactId: 'contact_001',
        lastMessage: {
          content: '好的，明天见！',
          type: 'text',
          time: '14:30',
          timestamp: Date.now() - 3600000,
        },
        unreadCount: 3,
        isTop: true,
        muted: false,
      },
      {
        id: 'session_002',
        contactId: 'contact_002',
        lastMessage: {
          content: '收到，谢谢！',
          type: 'text',
          time: '12:15',
          timestamp: Date.now() - 7200000,
        },
        unreadCount: 0,
        isTop: false,
        muted: false,
      },
      {
        id: 'session_003',
        contactId: 'contact_003',
        lastMessage: {
          content: '[图片]',
          type: 'image',
          time: '昨天',
          timestamp: Date.now() - 86400000,
        },
        unreadCount: 1,
        isTop: false,
        muted: false,
      },
      {
        id: 'session_004',
        contactId: 'contact_004',
        lastMessage: {
          content: '[语音]',
          type: 'voice',
          duration: 15,
          time: '2天前',
          timestamp: Date.now() - 172800000,
        },
        unreadCount: 0,
        isTop: false,
        muted: true,
      },
    ],

    '/mock/messages/session_001.json': [
      {
        id: 'msg_001',
        senderId: 'user_001',
        content: '你好，最近怎么样？',
        type: 'text',
        time: '14:25',
        status: 'sent',
      },
      {
        id: 'msg_002',
        senderId: 'contact_001',
        content: '挺好的，正在忙项目',
        type: 'text',
        time: '14:26',
        status: 'sent',
      },
      {
        id: 'msg_003',
        senderId: 'user_001',
        content: '好的，明天见！',
        type: 'text',
        time: '14:30',
        status: 'sent',
      },
    ],

    '/mock/messages/session_002.json': [
      {
        id: 'msg_004',
        senderId: 'contact_002',
        content: '文件已发送',
        type: 'text',
        time: '12:10',
        status: 'sent',
      },
      {
        id: 'msg_005',
        senderId: 'user_001',
        content: '收到，谢谢！',
        type: 'text',
        time: '12:15',
        status: 'sent',
      },
    ],

    '/mock/messages/session_003.json': [
      {
        id: 'msg_006',
        senderId: 'contact_003',
        content: '/static/images/sample.jpg',
        type: 'image',
        time: '昨天',
        status: 'sent',
      },
    ],

    '/mock/contacts.json': {
      list: [
        {
          id: 'contact_001',
          avatar: '/static/avatars/avatar1.jpg',
          nickname: '张三',
          signature: '热爱生活，积极向上',
          isOnline: true,
          isStar: true,
          level: 8,
          tags: ['同事', '游戏好友'],
          gender: '男',
          region: '北京',
          phone: '13800138000',
          email: 'zhangsan@example.com',
          lastActive: '刚刚',
          remark: '同事张三',
          createTime: '2023-01-15',
          birthday: '1990-05-20',
        },
        {
          id: 'contact_002',
          avatar: '/static/avatars/avatar2.jpg',
          nickname: '李四',
          signature: '每天都要进步一点点',
          isOnline: false,
          isStar: false,
          level: 5,
          tags: ['同学'],
          gender: '女',
          region: '上海',
          phone: '13900139000',
          email: 'lisi@example.com',
          lastActive: '2小时前',
          remark: '大学同学',
          createTime: '2023-02-20',
          birthday: '1992-08-15',
        },
        {
          id: 'contact_003',
          avatar: '/static/avatars/avatar3.jpg',
          nickname: '王五',
          signature: '技术改变世界',
          isOnline: true,
          isStar: true,
          level: 12,
          tags: ['技术大佬', '同事'],
          gender: '男',
          region: '深圳',
          phone: '13700137000',
          email: 'wangwu@example.com',
          lastActive: '在线',
          remark: '技术总监',
          createTime: '2022-12-10',
          birthday: '1988-03-10',
        },
        {
          id: 'contact_004',
          avatar: '/static/avatars/avatar4.jpg',
          nickname: '赵六',
          signature: '很高兴认识你',
          isOnline: false,
          isStar: false,
          level: 3,
          tags: ['新朋友'],
          gender: '男',
          region: '广州',
          phone: '13600136000',
          email: 'zhaoliu@example.com',
          lastActive: '1天前',
          remark: '',
          createTime: '2023-10-05',
          birthday: '1995-11-25',
        },
        {
          id: 'contact_005',
          avatar: '/static/avatars/avatar5.jpg',
          nickname: '钱七',
          signature: '一起学习进步',
          isOnline: true,
          isStar: false,
          level: 6,
          tags: ['学习伙伴'],
          gender: '女',
          region: '杭州',
          phone: '13500135000',
          email: 'qianqi@example.com',
          lastActive: '30分钟前',
          remark: '学习小组',
          createTime: '2023-06-18',
          birthday: '1993-07-08',
        },
      ],
      hasMore: true,
      total: 156,
    },

    '/mock/friend-requests.json': [
      {
        id: 'req_001',
        userId: 'contact_004',
        avatar: '/static/avatars/avatar4.jpg',
        nickname: '赵六',
        signature: '很高兴认识你',
        message: '你好，我是通过群聊认识你的，想加个好友',
        source: '群聊:技术交流',
        status: 'pending',
        time: '2024-01-20T10:30:00Z',
        timestamp: Date.now() - 3600000,
      },
      {
        id: 'req_002',
        userId: 'contact_005',
        avatar: '/static/avatars/avatar5.jpg',
        nickname: '钱七',
        signature: '一起学习进步',
        message: '看了你的技术分享，想和你交流学习',
        source: '扫一扫',
        status: 'pending',
        time: '2024-01-19T14:20:00Z',
        timestamp: Date.now() - 7200000,
      },
      {
        id: 'req_003',
        userId: 'contact_006',
        avatar: '/static/avatars/avatar6.jpg',
        nickname: '孙八',
        signature: '',
        message: '',
        source: '手机号搜索',
        status: 'accepted',
        time: '2024-01-18T09:15:00Z',
        timestamp: Date.now() - 86400000,
      },
      {
        id: 'req_004',
        userId: 'contact_007',
        avatar: '/static/avatars/avatar7.jpg',
        nickname: '周九',
        signature: '新朋友，多多指教',
        message: '朋友推荐，认识一下',
        source: '朋友推荐',
        status: 'rejected',
        time: '2024-01-17T16:45:00Z',
        timestamp: Date.now() - 172800000,
      },
    ],

    '/mock/login': {
      token: 'mock_token_' + Date.now(),
      userInfo: {
        id: 'user_001',
        avatar: '/static/avatars/user.jpg',
        nickname: '当前用户',
        signature: '每天都要进步一点点',
        level: 12,
      },
    },

    '/mock/logout': {
      success: true,
      message: '退出成功',
    },

    '/mock/user/update': {
      success: true,
      message: '更新成功',
    },
  }

  // 处理动态路由参数
  for (const route in mockRoutes) {
    if (url.includes(route.replace('.json', ''))) {
      return mockRoutes[route]
    }
  }

  return null
}

function getMockData(url) {
  const mockRoutes = {
    '/mock/user/info': {
      id: 'user_demo_001',
      avatar: '/static/avatars/user.jpg',
      nickname: '演示用户',
      signature: '这是演示账号的签名',
      level: 8,
      exp: 2560,
      maxExp: 3000,
      gender: '未知',
      region: '未知',
      phone: '',
      email: '',
      createTime: '2023-01-01',
      updateTime: '2024-01-20',
      isOnline: true,
      lastActiveTime: Date.now(),
    },

    '/mock/user/update': {
      success: true,
      message: '更新成功',
    },

    '/mock/user/avatar': {
      success: true,
      url: '/static/avatars/user_updated.jpg',
    },

    '/mock/search/global': {
      contacts: [
        {
          id: 'search_contact_001',
          avatar: '/static/avatars/search1.jpg',
          nickname: '搜索结果1',
          signature: '通过搜索找到',
        },
      ],
      messages: [
        {
          id: 'search_msg_001',
          content: '包含关键词的消息内容',
          type: 'text',
          time: '1小时前',
          senderName: '发送者',
        },
      ],
      total: 2,
    },

    '/mock/settings/get': {
      theme: 'auto',
      language: 'zh-CN',
      notification: {
        message: true,
        friendRequest: true,
        system: false,
        sound: true,
        vibrate: true,
      },
      privacy: {
        onlineStatus: true,
        lastSeen: true,
        readReceipt: true,
      },
      chat: {
        autoPlayVoice: false,
        downloadImage: true,
        showSticker: true,
        fontSize: 16,
      },
    },

    '/mock/settings/update': {
      success: true,
      message: '设置保存成功',
    },

    '/mock/notifications': {
      list: [
        {
          id: 'notif_001',
          type: 'message',
          title: '新消息',
          content: '张三: 你好，最近怎么样？',
          data: { sessionId: 'session_001' },
          isRead: false,
          createTime: Date.now() - 1800000,
        },
        {
          id: 'notif_002',
          type: 'friend_request',
          title: '好友请求',
          content: '赵六 请求添加您为好友',
          data: { requestId: 'req_001' },
          isRead: true,
          createTime: Date.now() - 3600000,
        },
      ],
      total: 2,
      unreadCount: 1,
    },

    '/mock/upload/image': {
      success: true,
      fileId: 'file_img_001',
      url: '/static/uploaded/demo_image.jpg',
      name: 'demo_image.jpg',
      size: 102400,
      type: 'image/jpeg',
    },

    '/mock/upload/file': {
      success: true,
      fileId: 'file_doc_001',
      url: '/static/uploaded/demo_file.pdf',
      name: 'demo_file.pdf',
      size: 512000,
      type: 'application/pdf',
    },

    '/mock/upload/voice': {
      success: true,
      fileId: 'file_voice_001',
      url: '/static/uploaded/demo_voice.mp3',
      name: 'demo_voice.mp3',
      size: 25600,
      type: 'audio/mp3',
      duration: 15,
    },
  }

  for (const route in mockRoutes) {
    if (url === route) {
      return mockRoutes[route]
    }
  }

  return null
}
