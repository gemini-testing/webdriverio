import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { local } from '@testplane/webdriver'
import { remote } from '@testplane/webdriverio'
import { startTestPages } from '../__fixtures__/pages.js'

describe('BiDi browser commands', () => {
    let browser: WebdriverIO.Browser
    let pages: Awaited<ReturnType<typeof startTestPages>>
    const backendHits: string[] = []
    beforeAll(async () => {
        pages = await startTestPages(path => backendHits.push(path))
        browser = await remote({ capabilities: {
            browserName: 'chrome',
            'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }
        } })
        expect(browser.isBidi).toBe(true)
    })
    afterAll(async () => {
        try {
            await browser?.deleteSession()
        } finally {
            await pages?.close()
        }
    })

    it('finds an element inside a shadow root before and after refresh', async () => {
        await browser.url(`${pages.url}/shadow.html`)
        expect(await browser.$('.inside-shadow').getText()).toBe('Shadow button')
        await browser.refresh()
        expect(await browser.$('.inside-shadow').getText()).toBe('Shadow button')
    })

    it('delivers an alert to a one-time dialog listener', async () => {
        await browser.url(pages.url)
        const opened = new Promise<WebdriverIO.Dialog>(resolve => browser.once('dialog', resolve))
        const alert = browser.execute(() => window.alert('hello'))
        const dialog = await opened
        await dialog.dismiss()
        await alert
        expect(dialog.message()).toBe('hello')
    })

    it('sets, reads and deletes a named cookie', async () => {
        await browser.url(pages.url)
        await browser.setCookies({ name: 'theme', value: 'dark' })
        expect(await browser.getCookies('theme')).toMatchObject([{ name: 'theme', value: 'dark' }])
        await browser.deleteCookies('theme')
        expect(await browser.getCookies('theme')).toEqual([])
    })

    it('fulfills a BiDi request from its async callback without contacting the backend', async () => {
        await browser.url(pages.url)
        const mock = await browser.mock(`${pages.url}/dynamic.json`)
        try {
            await mock.respondOnce(async ({ method, url }) => `${method} ${new URL(url).pathname}`, {
                fetchResponse: false, statusCode: 201
            })
            const result = await browser.execute(async () => {
                const response = await fetch('/dynamic.json', { method: 'POST', signal: AbortSignal.timeout(5000) })
                return [response.status, await response.text()]
            })
            expect(result).toEqual([201, 'POST /dynamic.json'])
            expect(backendHits).not.toContain('/dynamic.json')
        } finally {
            await mock.restore()
        }
    })

    it('leaves a plugin response alone when a broad BiDi spy does not match', async () => {
        await browser.url(pages.url)
        const url = `${pages.url}/invoice`
        const plugin = await browser.networkAddIntercept({ phases: ['beforeRequestSent'], urlPatterns: [{ type: 'string', pattern: url }] })
        const spy = await browser.mock('**/account')
        let provided: Promise<boolean> | undefined
        const listener = (event: local.NetworkBeforeRequestSentParameters) => {
            if (event.isBlocked && event.request.url === url) {
                provided = browser.networkProvideResponse({
                    request: event.request.request, body: { type: 'string', value: 'plugin response' }
                }).then(() => true, () => false)
            }
        }
        browser.on('network.beforeRequestSent', listener)
        try {
            const result = await browser.execute(async () => (await fetch('/invoice', { signal: AbortSignal.timeout(5000) })).text())
            expect(result).toBe('plugin response')
            expect(await provided).toBe(true)
            expect(backendHits).not.toContain('/invoice')
        } finally {
            browser.off('network.beforeRequestSent', listener)
            await browser.networkRemoveIntercept(plugin)
            await spy.restore()
        }
    })
})
