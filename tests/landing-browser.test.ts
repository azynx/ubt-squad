import assert from "node:assert/strict";
import { build } from "esbuild";
import express from "express";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Local visual/auth UI harness. No Firebase initialization or real login calls.
const result = await build({
  stdin: {
    contents: `import React from 'react';import {createRoot} from 'react-dom/client';import {PublicLanding} from './src/components/landing/PublicLanding';createRoot(document.getElementById('root')).render(<PublicLanding/>);`,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  external: ["/fonts/*"],
  outfile: "landing.js",
  format: "iife",
  plugins: [
    {
      name: "isolated-landing",
      setup(b) {
        b.onResolve({ filter: /context\/AppContext$/ }, () => ({
          path: "context",
          namespace: "landing-test",
        }));
        b.onResolve({ filter: /lib\/firebase$/ }, () => ({
          path: "firebase",
          namespace: "landing-test",
        }));
        b.onLoad({ filter: /.*/, namespace: "landing-test" }, (a) => ({
          loader: "js",
          contents:
            a.path === "context"
              ? `export const normalizeEmail=e=>e;export const useApp=()=>({currentGroup:{inviteCode:'DEMO'},isAuthenticated:false,profileSetupError:null,loginWithEmail:async()=>{throw new Error('Visual preview only');},registerWithEmail:async()=>{throw new Error('Visual preview only');},loginWithGoogle:async()=>{throw new Error('Visual preview only');},resetPassword:async()=>{},retryProfileSetup:async()=>{}});`
              : `export const getFriendlyAuthErrorMessage=()=> 'Visual preview only. Sign in through the real application.';export class AuthStageError extends Error {}`,
        }));
      },
    },
  ],
});
const app = express();
app.get("/", (_, res) =>
  res
    .type("html")
    .send(
      '<!doctype html><html lang="kk"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/landing.css"></head><body style="margin:0"><div id="root"></div><script src="/landing.js"></script></body></html>',
    ),
);
app.get("/landing.js", (_, res) =>
  res
    .type("js")
    .send(result.outputFiles.find((f) => f.path.endsWith(".js"))!.text),
);
app.get("/landing.css", (_, res) =>
  res
    .type("css")
    .send(
      readFileSync(
        "dist/assets/" +
          readdirSync("dist/assets").find((f) => /^index-.*\.css$/.test(f)),
        "utf8",
      ) + result.outputFiles.find((f) => f.path.endsWith(".css"))!.text,
    ),
);
app.use("/fonts", express.static("public/fonts"));
app.use("/story", express.static("public/story"));
const server = app.listen(4193, "127.0.0.1");
if (process.env.LANDING_PREVIEW === "1") {
  console.log("Landing preview: http://127.0.0.1:4193");
} else {
  const { chromium, webkit } = await import(
    process.env.PLAYWRIGHT_MODULE
      ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
      : "playwright"
  );
  const safari = process.env.LANDING_WEBKIT === "1",
    browser = safari
      ? await webkit.launch({ headless: true })
      : await chromium.launch({
          headless: true,
          executablePath:
            "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
        });
  const errors: string[] = [],
    external: string[] = [];
  const artifacts = "../../outputs/landing-premium-edtech";
  mkdirSync(artifacts, { recursive: true });
  const page = await browser.newPage();
  page.on("pageerror", (e: Error) => errors.push(e.message));
  page.on("request", (r: { url: () => string }) => {
    if (!r.url().startsWith("http://127.0.0.1:4193")) external.push(r.url());
  });
  try {
    for (const width of safari ? [390] : [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: width < 640 ? 844 : 1000 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("http://127.0.0.1:4193");
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await page.getByRole("heading", { level: 1 }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      for (const lang of ["kk", "ru"]) {
        await page
          .getByRole("button", {
            name: lang === "kk" ? "KAZ" : "RU",
            exact: true,
          })
          .click();
        assert.equal(await page.locator("html").getAttribute("lang"), lang);
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          true,
          `${width} ${lang} page overflow`,
        );
        const hero = await page.locator(".lp-hero h1").boundingBox();
        assert.ok(hero && hero.x >= 0 && hero.x + hero.width <= width);
        const escaping = await page.evaluate(() =>
          [
            ...document.querySelectorAll(
              ".lp-root h1,.lp-root .lp-hero-accent,.lp-root h2,.lp-root .lp-button,.lp-root .lp-product-card",
            ),
          ]
            .filter((e) => {
              const r = e.getBoundingClientRect();
              return (
                r.width > 0 && (r.left < -0.5 || r.right > innerWidth + 0.5)
              );
            })
            .map((e) => e.textContent),
        );
        assert.deepEqual(escaping, [], `${width} ${lang} clipped element`);
        assert.equal(
          await page.locator(".lp-reveal[data-reveal=waiting]").count(),
          0,
        );
        const showcase = page.locator(".lp-course-showcase");
        await showcase.locator(".lp-showcase-navigation button").last().click();
        assert.equal(
          await showcase.locator(".lp-cover-1").getAttribute("aria-pressed"),
          "true",
        );
        await showcase.locator(".lp-showcase-navigation button").last().click();
        assert.equal(
          await showcase.locator(".lp-cover-2").getAttribute("aria-pressed"),
          "true",
        );
        await showcase.locator(".lp-showcase-navigation button").last().click();
        assert.equal(
          await showcase.locator(".lp-cover-0").getAttribute("aria-pressed"),
          "true",
        );
        assert.equal(await showcase.locator("[aria-pressed=true]").count(), 1);
        const demo = page.locator(".lp-experience");
        await demo.locator(".lp-demo-tabs button").nth(0).click();
        const percent = demo.locator("input[type=range]");
        await percent.press("Home");
        for (let i = 0; i < 3; i++) await percent.press("ArrowRight");
        assert.equal(
          await demo.locator(".lp-demo-readout strong").last().textContent(),
          "36",
        );
        assert.equal(
          await demo.locator(".lp-demo-feedback.is-correct").count(),
          1,
        );
        await demo.locator(".lp-demo-tabs button").nth(1).click();
        const mass = demo.locator("input[type=range]");
        await mass.press("End");
        await demo.locator(".lp-demo-launch").click();
        assert.ok(
          (await demo.locator("[role=status]").textContent()).includes(
            "20 kg·m/s",
          ),
        );
        await demo.locator(".lp-demo-tabs button").nth(2).click();
        assert.equal(await demo.locator(".lp-product-card").count(), 1);
        await demo.locator(".lp-demo-tabs button").nth(0).click();
        await page.locator(".lp-story-poster").scrollIntoViewIfNeeded();
        await page.waitForFunction(() => {
          const img = document.querySelector(
            ".lp-story-poster img",
          ) as HTMLImageElement;
          return img?.naturalWidth > 0;
        });
        await page.evaluate(() => {
          (document.activeElement as HTMLElement)?.blur();
          scrollTo(0, 0);
        });
        await page.screenshot({
          path: artifacts + `/hero-${width}-${lang}.png`,
        });
        for (const id of [
          "how-it-works",
          "landing-progress",
          "landing-squad",
          "landing-explore",
        ]) {
          await page.locator("#" + id).scrollIntoViewIfNeeded();
          assert.equal(await page.locator("#" + id).isVisible(), true);
        }
        await page.evaluate(() => {
          (document.activeElement as HTMLElement)?.blur();
          scrollTo(0, 0);
        });
        await page.screenshot({
          path: artifacts + `/full-${width}-${lang}.png`,
          fullPage: true,
        });
      }
      await page.getByRole("button", { name: "KAZ", exact: true }).click();
      await page.evaluate(() => scrollTo(0, 0));
      await page
        .locator(".lp-hero-actions")
        .getByRole("button", { name: "Тегін бастау", exact: true })
        .click();
      const dialog = page.getByRole("dialog");
      await dialog.waitFor();
      assert.equal(
        await page
          .getByRole("button", { name: "Тіркелу", exact: true })
          .count(),
        1,
      );
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      assert.equal(
        await page.evaluate(() =>
          document.activeElement?.textContent?.includes("Тегін бастау"),
        ),
        true,
        "modal returns focus to CTA",
      );
      if (width < 900) {
        await page.getByRole("button", { name: "Мәзір", exact: true }).click();
        await page
          .getByRole("navigation", { name: "Мәзір" })
          .getByRole("link", { name: "Прогресс", exact: true })
          .click();
        assert.equal(await page.locator("#landing-mobile-nav").count(), 0);
      }
      await page.getByRole("button", { name: "RU", exact: true }).click();
      await page.waitForFunction(
        () => localStorage.getItem("ubt_landing_language") === "ru",
      );
      await page.reload();
      await page.waitForFunction(() => document.documentElement.lang === "ru");
      assert.equal(
        await page.locator("html").getAttribute("lang"),
        "ru",
        "language persists on reload",
      );
      console.log(
        `PASS landing ${safari ? "WebKit" : "Edge"} ${width}: KAZ/RU, course carousel, interactive demos, local artwork, no clipping, register CTA, Escape/focus, persistence`,
      );
    }
    if (!safari) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto("http://127.0.0.1:4193");
      await page
        .locator(".lp-course-showcase")
        .hover({ position: { x: 30, y: 50 } });
      assert.notEqual(
        await page
          .locator(".lp-course-showcase")
          .evaluate((e: HTMLElement) => e.style.getPropertyValue("--tilt-y")),
        "0deg",
      );
      const btn = page.locator(".lp-hero-actions .lp-button-primary");
      const before = await btn.boundingBox();
      await btn.hover();
      await page.waitForTimeout(280);
      const after = await btn.boundingBox();
      assert.ok(
        before &&
          after &&
          before.width === after.width &&
          before.height === after.height,
      );
      assert.equal(
        await btn
          .locator(".lp-marker")
          .first()
          .evaluate((e: HTMLElement) => getComputedStyle(e).opacity),
        "1",
      );
      await page.screenshot({ path: artifacts + "/hover-desktop.png" });
      await page.keyboard.press("Tab");
      await page.getByRole("button", { name: "KAZ", exact: true }).focus();
      assert.notEqual(
        await page
          .getByRole("button", { name: "KAZ", exact: true })
          .evaluate((e: HTMLElement) => getComputedStyle(e).outlineStyle),
        "none",
      );
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(
      external,
      [],
      "landing fonts and assets must load locally",
    );
  } catch (e) {
    console.error(errors);
    await page
      .screenshot({ path: artifacts + "/failure.png", fullPage: true })
      .catch(() => {});
    throw e;
  } finally {
    await browser.close();
    server.closeAllConnections();
    await new Promise<void>((r) => server.close(() => r()));
  }
}
