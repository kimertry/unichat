// utils/virtualList.js - 优化版本
import { platform } from './platform'

export class VirtualList {
    constructor(options) {
      this.container = options.container
      this.itemHeight = options.itemHeight || 60
      this.visibleCount = options.visibleCount || 10
      this.data = options.data || []
      this.renderItem = options.renderItem
      this.overscan = options.overscan || 5 // 预渲染项目数
      
      // 性能优化
      this.startIndex = 0
      this.endIndex = this.visibleCount
      this.offsetY = 0
      this.lastScrollTop = 0
      this.scrollTicking = false
      this.resizeObserver = null
      
      // 缓存
      this.itemHeights = new Map()
      this.totalHeight = 0
      
      this.init()
    }
    
    init() {
      this.calculateTotalHeight()
      this.bindEvents()
      this.render()
      
      // 监听容器大小变化
      if (platform.hasResizeObserver) {
        this.resizeObserver = new ResizeObserver(this.handleResize.bind(this))
        this.resizeObserver.observe(this.container)
      }
    }
    
    bindEvents() {
      // 使用平台检测的事件监听
      platform.addEventListener(this.container, 'scroll', this.handleScroll.bind(this), { passive: true })
      platform.addEventListener(this.container, 'resize', this.handleResize.bind(this))
    }
    
    unbindEvents() {
      // 使用平台检测移除事件监听
      platform.removeEventListener(this.container, 'scroll', this.handleScroll.bind(this))
      platform.removeEventListener(this.container, 'resize', this.handleResize.bind(this))
      
      if (this.resizeObserver) {
        this.resizeObserver.disconnect()
      }
    }
    
    handleScroll(event) {
      if (this.scrollTicking) return
      
      this.scrollTicking = true
      
      // 使用平台检测的动画帧
      const tickFn = () => {
        // 使用平台检测获取滚动位置
        const scrollPos = platform.getScrollPosition(this.container)
        const scrollTop = scrollPos.top
        
        // 使用平台检测获取容器尺寸
        const size = platform.getElementSize(this.container)
        const containerHeight = size.height || 600 // 默认值
        
        // 计算可见范围
        const startIndex = Math.max(0, Math.floor(scrollTop / this.itemHeight) - this.overscan)
        const visibleCount = Math.ceil(containerHeight / this.itemHeight)
        const endIndex = Math.min(
          this.data.length,
          startIndex + visibleCount + this.overscan * 2
        )
        
        this.startIndex = startIndex
        this.endIndex = endIndex
        this.offsetY = startIndex * this.itemHeight
        
        this.render()
        this.scrollTicking = false
        this.lastScrollTop = scrollTop
      }
      
      // 使用平台检测的动画帧
      platform.requestAnimationFrame(tickFn)
    }
    
    handleResize() {
      let containerHeight
      
      // 使用平台检测获取容器尺寸
      const size = platform.getElementSize(this.container)
      const containerHeight = size.height || 600 // 默认值
      
      this.visibleCount = Math.ceil(containerHeight / this.itemHeight)
      this.render()
    }
    
    calculateTotalHeight() {
      this.totalHeight = this.data.length * this.itemHeight
    }
    
    render() {
      const visibleData = this.data.slice(this.startIndex, this.endIndex)
      
      if (this.renderItem) {
        this.renderItem({
          data: visibleData,
          offsetY: this.offsetY,
          totalHeight: this.totalHeight,
          startIndex: this.startIndex,
          endIndex: this.endIndex
        })
      }
    }
    
    // 更新数据
    updateData(newData) {
      this.data = newData
      this.calculateTotalHeight()
      this.render()
    }
    
    // 添加数据项
    addItem(item) {
      this.data.push(item)
      this.calculateTotalHeight()
      this.render()
    }
    
    // 删除数据项
    removeItem(index) {
      if (index >= 0 && index < this.data.length) {
        this.data.splice(index, 1)
        this.calculateTotalHeight()
        this.render()
      }
    }
    
    // 滚动到指定项
    scrollToItem(index) {
      if (index >= 0 && index < this.data.length) {
        const scrollTop = index * this.itemHeight
        
        // 使用平台检测设置滚动位置
        platform.setScrollPosition(this.container, scrollTop, 0, true)
      }
    }
    
    // 滚动到顶部
    scrollToTop() {
      platform.setScrollPosition(this.container, 0, 0, true)
    }
    
    // 滚动到底部
    scrollToBottom() {
      const size = platform.getElementSize(this.container)
      const containerHeight = size.height || 600
      const scrollTop = this.totalHeight - containerHeight
      
      platform.setScrollPosition(this.container, Math.max(0, scrollTop), 0, true)
    }
    
    // 获取当前可见项信息
    getVisibleRange() {
      return {
        start: this.startIndex,
        end: this.endIndex,
        offsetY: this.offsetY
      }
    }
    
    // 销毁实例
    destroy() {
      this.unbindEvents()
      this.data = []
      this.itemHeights.clear()
    }
  }

// 动态高度虚拟列表
export class DynamicVirtualList extends VirtualList {
    constructor(options) {
      super(options)
      this.estimatedItemHeight = options.estimatedItemHeight || 60
      this.itemPositions = [] // 每个项目的位置信息
      this.lastMeasuredIndex = -1
      
      this.init()
    }
    
    init() {
      this.initItemPositions()
      super.init()
    }
    
    initItemPositions() {
      this.itemPositions = []
      let offset = 0
      
      for (let i = 0; i < this.data.length; i++) {
        this.itemPositions.push({
          index: i,
          offset,
          size: this.getItemSize(i)
        })
        offset += this.getItemSize(i)
      }
      
      this.totalHeight = offset
    }
    
    getItemSize(index) {
      if (this.itemHeights.has(index)) {
        return this.itemHeights.get(index)
      }
      return this.estimatedItemHeight
    }
    
    updateItemSize(index, size) {
      this.itemHeights.set(index, size)
      
      // 更新后续项目的位置
      let delta = size - this.itemPositions[index].size
      this.itemPositions[index].size = size
      
      for (let i = index + 1; i < this.itemPositions.length; i++) {
        this.itemPositions[i].offset += delta
      }
      
      this.totalHeight += delta
    }
    
    findNearestItemIndex(scrollTop) {
      let start = 0
      let end = this.itemPositions.length - 1
      
      while (start <= end) {
        const middle = Math.floor((start + end) / 2)
        const offset = this.itemPositions[middle].offset
        
        if (offset < scrollTop) {
          start = middle + 1
        } else {
          end = middle - 1
        }
      }
      
      return Math.max(0, start - 1)
    }
    
    handleScroll() {
      if (this.scrollTicking) return
      
      this.scrollTicking = true
      
      requestAnimationFrame(() => {
        const scrollTop = this.container.scrollTop
        const containerHeight = this.container.clientHeight
        
        // 找到最近的索引
        const startIndex = Math.max(0, this.findNearestItemIndex(scrollTop) - this.overscan)
        const endIndex = Math.min(
          this.data.length - 1,
          startIndex + Math.ceil(containerHeight / this.estimatedItemHeight) + this.overscan * 2
        )
        
        this.startIndex = startIndex
        this.endIndex = endIndex
        this.offsetY = this.itemPositions[startIndex]?.offset || 0
        
        this.render()
        this.scrollTicking = false
      })
    }
    
    render() {
      const visibleData = this.data.slice(this.startIndex, this.endIndex)
      
      if (this.renderItem) {
        this.renderItem({
          data: visibleData,
          offsetY: this.offsetY,
          totalHeight: this.totalHeight,
          startIndex: this.startIndex,
          endIndex: this.endIndex,
          itemPositions: this.itemPositions.slice(this.startIndex, this.endIndex)
        })
      }
    }
  }