import assert from "node:assert/strict";
import { chromium } from "playwright-core";

export async function runBrowser(origin, withServer) {
    const browser = await chromium.launch({
        executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome",
        chromiumSandbox: true
    });
    try {
        const page = await browser.newPage({ viewport: { width: 1366, height: 850 }, serviceWorkers: "block" });
        page.setDefaultTimeout(8000);
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.route("**/*", route => {
            if (new URL(route.request().url()).origin === origin) return route.continue();
            errors.push("Unexpected external request");
            return route.abort();
        });

        await withServer(async () => {
            await page.goto(origin);
            await page.waitForSelector("#craft");
            assert.equal(await page.locator("#track").evaluate(el => el.points.length), 49);
            assert.equal(await page.locator(".pin").count(), 2);
            if (process.env.AMBER_SCREENSHOTS)
                await page.screenshot({ path: "tests/obj/desktop.png", fullPage: true });
            await page.click("#tle");
            const tle = await page.textContent("#about pre");
            assert.deepEqual(tle.split("\n").map(line => line.length), [69, 69]);
            await page.click("#close");
            await page.press("#frame", "Home");
            assert.match(await page.textContent("#number"), /^01/);
            await page.click("#play");
            await page.waitForFunction(() => document.querySelector("#frame").value !== "1");
            await page.click("#play");

            await page.click("#map", { position: { x: 120, y: 120 } });
            assert.ok(await page.inputValue("#latitude"));
            assert.ok(await page.inputValue("#longitude"));
            await page.fill("#name", "   ");
            await page.click("#form button[type=submit]");
            await page.waitForSelector("#error:not(:empty)");
            await page.fill("#name", "Маяк <b>тест</b>");
            await page.fill("#latitude", "91");
            await page.click("#form button[type=submit]");
            assert.equal(await page.locator(".pin.own").count(), 0);
            await page.fill("#latitude", "12,5");
            await page.fill("#longitude", "-33.25");
            await page.click("#form button[type=submit]");
            await page.waitForSelector(".pin.own");
            assert.equal(await page.locator("#markers b").count(), 0);
            await page.reload();
            await page.waitForSelector(".pin.own");
            console.log("OK — map, playback, validation and marker after reload");
        });

        await withServer(async () => {
            await page.setViewportSize({ width: 375, height: 812 });
            await page.reload();
            await page.waitForSelector("#craft");
            const marker = page.locator("#markers li").first();
            assert.match(await marker.textContent(), /Маяк <b>тест<\/b>12,5° · -33,25°/);
            await marker.locator("button").first().click();
            await page.waitForSelector(".pin.own.active");
            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
            if (process.env.AMBER_SCREENSHOTS)
                await page.screenshot({ path: "tests/obj/mobile.png", fullPage: true });
            await marker.getByRole("button", { name: /Удалить/ }).click();
            await page.reload();
            await page.waitForSelector("#craft");
            assert.equal(await page.locator(".pin.own").count(), 0);

            await page.evaluate(() => localStorage.setItem("amber.demo.markers.v1", "{"));
            await page.route("**/api/track", route => route.fulfill({ json: [] }), { times: 1 });
            await page.reload();
            await page.waitForSelector("#failure");
            assert.ok(await page.isDisabled("#play"));
            assert.match(await page.textContent("#notice"), /Не удалось прочитать/);
            await page.click("#retry");
            await page.waitForSelector("#craft");

            await page.evaluate(() => {
                Storage.prototype.setItem = () => { throw new Error("Storage unavailable"); };
            });
            await page.click("#add");
            await page.fill("#name", "Пример");
            await page.fill("#latitude", "0");
            await page.fill("#longitude", "0");
            await page.click("#form button[type=submit]");
            assert.match(await page.textContent("#error"), /Не удалось сохранить/);
            assert.equal(await page.locator(".pin.own").count(), 0);
            assert.deepEqual(errors, []);
            console.log("OK — restart, mobile, deletion, retry, storage failures and local requests only");
        });
    } finally {
        await browser.close();
    }
}
