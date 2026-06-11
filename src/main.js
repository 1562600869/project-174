/**
 * 主题切换逻辑
 *
 * 切换原理：
 *   1. 在 <html> 元素上设置 data-theme 属性（"light" 或 "dark"）
 *   2. CSS 通过 [data-theme="dark"] 选择器覆盖 :root 上的自定义属性
 *   3. 所有使用 var(--color-*) 的元素自动响应颜色变化
 *   4. 用户偏好存储在 localStorage 中，刷新后保持选择
 */

;(function () {
  'use strict'

  // -------- 常量 --------
  var STORAGE_KEY = 'theme-preference'
  var DARK  = 'dark'
  var LIGHT = 'light'

  // -------- DOM 引用 --------
  var html       = document.documentElement
  var toggleBtn  = null   // 延迟绑定，等 DOM 就绪
  var iconEl     = null
  var labelEl    = null

  // -------- 工具函数 --------

  /**
   * 读取用户偏好：
   *   1. 优先使用 localStorage 中的值
   *   2. 若无存储值，则使用 prefers-color-scheme 媒体查询
   *   3. 默认回退到 light
   */
  function getPreferred() {
    var stored = localStorage.getItem(STORAGE_KEY)
    if (stored === DARK || stored === LIGHT) return stored

    if (window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return DARK
    }
    return LIGHT
  }

  /**
   * 将主题应用到 <html> 元素
   */
  function applyTheme(theme) {
    html.setAttribute('data-theme', theme)
    localStorage.setItem(STORAGE_KEY, theme)
    updateToggleUI(theme)
  }

  /**
   * 更新切换按钮的文字和图标
   */
  function updateToggleUI(theme) {
    if (!iconEl || !labelEl) return
    if (theme === DARK) {
      iconEl.textContent  = '☀️'
      labelEl.textContent = '亮色模式'
    } else {
      iconEl.textContent  = '🌙'
      labelEl.textContent = '暗色模式'
    }
  }

  /**
   * 切换主题
   */
  function toggle() {
    var current = html.getAttribute('data-theme') || LIGHT
    applyTheme(current === DARK ? LIGHT : DARK)
  }

  // -------- 初始化 --------

  // 立即应用主题，避免闪烁（在 DOMContentLoaded 之前）
  applyTheme(getPreferred())

  document.addEventListener('DOMContentLoaded', function () {
    toggleBtn = document.getElementById('theme-toggle')
    if (toggleBtn) {
      iconEl  = toggleBtn.querySelector('.theme-toggle__icon')
      labelEl = toggleBtn.querySelector('.theme-toggle__label')
      toggleBtn.addEventListener('click', toggle)
      // 同步 UI 文字
      updateToggleUI(html.getAttribute('data-theme') || LIGHT)
    }

    // 监听系统主题变化（如果用户没有手动设置过）
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)')
        .addEventListener('change', function (e) {
          // 仅当用户本次会话未主动切换过时才跟随系统
          if (!localStorage.getItem(STORAGE_KEY)) {
            applyTheme(e.matches ? DARK : LIGHT)
          }
        })
    }
  })
})()
