declare namespace WebdriverIO {
    interface Browser {
        ambientCommand: (arg: any) => Promise<number>
    }
}

declare const browser: WebdriverIO.Browser
declare const multiremotebrowser: WebdriverIO.MultiRemoteBrowser
declare const $: WebdriverIO.Browser['$']
declare const $$: WebdriverIO.Browser['$$']
