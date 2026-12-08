import { expectAssignable, expectType } from 'tsd'
import type { Browser, BrowserContext, ConsoleMessage, EventsWithWildcard, Page, PageEvents } from 'puppeteer-core'

async function bar() {
    const pptr = await browser.getPuppeteer()
    const page = await pptr.newPage()
    expectAssignable<Browser>(pptr)
    expectAssignable<BrowserContext>(pptr.defaultBrowserContext())
    expectAssignable<Page>(page)
    page.on('*', event => expectType<EventsWithWildcard<PageEvents>['*']>(event))
    expectType<boolean>(page.browser().isConnected())
    expectType<boolean>(page.browserContext().isIncognito())
    const target = await pptr.waitForTarget(target => target.browserContext().isIncognito())
    expectType<boolean>(target.browser().isConnected())
    expectType<boolean>((await target.page())!.browserContext().isIncognito())
    expectType<boolean>((await pptr.defaultBrowserContext().pages())[0].target().browserContext().isIncognito())
    browser.puppeteer?.defaultBrowserContext().isIncognito()
    pptr.on('targetcreated', target => expectType<boolean>(target.browserContext().isIncognito()))
    pptr.defaultBrowserContext().once('targetdestroyed', target => expectType<boolean>(target.browser().isConnected()))
    page.on('popup', popup => popup?.browserContext().isIncognito())
    const onError = (error: Error) => expectType<string>(error.message)
    page.on('pageerror', onError).off('pageerror', onError)
    page.once('pageerror', error => expectType<string>(error.message))
    page.on('request', req => req.frame()?.page().browser().isConnected())
    page.on('requestfailed', req => expectType<string>(req.url()))
    pptr.on('popup', event => expectType<unknown>(event))
    // @ts-expect-error popup is a Page event; it has no declared payload on Browser
    pptr.on('popup', (child: Page | null) => child?.url())
    expectType<boolean>(page.mainFrame().page().browserContext().isIncognito())
    page.on('framenavigated', frame => expectType<boolean>(frame.isOOPFrame()))
    expectType<Promise<void>>(page.waitForTimeout(20))
    const fromReturnType: Awaited<ReturnType<typeof pptr.newPage>> = page
    expectType<boolean>(fromReturnType.browserContext().isIncognito())
    page.on('console', message => {
        expectType<boolean>(message.type() === 'warning')
        const includesLegacyWarning: 'warning' extends ReturnType<typeof message.type> ? true : false = true
        expectType<true>(includesLegacyWarning)
    })
    const logMessage = (message: ConsoleMessage) => expectType<string>(message.text())
    page.once('console', logMessage).on('console', logMessage).off('console', logMessage)
    // @ts-expect-error console callbacks receive a message object, not a number
    page.on('console', (value: number) => value.toFixed())
    // @ts-expect-error the native console fallback must not loosen other event payloads
    page.off('request', (value: string) => value.toUpperCase())
}
