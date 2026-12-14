/*!
 * xq-rows v0.1.0 (https://xqkeji.cn/)
 * Author xqkeji.cn
 * LICENSE AGPL-3.0-only OR LicenseRef-xqkeji-commercial
 * Copyright 2026 xqkeji.cn
 */
 'use strict';

const xqConfirm = require('xq-confirm');

function _interopDefaultCompat (e) { return e && typeof e === 'object' && 'default' in e ? e.default : e; }

const xqConfirm__default = /*#__PURE__*/_interopDefaultCompat(xqConfirm);

const DEFAULT_TEXTS = {
  add: "\u6DFB\u52A0",
  edit: "\u7F16\u8F91",
  rowEdit: "\u7F16\u8F91",
  del: "\u5220\u9664",
  none: "\u6682\u65E0\u6570\u636E"
};
const HTML_ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;"
};
const escapeText = (value) => {
  return String(value).replace(/[&<>"]/g, (ch) => HTML_ESCAPES[ch]);
};
const inputOf = (box) => {
  return box.querySelector("input[type=hidden]");
};
const textsOf = (box) => {
  let texts = {};
  try {
    texts = JSON.parse(inputOf(box)?.getAttribute("data-rows") || "{}");
  } catch (err) {
    texts = {};
  }
  return Object.assign({}, DEFAULT_TEXTS, texts);
};
const fieldsOf = (box) => {
  const out = [];
  const heads = box.querySelectorAll("thead th[field]");
  for (const head of heads) {
    const field = head.getAttribute("field");
    if (field) {
      out.push(field);
    }
  }
  return out;
};
const dictsOf = (box) => {
  const out = {};
  const selects = box.querySelectorAll(".xq-rows-proto select[data-key]");
  for (const select of selects) {
    const key = select.getAttribute("data-key");
    if (!key) {
      continue;
    }
    const map = {};
    if (select instanceof HTMLSelectElement) {
      for (const option of select.options) {
        if (option.value !== "") {
          map[option.value] = option.text;
        }
      }
    }
    out[key] = map;
  }
  return out;
};
const readRows = (box) => {
  const raw = inputOf(box)?.value || "";
  if (raw === "") {
    return [];
  }
  try {
    return JSON.parse(raw) || [];
  } catch (err) {
    return [];
  }
};
const drawRows = (box) => {
  const body = box.querySelector(".xq-rows-body");
  if (!body) {
    return;
  }
  const fields = fieldsOf(box);
  const dicts = dictsOf(box);
  const names = textsOf(box);
  const rows = readRows(box);
  let html = "";
  for (const row of rows) {
    html += "<tr>";
    for (const field of fields) {
      const value = row[field] === void 0 ? "" : String(row[field]);
      const label = dicts[field] && dicts[field][value] ? dicts[field][value] : row[field + "_text"] || value;
      html += "<td>" + escapeText(label) + "</td>";
    }
    html += '<td><a href="javascript:;" class="xq-rows-edit me-2">' + escapeText(names.rowEdit) + "</a>";
    html += '<a href="javascript:;" class="xq-rows-del text-danger">' + escapeText(names.del) + "</a></td>";
    html += "</tr>";
  }
  if (rows.length === 0) {
    html = '<tr><td colspan="' + String(fields.length + 1) + '" class="text-secondary">' + escapeText(names.none) + "</td></tr>";
  }
  body.innerHTML = html;
};
const writeRows = (box, rows) => {
  const input = inputOf(box);
  if (input) {
    input.value = rows.length ? JSON.stringify(rows) : "";
  }
  drawRows(box);
};
const prototypeOf = (box) => {
  const proto = box.querySelector(".xq-rows-proto");
  return proto ? proto.innerHTML.replace(/ disabled(=("[^"]*")|='[^']*')?/g, "") : "";
};
const pickedOf = (el) => {
  if (el instanceof HTMLSelectElement) {
    const option = el.options[el.selectedIndex];
    return { value: option ? option.value : "", text: option ? option.text : "" };
  }
  const value = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value : "";
  return { value, text: value };
};
const openModal = (box, index) => {
  if (document.querySelector("#xq-bs-modal.show")) {
    return;
  }
  const rows = readRows(box);
  const row = index === null ? {} : rows[index];
  const editing = index !== null;
  const names = textsOf(box);
  let modal = null;
  xqConfirm__default({
    title: editing ? names.edit : names.add,
    type: "confirm",
    content: prototypeOf(box),
    confirm: () => {
      if (!modal) {
        return;
      }
      const inputs = modal.querySelectorAll("[data-key]");
      const next = {};
      for (const el of inputs) {
        const key = el.getAttribute("data-key");
        if (key) {
          const picked = pickedOf(el);
          next[key] = picked.value;
          next[key + "_text"] = picked.text;
        }
      }
      const first = fieldsOf(box)[0];
      if (first && next[first] === "") {
        return;
      }
      const all = readRows(box);
      if (editing && index !== null) {
        all[index] = next;
      } else {
        if (first) {
          for (let j = 0; j < all.length; j++) {
            if (all[j][first] === next[first]) {
              all[j] = next;
              writeRows(box, all);
              return;
            }
          }
        }
        all.push(next);
      }
      writeRows(box, all);
    }
  });
  modal = document.querySelector("#xq-bs-modal.show");
  if (editing && modal && row) {
    const fills = modal.querySelectorAll("[data-key]");
    for (const el of fills) {
      const key = el.getAttribute("data-key");
      if (key && row[key] !== void 0 && (el instanceof HTMLSelectElement || el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
        el.value = String(row[key]);
      }
    }
  }
};
const indexOfRow = (box, node) => {
  const tr = node.closest("tr");
  const list = box.querySelectorAll(".xq-rows-body tr");
  let at = -1;
  list.forEach((row, i) => {
    if (row === tr) {
      at = i;
    }
  });
  return at;
};
const onRowsClick = (event) => {
  const target = event.target;
  if (!target || !target.closest) {
    return;
  }
  const add = target.closest(".xq-rows-add");
  if (add) {
    const box2 = add.closest(".xq-rows");
    if (box2) {
      openModal(box2, null);
    }
    return;
  }
  const box = target.closest(".xq-rows");
  if (!box) {
    return;
  }
  const edit = target.closest(".xq-rows-edit");
  if (edit) {
    const at = indexOfRow(box, edit);
    if (at >= 0) {
      openModal(box, at);
    }
    return;
  }
  const del = target.closest(".xq-rows-del");
  if (del) {
    const rows = readRows(box);
    const pos = indexOfRow(box, del);
    if (pos >= 0) {
      rows.splice(pos, 1);
      writeRows(box, rows);
    }
  }
};
const bindRows = () => {
  document.addEventListener("click", onRowsClick);
  const boxes = document.querySelectorAll(".xq-rows");
  for (const box of boxes) {
    drawRows(box);
  }
};

window.xqRows = bindRows;

exports.bindRows = bindRows;
