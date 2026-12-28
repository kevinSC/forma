import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { globSync } from 'node:fs'
import { homedir } from 'node:os'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { preview } from 'vite'

// Chromium's DevTools pipe keeps browser automation off the network.
async function browser(t) {
  await mkdir('test-results', { recursive: true })
  const profile = await mkdtemp('test-results/browser-')
  const [cached] = globSync(`${homedir()}/.cache/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell`)
  const chrome = spawn(process.env.CHROME_BIN || cached || 'chromium', [
    '--headless', '--disable-background-networking', '--disable-gpu', '--no-first-run',
    '--remote-debugging-pipe', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'inherit', 'pipe', 'pipe'] })
  t.after(async () => {
    if (chrome.pid && chrome.exitCode === null && !chrome.signalCode) {
      await new Promise(resolve => { chrome.once('exit', resolve); chrome.kill() })
    }
    await rm(profile, { recursive: true, force: true })
  })
  let id = 0, buffer = ''
  const pending = new Map()
  const errors = []
  function fail(error) { for (const request of pending.values()) request.reject(error) }
  chrome.on('error', fail)
  chrome.on('exit', () => fail(new Error('Chromium exited')))
  chrome.stdio[4].setEncoding('utf8').on('data', chunk => {
    const messages = (buffer + chunk).split('\0')
    buffer = messages.pop()
    for (const line of messages) {
      const msg = JSON.parse(line)
      if (msg.method === 'Runtime.exceptionThrown' || msg.params?.response?.status >= 400) errors.push(msg.params)
      const request = pending.get(msg.id)
      if (!request) continue
      pending.delete(msg.id)
      if (msg.error) request.reject(new Error(msg.error.message))
      else request.resolve(msg.result)
    }
  })
  function send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      pending.set(++id, { resolve, reject })
      chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0')
    })
  }
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  return { call: (method, params) => send(method, params, sessionId), errors }
}

test('production playground', { timeout: 20000 }, async t => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 5177, strictPort: true } })
  t.after(() => server.close())
  const { call, errors } = await browser(t)
  const run = async expression => {
    const { result, exceptionDetails } = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    assert.ok(!exceptionDetails, exceptionDetails?.exception?.description)
    return result.value
  }
  const key = async (key, windowsVirtualKeyCode) => {
    for (const type of ['keyDown', 'keyUp']) await call('Input.dispatchKeyEvent', {
      type, key, windowsVirtualKeyCode, text: type === 'keyDown' && key === 'Enter' ? '\r' : undefined,
    })
  }
  const resize = width => call('Emulation.setDeviceMetricsOverride', { width, height: 900, mobile: width < 600, deviceScaleFactor: 1 })
  async function capture(name) {
    if (!process.env.SCREENSHOTS) return
    const { data } = await call('Page.captureScreenshot')
    await writeFile(`test-results/${name}.png`, Buffer.from(data, 'base64'))
  }
  await call('Runtime.enable')
  await call('Network.enable')
  await resize(1280)
  await call('Page.navigate', { url: 'http://127.0.0.1:5177/' })
  for (let i = 0; i < 60 && !await run('!!document.querySelector(".action")'); i++) {
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  await run('window.q = s => document.querySelector(s); q(".action").focus()')
  await capture('desktop')
  await t.test('button activation, live props, JSX and reset', async () => {
    await key('Enter', 13)
    assert.equal(await run('q("small").textContent'), 'Activaciones: 1')
    await run('q("input[type=text]").select()')
    await call('Input.insertText', { text: 'Ir "ahora"' })
    await run('q(".blue input").click(); q(".sizes label:last-child input").click()')
    assert.deepEqual(await run('[q(".action").textContent,q(".action").dataset.tone,q(".action").dataset.size]'), ['Ir "ahora"', 'blue', 'lg'])
    assert.ok(await run('q("code").textContent').then(code => code.includes(JSON.stringify('Ir "ahora"'))))
    await run('q(".disabled input").click()')
    assert.equal(await run('q(".action").disabled'), true)
    await run('q(".settings button").click()')
    assert.deepEqual(await run('[q(".action").textContent,q(".action").disabled,q("small").textContent]'), ['Continuar', false, ''])
  })
  await t.test('empty text keeps a name, arrow keys update props and copy matches JSX', async () => {
    await run('q("input[type=text]").select()')
    await key('Backspace', 8)
    assert.equal(await run('q("input[type=text]").value'), '')
    assert.equal(await run('q(".action").textContent'), 'Continuar')
    await run('q(".tones :checked").focus()')
    await key('ArrowRight', 39)
    assert.equal(await run('q(".action").dataset.tone'), 'blue')
    await run('navigator.clipboard.writeText = async text => { window.copied = text }; q(".code button").click()')
    assert.equal(await run('window.copied'), await run('q("code").textContent'))
    await run('q(".settings button").click()')
  })
  await resize(360)
  await capture('mobile')
  for (const [index, name] of ['Button', 'Switch', 'Checkbox', 'Disclosure'].entries()) {
    await t.test(`${name}: mobile layout and keyboard`, async () => {
      await run(`q('.picker button:nth-child(${index + 1})').focus()`)
      await key('Enter', 13)
      assert.ok((await run('q("code").textContent')).startsWith('<' + name))
      assert.equal(await run('document.documentElement.scrollWidth'), 360)
      await run('q(".preview button").focus()')
      await key('Tab', 9)
      assert.equal(await run('q(".canvas").contains(document.activeElement)'), true)
      await key(' ', 32)
      assert.equal(await run('!!(q("small").textContent || q(".canvas :checked, details[open]"))'), true)
      await run('q(".settings button").click()')
      assert.equal(await run('q(".canvas :checked, details[open]")'), null)
    })
  }
  assert.deepEqual(errors, [])
})
