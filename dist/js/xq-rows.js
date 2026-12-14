/*!
 * xq-rows v0.1.0 (https://xqkeji.cn/)
 * Author xqkeji.cn
 * LICENSE AGPL-3.0-only OR LicenseRef-xqkeji-commercial
 * Copyright 2026 xqkeji.cn
 */
 "use strict";
(() => {
  // node_modules/xq-util/dist/index.mjs
  var append = (element, dom) => {
    const node = document.createRange().createContextualFragment(dom);
    element.append(node);
  };

  // node_modules/xq-confirm/dist/index.mjs
  var template = '<div id="xq-bs-modal" class="modal" tabindex="-1" aria-hidden="true"><div class="modal-dialog"><div class="modal-content"><div class="modal-header"><h5 class="modal-title"><i></i><span>title</span></h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div><div class="modal-body"><p>Modal content.</p></div><div class="modal-footer"></div></div></div></div>';
  var DEFAULT_OPTIONS = {
    id: "xq-bs-modal",
    type: "alert",
    size: "modal-sm",
    position: "modal-dialog-centered",
    template,
    title: "\u63D0\u793A\u4FE1\u606F",
    content: "\u60A8\u786E\u8BA4\u8981\u8FDB\u884C\u64CD\u4F5C\u5417?",
    icon: "info",
    confirmButton: "\u786E\u8BA4",
    cancelButton: "\u53D6\u6D88",
    confirmButtonClass: "btn-primary",
    cancelButtonClass: "btn-secondary",
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    confirm: () => {
    },
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    cancel: () => {
    },
    backgroundDismiss: true,
    autoClose: false
    // confirm|3000表示3秒后自动确认，cancel|3000表示3秒后自动取消
  };
  var confirmOptions = {};
  var setOption = (options = {}) => {
    confirmOptions = Object.assign({}, DEFAULT_OPTIONS);
    if (options) {
      for (const option in options) {
        if (Object.prototype.hasOwnProperty.call(confirmOptions, option)) {
          confirmOptions[option] = options[option];
        }
      }
    }
  };
  var getOption = (key) => {
    if (key in confirmOptions) {
      return confirmOptions[key];
    }
    const id = confirmOptions["id"];
    const modal = document.querySelector("#" + id);
    if (modal.hasAttribute(key)) {
      return String(modal.getAttribute(key));
    }
    return "";
  };
  var ICONS = {
    info: "bi bi-info-circle-fill link-primary",
    warn: "bi bi-info-circle-fill link-warning",
    error: "bi bi-info-circle-fill link-danger"
  };
  var getIcon = (icon) => {
    if (Object.prototype.hasOwnProperty.call(ICONS, icon)) {
      return ICONS[icon];
    } else {
      return icon;
    }
  };
  var build = (options = {}) => {
    setOption(options);
    const template2 = getOption("template");
    append(document.body, template2);
    const id = getOption("id");
    const xq_bs_modal = document.querySelector("#" + id);
    if (xq_bs_modal) {
      const xq_modal_dialog = xq_bs_modal.querySelector(".modal-dialog");
      const size = getOption("size");
      const position = getOption("position");
      xq_modal_dialog.classList.add(size);
      xq_modal_dialog.classList.add(position);
      const title_icon = xq_bs_modal.querySelector(".modal-title>i");
      const title_content = xq_bs_modal.querySelector(".modal-title>span");
      const body_content = xq_bs_modal.querySelector(".modal-body>p");
      if (title_icon) {
        const icon = getOption("icon");
        const iconClass = getIcon(icon);
        title_icon.className = iconClass;
      }
      if (title_content) {
        const title = getOption("title");
        title_content.innerHTML = title;
      }
      if (body_content) {
        const content = getOption("content");
        body_content.innerHTML = content;
      }
      if (typeof bootstrap !== void 0 && typeof bootstrap.Modal !== void 0) {
        const xqModal = new bootstrap.Modal(xq_bs_modal);
        const footer = document.querySelector(".modal-footer");
        if (footer) {
          const type = getOption("type");
          if (type !== "alert") {
            const cancelButtonClass = getOption("cancelButtonClass");
            const cancelButton = getOption("cancelButton");
            append(footer, '<button id="xq-bs-modal-cancel" type="button" class="btn ' + cancelButtonClass + '" data-bs-dismiss="modal">' + cancelButton + "</button>");
            const cancel = footer.querySelector("#xq-bs-modal-cancel");
            cancel?.addEventListener("click", (event) => {
              event.preventDefault();
              xqModal.hide();
              const cancel2 = getOption("cancel");
              if (cancel2 !== null) {
                cancel2();
              }
            });
          }
          const confirmButtonClass = getOption("confirmButtonClass");
          const confirmButton = getOption("confirmButton");
          append(footer, '<button id="xq-bs-modal-confirm" type="button" class="btn ' + confirmButtonClass + '">' + confirmButton + "</button>");
          const confirm = footer.querySelector("#xq-bs-modal-confirm");
          confirm?.addEventListener("click", (event) => {
            event.preventDefault();
            xqModal.hide();
            const confirm2 = getOption("confirm");
            if (confirm2 !== null) {
              confirm2();
            }
          });
        }
        xq_bs_modal.addEventListener("hidden.bs.modal", () => {
          xqModal.dispose();
          xq_bs_modal.remove();
        });
        const autoClose = getOption("autoClose");
        if (autoClose) {
          const close = autoClose;
          if (close.indexOf("|")) {
            const closeArr = close.split("|");
            const btn = closeArr[0];
            const timer = Number.parseInt(closeArr[1], 10);
            let autoCloseInterval;
            let autoCloseBtn;
            let seconds = Math.ceil(timer / 1e3);
            const countdown = '<span class="countdown"> (' + seconds + ")</span>";
            if (btn === "confirm") {
              autoCloseBtn = footer.querySelector("#xq-bs-modal-confirm");
              append(autoCloseBtn, countdown);
            } else {
              autoCloseBtn = footer.querySelector("#xq-bs-modal-cancel");
              append(autoCloseBtn, countdown);
            }
            xq_bs_modal.addEventListener("show.bs.modal", () => {
              autoCloseInterval = setInterval(function() {
                const countdown2 = autoCloseBtn.querySelector(".countdown");
                seconds = seconds - 1;
                countdown2.innerHTML = " (" + seconds + ") ";
                if (seconds <= 0) {
                  clearInterval(autoCloseInterval);
                  autoCloseBtn.click();
                }
              }, 1e3);
            });
          }
        }
        xqModal.show();
      } else {
        console.log("error", "the bootstrap not loaded!");
      }
    }
  };
  var xqConfirm = (options = {}) => {
    build(options);
  };
  window.xqConfirm = xqConfirm;

  // src/ts/xq-rows.ts
  var DEFAULT_TEXTS = {
    add: "\u6DFB\u52A0",
    edit: "\u7F16\u8F91",
    rowEdit: "\u7F16\u8F91",
    del: "\u5220\u9664",
    none: "\u6682\u65E0\u6570\u636E"
  };
  var HTML_ESCAPES = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;"
  };
  var escapeText = (value) => {
    return String(value).replace(/[&<>"]/g, (ch) => HTML_ESCAPES[ch]);
  };
  var inputOf = (box) => {
    return box.querySelector("input[type=hidden]");
  };
  var textsOf = (box) => {
    let texts = {};
    try {
      texts = JSON.parse(inputOf(box)?.getAttribute("data-rows") || "{}");
    } catch (err) {
      texts = {};
    }
    return Object.assign({}, DEFAULT_TEXTS, texts);
  };
  var fieldsOf = (box) => {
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
  var dictsOf = (box) => {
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
  var readRows = (box) => {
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
  var drawRows = (box) => {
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
  var writeRows = (box, rows) => {
    const input = inputOf(box);
    if (input) {
      input.value = rows.length ? JSON.stringify(rows) : "";
    }
    drawRows(box);
  };
  var prototypeOf = (box) => {
    const proto = box.querySelector(".xq-rows-proto");
    return proto ? proto.innerHTML.replace(/ disabled(=("[^"]*")|='[^']*')?/g, "") : "";
  };
  var pickedOf = (el) => {
    if (el instanceof HTMLSelectElement) {
      const option = el.options[el.selectedIndex];
      return { value: option ? option.value : "", text: option ? option.text : "" };
    }
    const value = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value : "";
    return { value, text: value };
  };
  var openModal = (box, index) => {
    if (document.querySelector("#xq-bs-modal.show")) {
      return;
    }
    const rows = readRows(box);
    const row = index === null ? {} : rows[index];
    const editing = index !== null;
    const names = textsOf(box);
    let modal = null;
    xqConfirm({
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
  var indexOfRow = (box, node) => {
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
  var onRowsClick = (event) => {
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
  var bindRows = () => {
    document.addEventListener("click", onRowsClick);
    const boxes = document.querySelectorAll(".xq-rows");
    for (const box of boxes) {
      drawRows(box);
    }
  };

  // src/ts/index.ts
  window.xqRows = bindRows;
})();
/*! Bundled license information:

xq-util/dist/index.mjs:
  (*!
   * xq-util v1.0.8 (http://xqkeji.cn/)
   * Author xqkeji.cn
   * LICENSE AGPL-3.0-only
   * Copyright 2026 xqkeji.cn
   *)

xq-confirm/dist/index.mjs:
  (*!
   * xq-confirm v1.0.9 (https://xqkeji.cn/demo/xq-confirm)
   * Author xqkeji.cn
   * LICENSE AGPL-3.0-only
   * Copyright 2023 xqkeji.cn
   *)
*/
