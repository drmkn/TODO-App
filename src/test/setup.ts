import '@testing-library/jest-dom/vitest'

const mem: Record<string, string> = {}

function installLocalStoragePolyfill() {
  let ok = false
  try {
    if (typeof globalThis.localStorage !== 'undefined') {
      globalThis.localStorage.setItem('__vitest_ls', '1')
      globalThis.localStorage.removeItem('__vitest_ls')
      ok = true
    }
  } catch {
    ok = false
  }
  if (ok) return

  const storage: Storage = {
    get length() {
      return Object.keys(mem).length
    },
    clear() {
      for (const k of Object.keys(mem)) delete mem[k]
    },
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null
    },
    key(index) {
      const keys = Object.keys(mem)
      return keys[index] ?? null
    },
    removeItem(key) {
      delete mem[key]
    },
    setItem(key, value) {
      mem[key] = String(value)
    },
  }

  Object.defineProperty(globalThis, 'localStorage', {
    value: storage,
    configurable: true,
    writable: true,
  })
}

installLocalStoragePolyfill()
