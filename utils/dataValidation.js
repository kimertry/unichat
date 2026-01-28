// utils/dataValidation.js - 数据校验工具
export class DataValidator {
  // 验证用户数据
  static validateUser(userInfo) {
    const errors = []
    const warnings = []
    
    if (!userInfo.id || typeof userInfo.id !== 'string') {
      errors.push('用户ID不能为空且必须是字符串')
    }
    
    if (!userInfo.nickname || typeof userInfo.nickname !== 'string') {
      errors.push('用户昵称不能为空且必须是字符串')
    } else if (userInfo.nickname.length > 20) {
      warnings.push('用户昵称长度不应超过20个字符')
    }
    
    if (userInfo.avatar && typeof userInfo.avatar !== 'string') {
      errors.push('用户头像必须是字符串')
    }
    
    if (userInfo.level && (typeof userInfo.level !== 'number' || userInfo.level < 1 || userInfo.level > 100)) {
      warnings.push('用户等级应该是1-100之间的数字')
    }
    
    if (userInfo.exp && (typeof userInfo.exp !== 'number' || userInfo.exp < 0)) {
      warnings.push('用户经验值应该是非负数')
    }
    
    return { errors, warnings, valid: errors.length === 0 }
  }
  
  // 验证消息数据
  static validateMessage(message) {
    const errors = []
    const warnings = []
    
    if (!message.id || typeof message.id !== 'string') {
      errors.push('消息ID不能为空且必须是字符串')
    }
    
    if (!message.senderId || typeof message.senderId !== 'string') {
      errors.push('发送者ID不能为空且必须是字符串')
    }
    
    if (!message.type || !['text', 'image', 'voice', 'file', 'location'].includes(message.type)) {
      errors.push('消息类型必须是有效值')
    }
    
    if (message.type === 'text') {
      if (!message.content || typeof message.content !== 'string') {
        errors.push('文本消息内容不能为空且必须是字符串')
      } else if (message.content.length > 1000) {
        warnings.push('文本消息长度不应超过1000个字符')
      }
    }
    
    if (message.type === 'voice' && message.duration && (typeof message.duration !== 'number' || message.duration < 1 || message.duration > 60)) {
      warnings.push('语音消息时长应该是1-60秒之间的数字')
    }
    
    if (!message.status || !['sending', 'sent', 'delivered', 'read', 'failed'].includes(message.status)) {
      warnings.push('消息状态应该是有效值')
    }
    
    return { errors, warnings, valid: errors.length === 0 }
  }
  
  // 验证会话数据
  static validateSession(session) {
    const errors = []
    const warnings = []
    
    if (!session.id || typeof session.id !== 'string') {
      errors.push('会话ID不能为空且必须是字符串')
    }
    
    if (!session.contactId || typeof session.contactId !== 'string') {
      errors.push('联系人ID不能为空且必须是字符串')
    }
    
    if (!session.lastMessage) {
      errors.push('会话必须有最后一条消息')
    } else {
      const messageValidation = this.validateMessage(session.lastMessage)
      errors.push(...messageValidation.errors)
      warnings.push(...messageValidation.warnings)
    }
    
    if (session.unreadCount !== undefined && (typeof session.unreadCount !== 'number' || session.unreadCount < 0)) {
      warnings.push('未读消息数应该是非负数')
    }
    
    if (typeof session.isTop !== 'boolean') {
      warnings.push('会话置顶状态应该是布尔值')
    }
    
    return { errors, warnings, valid: errors.length === 0 }
  }
  
  // 验证联系人数据
  static validateContact(contact) {
    const errors = []
    const warnings = []
    
    if (!contact.id || typeof contact.id !== 'string') {
      errors.push('联系人ID不能为空且必须是字符串')
    }
    
    if (!contact.nickname || typeof contact.nickname !== 'string') {
      errors.push('联系人昵称不能为空且必须是字符串')
    } else if (contact.nickname.length > 20) {
      warnings.push('联系人昵称长度不应超过20个字符')
    }
    
    if (contact.avatar && typeof contact.avatar !== 'string') {
      errors.push('联系人头像必须是字符串')
    }
    
    if (contact.level && (typeof contact.level !== 'number' || contact.level < 1 || contact.level > 100)) {
      warnings.push('联系人等级应该是1-100之间的数字')
    }
    
    if (contact.phone && !/^1[3-9]\d{9}$/.test(contact.phone.replace(/\D/g, ''))) {
      warnings.push('手机号码格式可能不正确')
    }
    
    if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
      warnings.push('邮箱格式可能不正确')
    }
    
    if (typeof contact.isOnline !== 'boolean') {
      warnings.push('在线状态应该是布尔值')
    }
    
    if (typeof contact.isStar !== 'boolean') {
      warnings.push('星标状态应该是布尔值')
    }
    
    return { errors, warnings, valid: errors.length === 0 }
  }
  
  // 验证好友请求
  static validateFriendRequest(request) {
    const errors = []
    const warnings = []
    
    if (!request.id || typeof request.id !== 'string') {
      errors.push('好友请求ID不能为空且必须是字符串')
    }
    
    if (!request.userId || typeof request.userId !== 'string') {
      errors.push('请求者ID不能为空且必须是字符串')
    }
    
    if (!request.nickname || typeof request.nickname !== 'string') {
      errors.push('请求者昵称不能为空且必须是字符串')
    }
    
    if (!request.status || !['pending', 'accepted', 'rejected'].includes(request.status)) {
      errors.push('好友请求状态必须是有效值')
    }
    
    if (request.timestamp && typeof request.timestamp !== 'number') {
      warnings.push('时间戳应该是数字')
    }
    
    return { errors, warnings, valid: errors.length === 0 }
  }
  
  // 批量验证
  static validateBatch(dataArray, validator) {
    const results = []
    let totalErrors = 0
    let totalWarnings = 0
    
    dataArray.forEach((item, index) => {
      const result = validator(item)
      results.push({
        index,
        item,
        ...result
      })
      
      totalErrors += result.errors.length
      totalWarnings += result.warnings.length
    })
    
    return {
      results,
      summary: {
        total: dataArray.length,
        valid: results.filter(r => r.valid).length,
        errors: totalErrors,
        warnings: totalWarnings
      }
    }
  }
  
  // 验证整个数据集
  static validateDataset(dataset) {
    const summary = {
      user: { errors: 0, warnings: 0 },
      sessions: { errors: 0, warnings: 0 },
      messages: { errors: 0, warnings: 0 },
      contacts: { errors: 0, warnings: 0 },
      friendRequests: { errors: 0, warnings: 0 }
    }
    
    // 验证用户数据
    if (dataset.user) {
      const userResult = this.validateUser(dataset.user)
      summary.user.errors = userResult.errors.length
      summary.user.warnings = userResult.warnings.length
    }
    
    // 验证会话数据
    if (dataset.sessions) {
      const sessionResult = this.validateBatch(dataset.sessions, this.validateSession)
      summary.sessions.errors = sessionResult.summary.errors
      summary.sessions.warnings = sessionResult.summary.warnings
    }
    
    // 验证消息数据
    if (dataset.messages) {
      const allMessages = Object.values(dataset.messages).flat()
      const messageResult = this.validateBatch(allMessages, this.validateMessage)
      summary.messages.errors = messageResult.summary.errors
      summary.messages.warnings = messageResult.summary.warnings
    }
    
    // 验证联系人数据
    if (dataset.contacts) {
      const contactResult = this.validateBatch(dataset.contacts, this.validateContact)
      summary.contacts.errors = contactResult.summary.errors
      summary.contacts.warnings = contactResult.summary.warnings
    }
    
    // 验证好友请求数据
    if (dataset.friendRequests) {
      const requestResult = this.validateBatch(dataset.friendRequests, this.validateFriendRequest)
      summary.friendRequests.errors = requestResult.summary.errors
      summary.friendRequests.warnings = requestResult.summary.warnings
    }
    
    return {
      summary,
      totalErrors: Object.values(summary).reduce((sum, item) => sum + item.errors, 0),
      totalWarnings: Object.values(summary).reduce((sum, item) => sum + item.warnings, 0),
      isValid: Object.values(summary).reduce((sum, item) => sum + item.errors, 0) === 0
    }
  }
}

// 导出便捷函数
export function validateUser(userInfo) {
  return DataValidator.validateUser(userInfo)
}

export function validateMessage(message) {
  return DataValidator.validateMessage(message)
}

export function validateSession(session) {
  return DataValidator.validateSession(session)
}

export function validateContact(contact) {
  return DataValidator.validateContact(contact)
}

export function validateFriendRequest(request) {
  return DataValidator.validateFriendRequest(request)
}

export function validateDataset(dataset) {
  return DataValidator.validateDataset(dataset)
}

export default DataValidator