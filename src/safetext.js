// Text from the server or other members, made safe to put on the page (#323).
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** A member's colour, or the default when it is not a plain hex colour. */
export const hexColor = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#ff5a36');

/** A typed or linked group code in capitals, or null when it is not six letters and digits. */
export function groupCode(input) {
  const code = String(input ?? '').toUpperCase().trim();
  return /^[A-Z2-9]{6}$/.test(code) ? code : null;
}
