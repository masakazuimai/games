const local = ["localhost", "127.0.0.1"].includes(location.hostname)
const origin = local
  ? "http://localhost:3023"
  : "https://lateral-thinking-relay.misty-night-a30e.workers.dev"
const sitekey = local ? "1x00000000000000000000AA" : "0x4AAAAAAGx3hD7RGhQcQd0N"

let scriptReady
let container
let session
let creatingSession

function loadTurnstile() {
  scriptReady ??= new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
    script.async = true
    script.onload = () => resolve(window.turnstile)
    script.onerror = reject
    document.head.appendChild(script)
  })
  return scriptReady
}

async function getTurnstileToken() {
  let widget
  let api
  let timer
  let finished = false
  try {
    return await new Promise((resolve, reject) => {
      timer = setTimeout(reject, 10000)
      loadTurnstile().then((turnstile) => {
        if (finished) return
        api = turnstile
        if (!container) {
          container = document.createElement("div")
          container.style.cssText = "position:fixed;left:-10000px;top:0"
          document.body.appendChild(container)
        }
        widget = api.render(container, {
          sitekey,
          execution: "execute",
          appearance: "interaction-only",
          retry: "never",
          callback: resolve,
          "error-callback": reject,
          "timeout-callback": reject,
        })
        api.execute(widget)
      }).catch(reject)
    })
  } finally {
    finished = true
    clearTimeout(timer)
    if (widget != null) api.remove(widget)
  }
}

async function post(path, body, token) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const headers = { "content-type": "application/json" }
    if (token) headers["x-web-token"] = token
    const response = await fetch(origin + "/v1/web/" + path, {
      method: "POST",
      mode: "cors",
      credentials: "omit",
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    const status = response.status
    const data = status === 200 || status === 401 ? await response.json() : null
    return { status, data }
  } finally {
    clearTimeout(timer)
  }
}

async function createSession() {
  const turnstileToken = await getTurnstileToken()
  if (!turnstileToken) return null
  const { status, data } = await post("session", { turnstileToken })
  if (status !== 200 || typeof data?.token !== "string" || !data.token) return null
  if (!Number.isFinite(data.expiresIn) || data.expiresIn <= 0) return null
  session = { token: data.token, expiresAt: Date.now() + data.expiresIn * 1000 - 30000 }
  return session
}

function getSession() {
  if (session && Date.now() < session.expiresAt) return session
  creatingSession ??= createSession().finally(() => {
    creatingSession = null
  })
  return creatingSession
}

export async function askRelay(puzzleId, question) {
  try {
    if (!question || Array.from(question).length > 80) return null
    for (let attempt = 0; attempt < 2; attempt++) {
      const current = await getSession()
      if (!current) return null
      const { status, data } = await post("judge", { puzzleId, question }, current.token)
      if (status === 401 && data?.error === "session") {
        if (session === current) session = null
        continue
      }
      if (status !== 200 || !["YES", "NO", "IRRELEVANT"].includes(data?.verdict)) return null
      if (!["ai", "cache"].includes(data.source)) return null
      return { verdict: data.verdict, source: data.source }
    }
  } catch {
    return null
  }
  return null
}
