const ALLOWED_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:']

// 将用户输入的链接归一化为安全 URL；不接受 javascript: / data: / file: 等危险协议
// 不带协议的纯字符串（如 example.com）默认补 https://
export function sanitizeUrl(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`

  let url: URL
  try {
    url = new URL(candidate)
  } catch {
    return null
  }

  if (!ALLOWED_PROTOCOLS.includes(url.protocol.toLowerCase())) {
    return null
  }
  return url.toString()
}
