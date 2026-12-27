import assert from "node:assert/strict"
import { setImmediate } from "node:timers/promises"
import test from "node:test"
import { initFooterStatus } from "../src/scripts/status.ts"

test("footer statuses settle independently and only the current refresh may update them", async t => {
  const items = {}
  const requests = {}
  let refresh
  globalThis.window = Object.assign(new EventTarget(), {
    setTimeout: (fn, ms) => setTimeout(fn, ms).unref(),
    clearTimeout,
    setInterval(fn, ms) {
      assert.equal(ms, 300_000)
      refresh = fn
    }
  })
  globalThis.document = {
    documentElement: { lang: "zh-CN" },
    visibilityState: "visible",
    createElement: () => ({ setAttribute() {} }),
    querySelector: () => ({
      querySelector(selector) {
        const key = selector.match(/data-status-key="(.+)"/)[1]
        return items[key] ??= {
          dataset: {},
          setAttribute(name, value) { this[name] = value },
          querySelector() { return this.em },
          appendChild(em) {
            this.em = em
            em.remove = () => { delete this.em }
          }
        }
      }
    })
  }
  t.after(() => {
    delete globalThis.document
    delete globalThis.window
  })
  const fetchMock = t.mock.method(globalThis, "fetch", (url, { signal }) => {
    const { promise, resolve, reject } = Promise.withResolvers()
    requests[new URL(url).hostname] = { signal, respond: data => resolve(Response.json(data)), reject }
    return promise
  })

  initFooterStatus()
  assert.equal(fetchMock.mock.callCount(), 4)
  const google = requests["status.cloud.google.com"]
  requests["codex-reset.com"].respond({ probabilities: { rounded_24h: 42 } })
  await setImmediate()
  assert.deepEqual(Object.keys(items), ["tibo"])
  assert.equal(items.tibo.em.textContent, "24h 42%")
  requests["status.claude.com"].reject(new TypeError("offline"))
  requests["status.openai.com"].respond({ status: { indicator: "none" } })
  await setImmediate()
  assert.deepEqual(Object.keys(items).sort(), ["claude", "openai", "tibo"])
  assert.equal(items.claude.dataset.tone, "muted")
  assert.match(items.openai["aria-label"], /全部正常/)

  document.documentElement.lang = "en"
  window.dispatchEvent(new Event("dusknotes:lang"))
  assert.match(items.openai.title, /All Systems Operational/)
  assert.match(items.claude["aria-label"], /Unable to reach/)
  document.visibilityState = "hidden"
  refresh()
  assert.equal(fetchMock.mock.callCount(), 4)
  assert.equal(google.signal.aborted, false)

  document.visibilityState = "visible"
  refresh()
  assert.equal(google.signal.aborted, true)
  assert.equal(fetchMock.mock.callCount(), 8)
  requests["status.openai.com"].respond({ status: { indicator: "minor" } })
  requests["status.claude.com"].respond({ status: { indicator: "none" } })
  requests["status.cloud.google.com"].respond({ invalid: true })
  requests["codex-reset.com"].respond({})
  await setImmediate()
  assert.equal(items.openai.em.textContent, "Minor")
  assert.equal(items.claude.dataset.tone, "ok")
  assert.equal(items.claude.em, undefined)
  assert.match(items.aistudio.title, /Unable to reach Google Cloud status feed/)

  // Simulate a response that raced cancellation and still completed.
  google.respond([{ service_name: "Gemini" }])
  await setImmediate()
  assert.equal(items.aistudio.dataset.tone, "muted")
})
