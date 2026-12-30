import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

export const origin = "http://127.0.0.1:5086";

async function withServer(check, contentRoot) {
    const args = ["run", "--project", "Demo/Demo.csproj", "-c", "Release", "--no-build", "--no-launch-profile"];
    if (contentRoot) args.push("--", "--contentRoot", contentRoot);
    const child = spawn("dotnet", args, {
        detached: true,
        env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: "1", ASPNETCORE_ENVIRONMENT: "Production" }
    });
    let log = "";
    child.stdout.on("data", chunk => log += chunk);
    child.stderr.on("data", chunk => log += chunk);
    const exited = once(child, "exit");
    try {
        for (let i = 0; i < 200; i++) {
            if (log.includes("Now listening on: " + origin)) return await check();
            if (child.exitCode !== null) break;
            await wait(100);
        }
        throw new Error("Cannot start Demo. Check port 5086 and the Release build.\n" + log);
    } finally {
        if (child.exitCode === null && child.signalCode === null) {
            process.kill(-child.pid, "SIGTERM");
            const force = setTimeout(() => process.kill(-child.pid, "SIGKILL"), 5000);
            await exited;
            clearTimeout(force);
        }
    }
}

async function request(path, status = 200) {
    const response = await fetch(origin + path, { redirect: "error", signal: AbortSignal.timeout(5000) });
    assert.equal(response.status, status, path);
    return response;
}

await withServer(async () => {
    const page = await request("/");
    assert.match(page.headers.get("content-security-policy"), /default-src 'self'/);
    const html = await page.text();
    assert.match(html, /Карта полёта/);
    assert.doesNotMatch(html, /(?:href|src)="(https?:)?\/\//i);
    for (const asset of ["/map.js", "/map.css", "/amber.svg"]) await request(asset);
    const track = await (await request("/api/track")).json();
    assert.equal(track.length, 49);
    assert.deepEqual(track[26], { latitude: 13.2, longitude: 15 });
    track.forEach(({ latitude, longitude }, i) => {
        assert.ok(Number.isFinite(latitude) && Math.abs(latitude) <= 90);
        assert.equal(longitude, -180 + i * 7.5);
    });
    await request("/Data/track.json", 404);
    console.log("OK — MVC page, local resources, synthetic trajectory");
});

// Exercise real file failures in an isolated content root, leaving the fixture intact.
await mkdir("tests/obj", { recursive: true });
const root = await mkdtemp(resolve("tests/obj/smoke-"));
try {
    await mkdir(root + "/Data");
    await withServer(async () => {
        await request("/");
        await request("/api/track", 503);
        for (const invalid of ["{", "null", "[]", JSON.stringify(Array(49).fill(91)), " ".repeat(4097)]) {
            await writeFile(root + "/Data/track.json", invalid);
            const response = await request("/api/track", 503);
            assert.deepEqual(await response.json(), { error: "Траектория недоступна" });
        }
        await writeFile(root + "/Data/track.json", JSON.stringify(Array(49).fill(0)));
        await request("/api/track");
        console.log("OK — missing/invalid input and recovery without restart");
    }, root);
} finally {
    await rm(root, { force: true, recursive: true });
}

if (process.argv.includes("--e2e")) {
    const { runBrowser } = await import("./browser.mjs");
    await runBrowser(origin, withServer);
}
