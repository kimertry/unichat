// utils/media.js - 媒体处理工具
export const mediaUtils = {
  // 录音管理
  recorder: {
    isRecording: false,
    startTime: 0,
    timer: null,
    tempFilePath: '',
    
    // 开始录音
    async start() {
      try {
        // 检查权限
        const hasPermission = await this.checkPermission()
        if (!hasPermission) {
          throw new Error('没有麦克风权限')
        }
        
        const recorderManager = uni.getRecorderManager()
        
        return new Promise((resolve, reject) => {
          recorderManager.onStart(() => {
            this.isRecording = true
            this.startTime = Date.now()
            
            // 开始计时
            this.timer = setInterval(() => {
              const duration = Math.floor((Date.now() - this.startTime) / 1000)
              // 可以在这里更新UI显示录音时长
            }, 100)
            
            resolve()
          })
          
          recorderManager.onStop((res) => {
            this.isRecording = false
            if (this.timer) {
              clearInterval(this.timer)
              this.timer = null
            }
            
            this.tempFilePath = res.tempFilePath
            resolve({
              tempFilePath: res.tempFilePath,
              duration: res.duration,
              fileSize: res.fileSize
            })
          })
          
          recorderManager.onError((err) => {
            this.isRecording = false
            if (this.timer) {
              clearInterval(this.timer)
              this.timer = null
            }
            reject(err)
          })
          
          // 开始录音
          recorderManager.start({
            duration: 60000, // 最长60秒
            sampleRate: 44100,
            numberOfChannels: 1,
            encodeBitRate: 192000,
            format: 'mp3'
          })
        })
      } catch (error) {
        console.error('开始录音失败:', error)
        throw error
      }
    },
    
    // 停止录音
    async stop() {
      if (!this.isRecording) {
        return Promise.reject(new Error('没有在录音'))
      }
      
      const recorderManager = uni.getRecorderManager()
      recorderManager.stop()
      
      return new Promise((resolve) => {
        recorderManager.onStop((res) => {
          resolve(res)
        })
      })
    },
    
    // 取消录音
    cancel() {
      if (this.isRecording) {
        const recorderManager = uni.getRecorderManager()
        recorderManager.stop()
        this.isRecording = false
        if (this.timer) {
          clearInterval(this.timer)
          this.timer = null
        }
      }
    },
    
    // 检查权限
    async checkPermission() {
      return new Promise((resolve) => {
        // #ifdef APP-PLUS
        uni.getRecorderManager().authorize(() => {
          resolve(true)
        }, () => {
          resolve(false)
        })
        // #endif
        
        // #ifndef APP-PLUS
        resolve(true) // H5和小程序在调用时会自动请求权限
        // #endif
      })
    }
  },
  
  // 音频播放管理
  player: {
    currentAudio: null,
    isPlaying: false,
    currentMessageId: null,
    
    // 播放音频
    async play(audioPath, messageId) {
      try {
        // 停止当前播放
        if (this.currentAudio && this.isPlaying) {
          await this.stop()
        }
        
        const innerAudioContext = uni.createInnerAudioContext()
        this.currentAudio = innerAudioContext
        this.currentMessageId = messageId
        
        return new Promise((resolve, reject) => {
          innerAudioContext.src = audioPath
          
          innerAudioContext.onPlay(() => {
            this.isPlaying = true
            resolve()
          })
          
          innerAudioContext.onEnded(() => {
            this.isPlaying = false
            this.currentAudio = null
            this.currentMessageId = null
          })
          
          innerAudioContext.onError((err) => {
            this.isPlaying = false
            this.currentAudio = null
            this.currentMessageId = null
            reject(err)
          })
          
          innerAudioContext.play()
        })
      } catch (error) {
        console.error('播放音频失败:', error)
        throw error
      }
    },
    
    // 停止播放
    async stop() {
      if (this.currentAudio) {
        this.currentAudio.stop()
        this.currentAudio = null
        this.isPlaying = false
        this.currentMessageId = null
      }
    },
    
    // 暂停播放
    pause() {
      if (this.currentAudio && this.isPlaying) {
        this.currentAudio.pause()
        this.isPlaying = false
      }
    },
    
    // 恢复播放
    resume() {
      if (this.currentAudio && !this.isPlaying) {
        this.currentAudio.play()
        this.isPlaying = true
      }
    }
  },
  
  // 图片处理
  image: {
    // 压缩图片
    async compress(imagePath, quality = 0.8) {
      return new Promise((resolve, reject) => {
        uni.compressImage({
          src: imagePath,
          quality: quality,
          success: (res) => {
            resolve(res.tempFilePath)
          },
          fail: (err) => {
            reject(err)
          }
        })
      })
    },
    
    // 获取图片信息
    async getInfo(imagePath) {
      return new Promise((resolve, reject) => {
        uni.getImageInfo({
          src: imagePath,
          success: (res) => {
            resolve(res)
          },
          fail: (err) => {
            reject(err)
          }
        })
      })
    }
  },
  
  // 文件处理
  file: {
    // 选择文件
    async chooseFile(count = 1) {
      return new Promise((resolve, reject) => {
        uni.chooseFile({
          count: count,
          type: 'all',
          success: (res) => {
            resolve(res.tempFiles)
          },
          fail: (err) => {
            reject(err)
          }
        })
      })
    },
    
    // 上传文件
    async upload(filePath, url, formData = {}) {
      return new Promise((resolve, reject) => {
        uni.uploadFile({
          url: url,
          filePath: filePath,
          name: 'file',
          formData: formData,
          success: (res) => {
            try {
              const data = JSON.parse(res.data)
              resolve(data)
            } catch (e) {
              resolve(res.data)
            }
          },
          fail: (err) => {
            reject(err)
          }
        })
      })
    },
    
    // 下载文件
    async download(url) {
      return new Promise((resolve, reject) => {
        uni.downloadFile({
          url: url,
          success: (res) => {
            resolve(res.tempFilePath)
          },
          fail: (err) => {
            reject(err)
          }
        })
      })
    }
  }
}