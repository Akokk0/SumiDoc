export const USER_COLORS = [
  '#e8558a', // sumi-500
  '#8b5cf6', // yume-500
  '#f472a0', // sumi-400
  '#a78bfa', // yume-400
  '#c93d72', // sumi-600
  '#7c3aed', // violet-600
  '#ff7eb3', // 樱桃粉
  '#6d28d9', // violet-700
  '#f9a8d4', // pink-300
  '#c4b5fd', // yume-300
]

export function getRandomColor(): string {
  return USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)]
}

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/

// 远端 awareness 是别人广播的，颜色直接用作 CSS 时需要约束格式，
// 防止恶意客户端注入任意 CSS 字符串
export function safeColor(input: unknown, fallback = USER_COLORS[0]): string {
  return typeof input === 'string' && HEX_COLOR_RE.test(input) ? input : fallback
}
