export function el(parent, tag, cls = "", str = "") {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = str;
  parent.append(e);
  return e;
}
export function button(parent, cls, str, fn) {
  const b = el(parent, "button", cls, str);
  b.type = "button";
  b.onclick = fn;
  return b;
}
export function toggle(parent, text, active, fn) {
  const b = button(parent, "toggle", text, fn);
  b.setAttribute("aria-pressed", String(active));
  return b;
}
