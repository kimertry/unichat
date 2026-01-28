const mockData = {
  "/mock/sessions.json": [
    {
      id: "session_001",
      contact: {
        id: "contact_001",
        avatar: "/static/avatars/default.jpg",
        nickname: "张三",
        isOnline: true,
      },
      lastMessage: {
        content: "好的，明天见！",
        type: "text",
        time: "14:30",
        timestamp: Date.now() - 3600000,
      },
      unreadCount: 3,
      isTop: true,
    },
    {
      id: "session_002",
      contact: {
        id: "contact_002",
        avatar: "/static/avatars/default.jpg",
        nickname: "李四",
        isOnline: false,
      },
      lastMessage: {
        content: "收到文件了，谢谢！",
        type: "text",
        time: "12:15",
        timestamp: Date.now() - 7200000,
      },
      unreadCount: 0,
      isTop: false,
    },
    {
      id: "session_003",
      contact: {
        id: "contact_003",
        avatar: "/static/avatars/default.jpg",
        nickname: "王五",
        isOnline: true,
      },
      lastMessage: {
        content: "[图片]",
        type: "image",
        time: "昨天",
        timestamp: Date.now() - 86400000,
      },
      unreadCount: 1,
      isTop: false,
    },
    {
      id: "session_004",
      contact: {
        id: "contact_004",
        avatar: "/static/avatars/default.jpg",
        nickname: "赵六",
        isOnline: false,
      },
      lastMessage: {
        content: "[语音] 15秒",
        type: "voice",
        time: "2天前",
        timestamp: Date.now() - 172800000,
      },
      unreadCount: 0,
      isTop: false,
    },
  ],

  "/mock/contacts.json": [
    {
      id: "contact_001",
      avatar: "/static/avatars/default.jpg",
      nickname: "张三",
      signature: "热爱生活，积极向上",
      level: 8,
      isOnline: true,
      region: "北京",
      phone: "138****8000",
    },
    {
      id: "contact_002",
      avatar: "/static/avatars/default.jpg",
      nickname: "李四",
      signature: "每天进步一点点",
      level: 5,
      isOnline: false,
      region: "上海",
      phone: "139****9000",
    },
    {
      id: "contact_003",
      avatar: "/static/avatars/default.jpg",
      nickname: "王五",
      signature: "技术改变世界",
      level: 12,
      isOnline: true,
      region: "深圳",
      phone: "137****7000",
    },
    {
      id: "contact_004",
      avatar: "/static/avatars/default.jpg",
      nickname: "赵六",
      signature: "很高兴认识你",
      level: 3,
      isOnline: false,
      region: "广州",
      phone: "136****6000",
    },
  ],

  "/mock/friendRequests.json": [
    {
      id: "req_001",
      avatar: "/static/avatars/default.jpg",
      nickname: "钱七",
      signature: "一起学习进步",
      message: "我是通过群聊认识你的",
      source: "群聊：技术交流",
      status: "pending",
      timestamp: Date.now() - 3600000,
    },
    {
      id: "req_002",
      avatar: "/static/avatars/default.jpg",
      nickname: "孙八",
      signature: "新朋友，多多指教",
      message: "朋友推荐加你",
      source: "朋友推荐",
      status: "pending",
      timestamp: Date.now() - 7200000,
    },
  ],

  messages: {
    session_001: [
      {
        id: "msg_001",
        senderId: "user_001",
        content: "你好，最近怎么样？",
        type: "text",
        time: "14:25",
        timestamp: Date.now() - 7200000,
      },
      {
        id: "msg_002",
        senderId: "contact_001",
        content: "挺好的，在忙项目",
        type: "text",
        time: "14:26",
        timestamp: Date.now() - 6000000,
      },
      {
        id: "msg_003",
        senderId: "user_001",
        content: "辛苦了，注意休息",
        type: "text",
        time: "14:28",
        timestamp: Date.now() - 4800000,
      },
      {
        id: "msg_004",
        senderId: "contact_001",
        content: "好的，明天见！",
        type: "text",
        time: "14:30",
        timestamp: Date.now() - 3600000,
      },
    ],
    session_002: [
      {
        id: "msg_005",
        senderId: "contact_002",
        content: "文件已发送，请查收",
        type: "text",
        time: "12:10",
        timestamp: Date.now() - 10800000,
      },
      {
        id: "msg_006",
        senderId: "user_001",
        content: "收到，谢谢！",
        type: "text",
        time: "12:15",
        timestamp: Date.now() - 7200000,
      },
    ],
    session_003: [
      {
        id: "msg_007",
        senderId: "contact_003",
        content: "/static/images/demo.jpg",
        type: "image",
        time: "昨天",
        timestamp: Date.now() - 86400000,
      },
    ],
  },
};

export function mockInterceptor(args) {
  const url = args.url;

  if (url === "/mock/sessions.json") {
    return mockData["/mock/sessions.json"];
  }

  if (url === "/mock/contacts.json") {
    return mockData["/mock/contacts.json"];
  }

  if (url === "/mock/friendRequests.json") {
    return mockData["/mock/friendRequests.json"];
  }

  if (url.includes("/mock/messages/")) {
    const sessionId = url.split("/")[3]?.replace(".json", "");
    return mockData.messages[sessionId] || [];
  }

  return null;
}
