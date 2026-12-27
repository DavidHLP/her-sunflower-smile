import assert from "node:assert/strict"
import test from "node:test"
import { setImmediate } from "node:timers/promises"
import { initFooterStatus } from "../src/scripts/status.ts"

for (const trigger of ["proximity", "focus", "fallback"]) {
  test(`footer polling starts once on ${trigger} and retries failed requests`, async t => {
    const item = { dataset: {}, setAttribute() {}, querySelector() {}, appendChild() {} }
    const root = Object.assign(new EventTarget(), {
      querySelector: selector => selector.includes("openai") ? item : null
    })
    const interval = t.mock.fn()
    const disconnect = t.mock.fn()
    let intersect
    globalThis.document = {
      visibilityState: "visible",
      documentElement: { lang: "en" },
      querySelector: () => root,
      createElement: () => ({ setAttribute() {} })
    }
    globalThis.window = Object.assign(new EventTarget(), { setTimeout, clearTimeout, setInterval: interval })
    if (trigger !== "fallback") {
      window.IntersectionObserver = class {
        constructor(callback, options) {
          assert.equal(options.rootMargin, "480px 0px")
          intersect = isIntersecting => callback([{ isIntersecting, target: root }])
        }
        observe(target) { assert.equal(target, root) }
        disconnect = disconnect
      }
    }
    t.after(() => {
      delete globalThis.window
      delete globalThis.document
    })
    let offline = true
    const requests = t.mock.method(globalThis, "fetch", async url => {
      if (offline && url.includes("openai")) throw new Error("offline")
      return Response.json(url.includes("google.com") ? [] : { status: { indicator: "none" } })
    })

    initFooterStatus()
    if (trigger !== "fallback") {
      await setImmediate()
      assert.equal(requests.mock.callCount(), 0)
      intersect(false)
      assert.equal(requests.mock.callCount(), 0)
      assert.equal(interval.mock.callCount(), 0)
      if (trigger === "focus") root.dispatchEvent(new Event("focusin"))
      else intersect(true)
      assert.equal(requests.mock.callCount(), 4)
      root.dispatchEvent(new Event("focusin"))
      intersect(true)
      assert.equal(disconnect.mock.callCount(), 1)
    }
    await setImmediate()
    assert.equal(requests.mock.callCount(), 4)
    assert.equal(item.dataset.tone, "muted")
    assert.equal(interval.mock.callCount(), 1)
    const [refresh, delay] = interval.mock.calls[0].arguments
    assert.equal(delay, 300_000)
    document.visibilityState = "hidden"
    refresh()
    assert.equal(requests.mock.callCount(), 4)
    document.visibilityState = "visible"
    offline = false
    refresh()
    await setImmediate()
    assert.equal(requests.mock.callCount(), 8)
    assert.equal(item.dataset.tone, "ok")
  })
}
