# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: workspace.spec.ts >> keeps Select values centered and ordinary structure quiet
- Location: e2e\workspace.spec.ts:3649:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "center"
Received: "normal"
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - group "筛选条件" [ref=e5]:
    - dialog "弹出层" [active] [ref=e8]:
      - group "筛选" [ref=e10]:
        - generic [ref=e11]:
          - generic [ref=e12]:
            - text: 筛选
            - button "清除筛选" [ref=e15] [cursor=pointer]
          - generic [ref=e22]:
            - generic [ref=e32]:
              - generic [ref=e33]: 字段
              - button "字段 字段" [ref=e37] [cursor=pointer]:
                - generic [ref=e38]: 字段
              - combobox [ref=e43]
            - generic [ref=e45]:
              - generic [ref=e46]: 操作符
              - button "等于 操作符" [disabled] [ref=e50] [cursor=pointer]:
                - generic [ref=e51]: 等于
              - combobox [disabled] [ref=e56]
            - generic [ref=e58]:
              - generic [ref=e59]: 值
              - textbox "值" [disabled] [ref=e64]
            - 'button "移除: 新增条件" [ref=e67] [cursor=pointer]'
          - generic [ref=e72]:
            - button "新增条件" [ref=e75] [cursor=pointer]
            - generic [ref=e79]:
              - button "重置条件" [ref=e82] [cursor=pointer]
              - button "应用筛选" [ref=e86] [cursor=pointer]
    - button "取消" [ref=e89] [cursor=pointer]
  - link "跳到主要内容" [ref=e90] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e91]:
    - complementary [ref=e92]:
      - generic [ref=e93]:
        - link "SolutionBench 总览" [ref=e94] [cursor=pointer]:
          - /url: /overview
          - strong [ref=e101]: SolutionBench
        - button "收起导航" [expanded] [ref=e104] [cursor=pointer]
      - navigation "主导航" [ref=e109]:
        - link "总览" [ref=e110] [cursor=pointer]:
          - /url: /overview
        - link "方案模板" [ref=e115] [cursor=pointer]:
          - /url: /solution-templates
        - link "评测模板" [ref=e123] [cursor=pointer]:
          - /url: /evaluation-templates
        - link "数据集" [ref=e129] [cursor=pointer]:
          - /url: /datasets
        - link "任务" [ref=e136] [cursor=pointer]:
          - /url: /tasks
        - link "方案" [ref=e149] [cursor=pointer]:
          - /url: /solutions
        - link "评测计划" [ref=e154] [cursor=pointer]:
          - /url: /plans
        - link "定时任务" [ref=e160] [cursor=pointer]:
          - /url: /schedules
        - link "运行结果" [ref=e167] [cursor=pointer]:
          - /url: /runs
    - generic [ref=e173]:
      - banner [ref=e174]:
        - generic [ref=e175]:
          - generic [ref=e176]: 本地工作台
          - strong [ref=e177]: 方案模板
        - generic [ref=e178]:
          - generic [ref=e179]: 数据已加载
          - button "切换语言" [ref=e183] [cursor=pointer]:
            - generic [ref=e184]: EN
          - button "刷新全部数据" [ref=e192] [cursor=pointer]:
            - generic [ref=e193]: 刷新
      - main [ref=e200]:
        - generic [ref=e201]:
          - generic [ref=e202]:
            - generic [ref=e204]:
              - generic [ref=e205]:
                - heading "方案模板" [level=1] [ref=e206]
                - button "帮助：方案模板" [ref=e209] [cursor=pointer]
              - generic [ref=e214]: 1 个不可变模板版本
            - generic [ref=e216]:
              - button "导入模板" [ref=e219] [cursor=pointer]
              - button "创建模板" [ref=e226] [cursor=pointer]
          - generic [ref=e229]:
            - heading "模板目录" [level=2] [ref=e233]
            - generic [ref=e237]:
              - generic [ref=e238]:
                - generic [ref=e239]: 选择当前页全部模板
                - generic [ref=e240]:
                  - button "搜索" [ref=e246] [cursor=pointer]
                  - button "筛选条件" [expanded] [pressed] [ref=e253] [cursor=pointer]
                  - button "列" [ref=e259] [cursor=pointer]
              - region [ref=e263]:
                - table [ref=e264]:
                  - caption [ref=e265]: 选择当前页全部模板
                  - rowgroup [ref=e266]:
                    - row [ref=e267]:
                      - columnheader [ref=e268]:
                        - checkbox "选择当前页全部模板" [ref=e274]
                      - columnheader [ref=e276]:
                        - button "名称" [ref=e280] [cursor=pointer]
                      - columnheader [ref=e285]:
                        - button "执行方式" [ref=e289] [cursor=pointer]
                      - columnheader [ref=e294]:
                        - button "版本来源" [ref=e298] [cursor=pointer]
                      - columnheader [ref=e303]:
                        - button "参数数量" [ref=e307] [cursor=pointer]
                      - columnheader [ref=e312]:
                        - button "版本" [ref=e316] [cursor=pointer]
                  - rowgroup [ref=e321]:
                    - row [ref=e322] [cursor=pointer]:
                      - cell [ref=e323]:
                        - checkbox "选择模板 OpenAI Compatible Chat" [ref=e329]
                      - cell [ref=e331]:
                        - generic [ref=e332]:
                          - button "编辑 OpenAI 兼容对话" [ref=e335]:
                            - generic [ref=e336]: OpenAI 兼容对话
                          - button "帮助：OpenAI 兼容对话" [ref=e344]
                      - cell "OpenAI 兼容" [ref=e349]
                      - cell "内置" [ref=e350]
                      - cell "3" [ref=e353]
                      - cell "v1" [ref=e354]
```

# Test source

```ts
  2187 |     await rowButton.click();
  2188 |     await expect(page.getByText(/Case evidence unavailable/)).toBeVisible({ timeout: 15000 });
  2189 |     await expect(page.locator(".case-detail")).toHaveCount(0);
  2190 |     includeUsageMetric = false;
  2191 |     await page.reload();
  2192 |     await expect(page.locator(".result-metric")).toHaveCount(1);
  2193 |     await expect(tabs).toHaveText(language === "en" ? ["Summary", "Case results"] : ["摘要", "个案结果"]);
  2194 |     await expect(page.locator(".usage-summary, .event-timeline")).toHaveCount(0);
  2195 |   });
  2196 | }
  2197 | 
  2198 | test("classification execution waits for completion and refreshes terminal matrix", async ({ page }) => {
  2199 |   await mockWorkspace(page, true);
  2200 |   let completed = false;
  2201 |   let decisionRequests = 0;
  2202 |   await page.route("**/api/v1/plans/plan-1/executions**", (route) => route.fulfill({ json: { items: [{ id: "execution-live", status: completed ? "succeeded" : "running", item_count: 1, created_at: "2026-10-15T00:00:00Z" }] } }));
  2203 |   await page.route("**/api/v1/plan-executions/execution-live/matrix**", (route) => route.fulfill({ json: { items: [{ id: "item-1", solution_id: "sol-1", run_id: "run-1", status: completed ? "succeeded" : "queued", repetition: 0, random_seed: 42 }] } }));
  2204 |   await page.route("**/api/v1/plan-executions/execution-live/decision-report", (route) => {
  2205 |     decisionRequests += 1;
  2206 |     return route.fulfill({ json: { report: { candidates: [], warnings: [] } } });
  2207 |   });
  2208 |   await page.goto("/plans/plan-1");
  2209 |   await page.getByRole("dialog").getByRole("tab", { name: "执行与结果", exact: true }).click();
  2210 |   await expect(page.getByText("等待执行完成后生成决策证据", { exact: true })).toBeVisible();
  2211 |   await expect(page.locator(".matrix-card")).toContainText("排队中");
  2212 |   expect(decisionRequests).toBe(0);
  2213 |   completed = true;
  2214 |   await expect(page.locator(".matrix-card")).toContainText("已完成", { timeout: 10000 });
  2215 |   await expect(page.getByText("没有候选证据", { exact: true })).toBeVisible();
  2216 |   expect(decisionRequests).toBe(1);
  2217 |   await expect(page.getByText("等待执行完成后生成决策证据", { exact: true })).toHaveCount(0);
  2218 | });
  2219 | 
  2220 | async function waitForDrawerSettled(page: import("@playwright/test").Page) {
  2221 |   await page.waitForFunction(() => {
  2222 |     const dialog = document.querySelector('[role="dialog"]');
  2223 |     if (!dialog) return false;
  2224 |     const bounds = dialog.getBoundingClientRect();
  2225 |     return Math.abs(bounds.right - window.innerWidth) <= 1 && bounds.left >= -1;
  2226 |   });
  2227 | }
  2228 | 
  2229 | async function waitForStablePaint(page: import("@playwright/test").Page) {
  2230 |   await page.waitForFunction(() => document.getAnimations().every(animation =>
  2231 |     animation.playState !== "running" || animation.effect?.getComputedTiming().iterations === Infinity
  2232 |   ));
  2233 |   await page.waitForFunction(
  2234 |     () => document.querySelectorAll('[data-row-entrance-state="entering"]').length === 0
  2235 |   );
  2236 |   await page.evaluate(
  2237 |     () =>
  2238 |       new Promise<void>((resolve) => {
  2239 |         window.requestAnimationFrame(() => {
  2240 |           window.requestAnimationFrame(() => resolve());
  2241 |         });
  2242 |       })
  2243 |   );
  2244 | }
  2245 | 
  2246 | async function waitForTabContentHeight(page: import("@playwright/test").Page) {
  2247 |   await page.waitForFunction(() => {
  2248 |     const contents = document.querySelector('[data-slot="tabs-contents"]');
  2249 |     if (!contents) return true;
  2250 |     return contents.clientHeight + 1 >= contents.scrollHeight;
  2251 |   });
  2252 | }
  2253 | 
  2254 | async function expectSelectValuesCentered(
  2255 |   root: import("@playwright/test").Page | import("@playwright/test").Locator
  2256 | ) {
  2257 |   const triggers = root.locator('[data-slot="select-trigger"]:visible');
  2258 |   await expect(triggers.first()).toBeVisible();
  2259 |   const count = await triggers.count();
  2260 |   expect(count).toBeGreaterThan(0);
  2261 | 
  2262 |   for (let index = 0; index < count; index += 1) {
  2263 |     const metrics = await triggers.nth(index).evaluate((trigger) => {
  2264 |       const value = trigger.querySelector('[data-slot="select-value"]');
  2265 |       const indicator = trigger.querySelector(":scope > svg");
  2266 |       if (!(value instanceof HTMLElement)) {
  2267 |         return { hasValue: false };
  2268 |       }
  2269 |       const triggerBox = trigger.getBoundingClientRect();
  2270 |       const valueBox = value.getBoundingClientRect();
  2271 |       const indicatorBox = indicator?.getBoundingClientRect();
  2272 |       const center = (box: DOMRect) => (box.top + box.bottom) / 2;
  2273 |       return {
  2274 |         hasValue: true,
  2275 |         alignItems: getComputedStyle(trigger).alignItems,
  2276 |         valueDisplay: getComputedStyle(value).display,
  2277 |         valueOverflow: getComputedStyle(value).overflow,
  2278 |         valueTextOverflow: getComputedStyle(value).textOverflow,
  2279 |         centerDelta: Math.abs(center(triggerBox) - center(valueBox)),
  2280 |         indicatorDelta: indicatorBox
  2281 |           ? Math.abs(center(triggerBox) - center(indicatorBox))
  2282 |           : 0
  2283 |       };
  2284 |     });
  2285 | 
  2286 |     expect(metrics.hasValue).toBe(true);
> 2287 |     expect(metrics.alignItems).toBe("center");
       |                                ^ Error: expect(received).toBe(expected) // Object.is equality
  2288 |     expect(["block", "flex"]).toContain(metrics.valueDisplay);
  2289 |     expect(metrics.valueOverflow).toBe("hidden");
  2290 |     expect(metrics.valueTextOverflow).toBe("ellipsis");
  2291 |     expect(metrics.centerDelta).toBeLessThanOrEqual(1);
  2292 |     expect(metrics.indicatorDelta).toBeLessThanOrEqual(1);
  2293 |   }
  2294 | }
  2295 | 
  2296 | function isDarkColor(color: string) {
  2297 |   const values = color.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  2298 |   if (values.length < 3) return false;
  2299 |   return (values[0] + values[1] + values[2]) / 3 < 100;
  2300 | }
  2301 | 
  2302 | async function expectQuietStructure(page: import("@playwright/test").Page) {
  2303 |   const structure = await page.evaluate(() => {
  2304 |     const selectors = [
  2305 |       ".app-toolbar",
  2306 |       ".page-header",
  2307 |       ".workbench-section-header",
  2308 |       ".resource-table-shell",
  2309 |       ".resource-data-table thead th",
  2310 |       ".resource-data-table tbody td",
  2311 |       ".brand-lockup",
  2312 |       ".nav-group + .nav-group"
  2313 |     ];
  2314 |     return selectors.flatMap((selector) => {
  2315 |       const element = document.querySelector(selector);
  2316 |       if (!element) return [];
  2317 |       const style = getComputedStyle(element);
  2318 |       return [
  2319 |         {
  2320 |           selector,
  2321 |           top: style.borderTopWidth !== "0px" ? style.borderTopColor : "",
  2322 |           right: style.borderRightWidth !== "0px" ? style.borderRightColor : "",
  2323 |           bottom: style.borderBottomWidth !== "0px" ? style.borderBottomColor : "",
  2324 |           left: style.borderLeftWidth !== "0px" ? style.borderLeftColor : ""
  2325 |         }
  2326 |       ];
  2327 |     });
  2328 |   });
  2329 | 
  2330 |   for (const boundary of structure) {
  2331 |     for (const color of [boundary.top, boundary.right, boundary.bottom, boundary.left]) {
  2332 |       expect(isDarkColor(color), `${boundary.selector} uses a dark structural border`).toBe(false);
  2333 |     }
  2334 |   }
  2335 | 
  2336 |   const resourceTable = page.locator(".resource-table-shell");
  2337 |   if ((await resourceTable.count()) > 0) {
  2338 |     expect(
  2339 |       await resourceTable.evaluate((element) => getComputedStyle(element).borderTopWidth)
  2340 |     ).toBe("0px");
  2341 |   }
  2342 | }
  2343 | 
  2344 | async function expectThemePalette(page: import("@playwright/test").Page) {
  2345 |   const violations = await page.evaluate(() => {
  2346 |     const tokenNames = [
  2347 |       "--ink",
  2348 |       "--ink-soft",
  2349 |       "--muted",
  2350 |       "--paper",
  2351 |       "--surface",
  2352 |       "--surface-subtle",
  2353 |       "--line",
  2354 |       "--line-strong",
  2355 |       "--divider",
  2356 |       "--accent",
  2357 |       "--accent-strong",
  2358 |       "--accent-soft",
  2359 |       "--success",
  2360 |       "--success-soft",
  2361 |       "--warning",
  2362 |       "--warning-soft",
  2363 |       "--danger",
  2364 |       "--danger-soft"
  2365 |     ];
  2366 |     const hexRgb = (value: string) => {
  2367 |       const hex = value.replace("#", "").trim();
  2368 |       if (!/^[0-9a-f]{6}$/i.test(hex)) return "";
  2369 |       return [
  2370 |         Number.parseInt(hex.slice(0, 2), 16),
  2371 |         Number.parseInt(hex.slice(2, 4), 16),
  2372 |         Number.parseInt(hex.slice(4, 6), 16)
  2373 |       ].join(",");
  2374 |     };
  2375 |     const root = getComputedStyle(document.documentElement);
  2376 |     const allowedRgb = new Set(
  2377 |       [
  2378 |         "#000000",
  2379 |         "#ffffff",
  2380 |         ...tokenNames.map((name) => root.getPropertyValue(name).trim())
  2381 |       ]
  2382 |         .filter(Boolean)
  2383 |         .map(hexRgb)
  2384 |     );
  2385 | 
  2386 |     const allowed = (value: string) => {
  2387 |       if (value === "transparent") return true;
```