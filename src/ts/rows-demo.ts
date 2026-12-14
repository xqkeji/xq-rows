// 演示页专用：把隐藏域里的行 JSON 与表单提交内容显示出来，控件本身不依赖这些代码。
const panel = document.querySelector('#rows-json')
const show = (title: string, body: string): void => {
  if (panel) {
    panel.textContent = title + '\n' + body
  }
}

const dump = (): string => {
  const out: Record<string, unknown> = {}
  for (const box of document.querySelectorAll('.xq-rows')) {
    const input = box.querySelector<HTMLInputElement>('input[type=hidden]')
    if (input && input.name) {
      out[input.name] = input.value === '' ? [] : JSON.parse(input.value)
    }
  }
  return JSON.stringify(out, null, 2)
}

// 控件的写入发生在 document 冒泡阶段，挂到 window 上即可在其之后读到新值
window.addEventListener('click', () => show('隐藏域内容', dump()))

const form = document.querySelector('#dept-form')
if (form instanceof HTMLFormElement) {
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const data = new FormData(form)
    const rows = data.get('leader')
    show('提交内容（服务端会收到的字段）', JSON.stringify({
      name: data.get('name') ?? '',
      leader: rows === '' || rows === null ? '' : JSON.parse(String(rows)),
    }, null, 2))
  })
}
