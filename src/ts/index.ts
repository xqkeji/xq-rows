import { bindRows } from './xq-rows'

// esbuild 的 --bundle 默认产 IIFE，顶层 export 会被丢弃，
// 所以 <script src="dist/js/xq-rows.js"> 这种无打包器的用法只能从这里拿入口。
// @ts-expect-error
window.xqRows = bindRows

export { bindRows }
