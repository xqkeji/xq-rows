import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import '@highlightjs/cdn-assets/styles/github-dark.min.css'
import * as xqUtil from 'xq-util'
import { bindRows } from './xq-rows'
import '../scss/style.scss'

// xq-util 提供 domReady；如当前版本无该导出则降级到原生 DOMContentLoaded
const ready = (cb: () => void): void => {
  if (typeof xqUtil.domReady === 'function') {
    xqUtil.domReady(cb)
  } else if (document.readyState !== 'loading') {
    cb()
  } else {
    document.addEventListener('DOMContentLoaded', cb)
  }
}

ready(() => {
  // Bootstrap 交互组件（如需要）已随 bootstrap 自动初始化
  // xq-rows：页面上没有 .xq-rows 容器时只是挂一个委托监听，不产生任何渲染
  bindRows()
  console.log('xq-rows prototype ready')
})
