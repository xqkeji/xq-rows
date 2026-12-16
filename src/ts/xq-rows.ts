import xqConfirm from "xq-confirm"
import sortable from "xq-html5sortable"

// Bootstrap 5.3 没有 cursor 工具类，手柄手势只能内联，避免本包为一条样式产出 CSS 文件。
const GRIP = '<span class="xq-rows-grip text-muted me-2" draggable="true" title="拖动排序" style="cursor:move">&#8801;</span>'

interface RowItem {
    [key: string]: string
}

interface RowTexts {
    add: string
    edit: string
    rowEdit: string
    del: string
    none: string
}

interface RowDict {
    [value: string]: string
}

const DEFAULT_TEXTS: RowTexts = {
    add: '添加',
    edit: '编辑',
    rowEdit: '编辑',
    del: '删除',
    none: '暂无数据'
}

const HTML_ESCAPES: { [ch: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;'
}

const escapeText = (value: unknown): string => {
    return String(value).replace(/[&<>"]/g, (ch: string): string => HTML_ESCAPES[ch])
}

const inputOf = (box: Element): HTMLInputElement | null => {
    return box.querySelector('input[type=hidden]')
}

const textsOf = (box: Element): RowTexts => {
    let texts: Partial<RowTexts> = {}
    try {
        texts = JSON.parse(inputOf(box)?.getAttribute('data-rows') || '{}')
    } catch (err) {
        texts = {}
    }
    return Object.assign({}, DEFAULT_TEXTS, texts)
}

const fieldsOf = (box: Element): string[] => {
    const out: string[] = []
    const heads = box.querySelectorAll('thead th[field]')
    for (const head of heads) {
        const field = head.getAttribute('field')
        if (field) {
            out.push(field)
        }
    }
    return out
}

const dictsOf = (box: Element): { [field: string]: RowDict } => {
    const out: { [field: string]: RowDict } = {}
    const selects = box.querySelectorAll('.xq-rows-proto select[data-key]')
    for (const select of selects) {
        const key = select.getAttribute('data-key')
        if (!key) {
            continue
        }
        const map: RowDict = {}
        if (select instanceof HTMLSelectElement) {
            for (const option of select.options) {
                if (option.value !== '') {
                    map[option.value] = option.text
                }
            }
        }
        out[key] = map
    }
    return out
}

const readRows = (box: Element): RowItem[] => {
    const raw = inputOf(box)?.value || ''
    if (raw === '') {
        return []
    }
    try {
        return JSON.parse(raw) || []
    } catch (err) {
        return []
    }
}

const sortEnabled = (box: Element): boolean => {
    return box.classList.contains('xq-rows-sort')
}

const drawRows = (box: Element): void => {
    const body = box.querySelector('.xq-rows-body')
    if (!body) {
        return
    }
    const fields = fieldsOf(box)
    const dicts = dictsOf(box)
    const names = textsOf(box)
    const rows = readRows(box)
    const grip = sortEnabled(box) ? GRIP : ''
    let html = ''
    for (let i = 0; i < rows.length; i++) {
        const row = rows[i]
        html += '<tr data-i="' + String(i) + '">'
        for (const field of fields) {
            const value = row[field] === undefined ? '' : String(row[field])
            const label = dicts[field] && dicts[field][value] ? dicts[field][value] : (row[field + '_text'] || value)
            html += '<td>' + escapeText(label) + '</td>'
        }
        html += '<td>' + grip + '<a href="javascript:;" class="xq-rows-edit me-2">' + escapeText(names.rowEdit) + '</a>'
        html += '<a href="javascript:;" class="xq-rows-del text-danger">' + escapeText(names.del) + '</a></td>'
        html += '</tr>'
    }
    if (rows.length === 0) {
        html = '<tr><td colspan="' + String(fields.length + 1) + '" class="text-secondary">' + escapeText(names.none) + '</td></tr>'
    }
    body.innerHTML = html
}

const writeRows = (box: Element, rows: RowItem[]): void => {
    const input = inputOf(box)
    if (input) {
        input.value = rows.length ? JSON.stringify(rows) : ''
    }
    drawRows(box)
}

const onSortUpdate = (box: Element): void => {
    const body = box.querySelector('.xq-rows-body')
    if (!body) {
        return
    }
    const rows = readRows(box)
    const next: RowItem[] = []
    const trs = body.querySelectorAll('tr[data-i]')
    for (const tr of trs) {
        const at = Number(tr.getAttribute('data-i'))
        if (rows[at] !== undefined) {
            next.push(rows[at])
        }
    }
    // 行数对不上说明隐藏域在拖动之后又被改过，重绘回隐藏域的顺序，而不是把丢掉的行写回去
    if (next.length !== rows.length) {
        drawRows(box)
        return
    }
    const input = inputOf(box)
    if (input) {
        input.value = next.length ? JSON.stringify(next) : ''
    }
    // 库已经把节点挪到位，这里只重编号；再走 drawRows 等于把刚拖完的行整体替换一遍
    trs.forEach((tr: Element, i: number): void => {
        tr.setAttribute('data-i', String(i))
    })
}

const bindSort = (box: Element): void => {
    const body = box.querySelector('.xq-rows-body')
    if (!body) {
        return
    }
    // 库把 dragover/dragenter 同时绑在初始化时的行和容器上；drawRows 重绘出的新行靠冒泡到容器仍被处理（实测），
    // 而 dragstart/drop 本来就是容器级 + 拖动时按 items 现查节点，所以重绘后不需要重新初始化。
    sortable(body, {
        items: 'tr[data-i]',
        handle: '.xq-rows-grip',
        placeholder: '<tr><td class="table-light" colspan="' + String(fieldsOf(box).length + 1) + '">&nbsp;</td></tr>'
    })
    body.addEventListener('sortupdate', (): void => {
        onSortUpdate(box)
    })
}

const prototypeOf = (box: Element): string => {
    const proto = box.querySelector('.xq-rows-proto')
    return proto ? proto.innerHTML.replace(/ disabled(=("[^"]*")|='[^']*')?/g, '') : ''
}

const pickedOf = (el: Element): { value: string; text: string } => {
    if (el instanceof HTMLSelectElement) {
        const option = el.options[el.selectedIndex]
        return { value: option ? option.value : '', text: option ? option.text : '' }
    }
    const value = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value : ''
    return { value: value, text: value }
}

const openModal = (box: Element, index: number | null): void => {
    if (document.querySelector('#xq-bs-modal.show')) {
        return
    }
    const rows = readRows(box)
    const row = index === null ? {} : rows[index]
    const editing = index !== null
    const names = textsOf(box)
    let modal: Element | null = null
    xqConfirm({
        title: editing ? names.edit : names.add,
        type: 'confirm',
        content: prototypeOf(box),
        confirm: () => {
            if (!modal) {
                return
            }
            const inputs = modal.querySelectorAll('[data-key]')
            const next: RowItem = {}
            for (const el of inputs) {
                const key = el.getAttribute('data-key')
                if (key) {
                    const picked = pickedOf(el)
                    next[key] = picked.value
                    next[key + '_text'] = picked.text
                }
            }
            const first = fieldsOf(box)[0]
            if (first && next[first] === '') {
                return
            }
            const all = readRows(box)
            if (editing && index !== null) {
                all[index] = next
            } else {
                if (first) {
                    for (let j = 0; j < all.length; j++) {
                        if (all[j][first] === next[first]) {
                            all[j] = next
                            writeRows(box, all)
                            return
                        }
                    }
                }
                all.push(next)
            }
            writeRows(box, all)
        }
    })
    // 必须在打开的当下就抓住节点引用：xqConfirm 的模板没有 fade，bootstrap 的 hide()
    // 会在同一帧同步派发 hidden.bs.modal 并 remove 掉 #xq-bs-modal，回调里再查 document 已是 null。
    // 取带 show 的那个而不是 getElementById：同 id 节点可能因叠开而残留，id 查询只认文档序第一个。
    modal = document.querySelector('#xq-bs-modal.show')
    if (editing && modal && row) {
        const fills = modal.querySelectorAll('[data-key]')
        for (const el of fills) {
            const key = el.getAttribute('data-key')
            if (key && row[key] !== undefined && (el instanceof HTMLSelectElement || el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
                el.value = String(row[key])
            }
        }
    }
}

const indexOfRow = (box: Element, node: Element): number => {
    const tr = node.closest('tr')
    const list = box.querySelectorAll('.xq-rows-body tr')
    let at = -1
    list.forEach((row: Element, i: number): void => {
        if (row === tr) {
            at = i
        }
    })
    return at
}

const onRowsClick = (event: Event): void => {
    const target = event.target as Element | null
    if (!target || !target.closest) {
        return
    }
    const add = target.closest('.xq-rows-add')
    if (add) {
        const box = add.closest('.xq-rows')
        if (box) {
            openModal(box, null)
        }
        return
    }
    const box = target.closest('.xq-rows')
    if (!box) {
        return
    }
    const edit = target.closest('.xq-rows-edit')
    if (edit) {
        const at = indexOfRow(box, edit)
        if (at >= 0) {
            openModal(box, at)
        }
        return
    }
    const del = target.closest('.xq-rows-del')
    if (del) {
        const rows = readRows(box)
        const pos = indexOfRow(box, del)
        if (pos >= 0) {
            rows.splice(pos, 1)
            writeRows(box, rows)
        }
    }
}

const bindRows = (): void => {
    document.addEventListener('click', onRowsClick)
    const boxes = document.querySelectorAll('.xq-rows')
    for (const box of boxes) {
        drawRows(box)
        if (sortEnabled(box)) {
            bindSort(box)
        }
    }
}

export {bindRows}
