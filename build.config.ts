import { defineBuildConfig } from 'unbuild'

export default defineBuildConfig({
  entries: ['src/ts/index'],
  externals: ['vite'],
  clean: true,
  declaration: true,
  // exports 里的 dist/css/*.* 由本条流水线后面的 sass / cleancss 步骤生成，
  // 而 clean: true 每轮都会先清空 dist，故 unbuild 的「文件缺失」检查不能当失败。
  failOnWarn: false,
  rollup: {
    emitCJS: true,
    inlineDependencies: true
  }
})
