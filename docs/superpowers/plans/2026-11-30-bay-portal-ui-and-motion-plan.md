# 海南大学 2027 计算机 408 考研导航 · 现代海湾门户与全动作动画实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将全站重构为「琼州深海青顶栏 × 洁净暖白卡片」现代高校门户风格，彻底修复 Windows 宋体降级、首屏失衡、圆角顶边撕裂、科目折行、内页卡片扁平退化与弹窗右边缘穿帮，并为所有 10 类用户动作建立流畅、可打断、可无障碍降级的动画编排。

**Architecture:** 清理整合 `styles.css` 历史多代层叠规则为单一清晰的门户样式层与 GPU 动效层；在 `index.html` 与 8 个内页更新深海青 `theme-color` 并于首页构建「左行动核心 + 右悬浮暖白状态仪」双栏驾驶台；在 `app.js` 为时间轴筛选补全高度平滑过渡与卡片错落入场动画。

**Tech Stack:** 原生 HTML5、CSS3（Grid/Container Queries/View Transitions/`@supports (interpolate-size: allow-keywords)`/`@supports (animation-timeline: view())`）、零依赖 ES6/CommonJS、Node.js `node:test`、Chromium DevTools Protocol 无头浏览器验收。

**Spec:** `docs/superpowers/specs/2026-11-30-bay-portal-ui-and-motion-design.md`

## Global Constraints

- 不得引入任何前端框架、打包构建工具、CSS 预处理器或第三方运行时库；保持全站 CSP `default-src 'self'` 严格离线可用。
- 保留全部 21 个 `data-check-id`、localStorage 键名 `hainanu-2027-kaoyan-progress-v1`、17 个里程碑 ID 与全部核对日期逻辑。
- 全站 9 页必须保留唯一的 `<h1>`、跳过链接、共享免责声明页尾及 `class="site-nav-link"` 全局导航链接（每页 8 个）。
- 保留全部既有动画测试边界：`dialog-in`/`dialog-out` 可测量且可中途打断；`prefers-reduced-motion: reduce` 下所有动画时长降为近零（无 >1ms 运行动画）；`.guide-dialog` 内不放置无限循环阻止 `getAnimations()` 收敛的入场动画；`@media print` 隐藏装饰性 SVG 并还原干净白底黑字讲义。
- `styles.css` 不得重新引入 `content-visibility` 非零过渡时长（必须保持 `0s <duration> allow-discrete` 与 `[open]` 下 `transition-delay: 0s`）。

---

### Task 1: 补充样式与全动作动画回归测试（TDD RED）

**Files:**
- Modify: `tests/styles.test.cjs:54-63`
- Modify: `tests/card-navigation.browser.cjs:104-112`

**Interfaces:**
- Consumes: `styles.css` CSS 变量、`@keyframes` 规则与 `@media` 门禁。
- Produces: 对现代无衬线字体栈、深海青门户色板、弹窗遮罩无 `scrollbar-gutter` 露底条、2×2 科目网格及全动作动画关键帧的自动化回归断言。

- [ ] **Step 1: 在 `tests/styles.test.cjs` 中写入失败断言**

修改 `tests/styles.test.cjs` 第 54 行起的主题测试并新增全动作动画与布局防回退断言：

```js
test('bay portal theme uses crisp sans headings, deep bay header tokens, and clean modal backdrop', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '..', 'styles.css'), 'utf8');

  assert.doesNotMatch(css, /Songti SC|SimSun/i, 'headings must not fall back to jagged Windows SimSun');
  assert.match(css, /--paper:\s*#f6f4ed\b/i, 'theme must use warm ivory canvas background');
  assert.match(css, /--deep:\s*#0b3a3d\b/i, 'theme must use deep Qiongzhou bay teal token');
  assert.match(css, /--teal:\s*#0e7c75\b/i, 'theme must define interactive sea-teal token');
  assert.match(css, /--beacon:\s*#e06a43\b/i, 'theme must define coral beacon alert token');

  const dialogOpenBlock = css.match(/html\.guide-dialog-open\s*\{[^}]*\}/);
  assert.ok(dialogOpenBlock, 'modal scroll lock rule must exist');
  assert.doesNotMatch(dialogOpenBlock[0], /scrollbar-gutter:\s*stable/, 'scrollbar-gutter: stable leaves an uncovered gutter strip beside dialog::backdrop');

  const printMedia = css.slice(css.lastIndexOf('@media print'));
  assert.match(printMedia, /\.hero-contours\b/, 'print stylesheet must hide decorative bathymetric contour SVGs');
  assert.match(printMedia, /\.bay-rings\b/, 'print stylesheet must hide decorative bay compass rings');
});

test('graceful motion choreography defines hero entrance, nav drop, card lift, checkbox spring, and reduced-motion reset', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '..', 'styles.css'), 'utf8');

  assert.match(css, /@keyframes\s+hero-rise\b/, 'homepage hero elements must animate cleanly on entry');
  assert.match(css, /@keyframes\s+nav-drop\b/, 'desktop grouped nav disclosures must glide open smoothly');
  assert.match(css, /@keyframes\s+ring-drift\b/, 'bay header decorative rings must have subtle ambient motion');
  assert.match(css, /\.guide-panel\s+\.program-card\s+\.subject-row\s*\{[^}]*repeat\(2,\s*minmax\(0,\s*1fr\)\)/, 'program subject grid inside cards must use 2x2 layout to prevent wrapped Chinese labels');
});
```

- [ ] **Step 2: 在 `tests/card-navigation.browser.cjs` 写入双栏驾驶台与时间轴筛选动画检查**

在 `tests/card-navigation.browser.cjs` 首页检查后补充确认 `.home-hero` 在 `1440px` 呈左右双栏（`.voyage-card` 右边界在 `.home-hero-copy` 右侧），且 `.guide-panel .subject-row > span` 高度均为单行不折行；并检查时间轴筛选切换可见节点时无横向溢出。

```js
    if (width === 1440) {
      const heroDeck = await evaluate(`(() => {
        const copy = document.querySelector('.home-hero-copy').getBoundingClientRect();
        const card = document.querySelector('.voyage-card').getBoundingClientRect();
        return { splitColumns: card.left >= copy.right - 4, topAligned: Math.abs(card.top - copy.top) < 120 };
      })()`);
      assert.deepEqual(heroDeck, { splitColumns: true, topAligned: true }, 'desktop hero must balance action column and voyage instrument side-by-side');
    }
```

- [ ] **Step 3: 运行 `node --test tests/styles.test.cjs` 确认 RED**

Run: `node --test tests/styles.test.cjs`
Expected: FAIL（`Songti SC`/`SimSun` 仍存在、`scrollbar-gutter: stable` 存在、缺少 `hero-rise` 与 `nav-drop`）。

---

### Task 2: 升级首页双栏驾驶台与全站 9 页深海青 `theme-color`

**Files:**
- Modify: `index.html:1-194`
- Modify: `programs.html:8`, `scores.html:8`, `preparation.html:8`, `timeline.html:8`, `application.html:8`, `materials.html:8`, `updates.html:8`, `sources.html:8`

**Interfaces:**
- Produces: `<header class="site-header" id="top">` 内包含 `<nav class="site-nav">` 与 `<section class="home-hero">`（仅首页），`.home-hero` 内含 `.bay-rings` 装饰 SVG、`.home-hero-grid`（左 `.home-hero-copy` 含 `#current-stage-name` / `#current-stage-detail` / `#current-task-link` / `#current-deadline`；右 `.voyage-card` 含 `.voyage-strip` 5 段航线、下一节点 `#next-stage-name` / `#next-stage-date`、全站 21 项进度条 `#progress-count` / `#progress-bar` / `#progress-text`、`.manage-progress` `#reset-progress` 与 `#storage-session-warning`）。
- Consumes: `app.js` `PageProgress` 的 DOM ID 与 `data-voyage-segment` 属性。

- [ ] **Step 1: 更新 9 个 HTML 页面的 `<meta name="theme-color" content="#073136">`**

将全站 9 个 HTML 页面的 `theme-color` 更新为与琼州深海青顶栏一致的 `#073136`。

- [ ] **Step 2: 重构 `index.html` 的 `<header class="site-header">` 与 `<main id="main-content">`**

将 `index.html` 的 `.home-hero` 移入 `<header class="site-header" id="top">` 与 `.site-nav` 共享 unbroken 深海青渐变化画布与 `.bay-rings` 罗盘轨迹环；按 `.home-hero-grid` 左右分栏组织左行动区与右悬浮 `.voyage-card`；下方 `<main id="main-content" class="home-dashboard">` 放置：
1. `.home-section.home-reference`（「专业航线与往届分数标尺」，左卡用 `2×2` `.reference-chips` 展示 `101 政治 / 201·204 英语 / 301·302 数学 / 408 统考`，右卡用 `.reference-metrics` 展示三专业中位数）。
2. `.home-section.home-checklist`（左区提炼「航行行动清单」说明与「查阅报名前提醒」入口，右区 2×2 四张 `.task-link` 卡片直达时间轴、备考、报名流程、材料清单）。
3. `.home-section.home-notices.compact-updates`（最新 3 条官方动态雷达台）。

- [ ] **Step 3: 运行 `node --test tests/smoke.test.cjs` 验证 HTML 结构合约**

Run: `node --test tests/smoke.test.cjs`
Expected: PASS（唯一 `<h1>`、8 个 `.site-nav-link`、`brand[aria-current="page"]`、21 个唯一 `data-check-id`、全部内链可达）。

---

### Task 3: 为 `app.js` 补齐时间轴筛选流畅动画（TDD RED → GREEN）

**Files:**
- Modify: `tests/app.test.cjs`
- Modify: `app.js:1165-1195`

**Interfaces:**
- Consumes: `createContentTransition`, `filterTimeline`, `window.matchMedia`.
- Produces: `initTimelineFilters(root)` 在点击筛选按钮时通过 `ContentTransition` 平滑缩放 `.timeline-list` 高度，并在 `prefers-reduced-motion: no-preference` 时为显示的 `.timeline-item` 播放错落淡入上浮动画。

- [ ] **Step 1: 在 `tests/app.test.cjs` 写入失败单元测试**

在 `tests/app.test.cjs` 新增测试，构造带 `animate` 记录器与 `parentElement` 的 fake `.timeline-list` 与 `[data-milestone-id]` 条目，在 `prefers-reduced-motion: no-preference` 下点击筛选按钮，断言：
1. 被过滤项同步设置 `hidden = true`、可见项同步设置 `hidden = false` 并更新 `aria-pressed`；
2. 可见项调用了 `.animate(...)` 播放渐入上浮关键帧；
3. 切换为 `prefers-reduced-motion: reduce` 时不触发任何 `.animate(...)` 调用。

- [ ] **Step 2: 运行新增测试确认 RED**

Run: `node --test --test-name-pattern="timeline filters animate visible items" tests/app.test.cjs`
Expected: FAIL（`initTimelineFilters` 尚未调用动画）。

- [ ] **Step 3: 在 `app.js` 实现流畅的时间轴筛选过渡**

在 `initTimelineFilters(root)` 中：
- 获取 `.timeline-list`，建立 `createContentTransition(timelineList)`；
- 在点击事件中通过 `transition(() => { ... })` 同步切换所有节点的 `hidden` 状态与 `is-last-visible`；
- 当 `window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches` 成立时，对本次展示出来的可见节点调用短促的 GPU 动画（`[{ opacity: 0, transform: 'translateY(10px) scale(.985)' }, { opacity: 1, transform: 'none' }]`，`duration: 220, delay: Math.min(idx * 28, 140), easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards'`），同时先取消节点上遗留的旧筛选动画；并在 `beforeprint` 时取消所有进行中的卡片动画。

- [ ] **Step 4: 运行 `node --test tests/app.test.cjs` 验证 GREEN**

Run: `node --test tests/app.test.cjs`
Expected: PASS。

---

### Task 4: 清理整合 `styles.css` 实现「海湾深青门户 × 全动作动画」

**Files:**
- Modify: `styles.css`（整合清理第 940–1080 行与第 1420 行至末尾的历史多层覆盖，保留第 1–939 行核心基础与第 1082–1348 行弹层结构并修正缺陷）
- Modify: `docs/界面优化方案.md`（同步为最新确认的门户规范）

**Interfaces:**
- Consumes: `index.html` 与 8 个内页结构、`app.js` 状态属性、`guide-notices.js` 选择器。
- Produces: 干净单层的海湾深青顶栏 + 暖白卡片门户主题 + 全部 10 类流畅交互动画 + 无穿帮弹层。

- [ ] **Step 1: 清理 `styles.css` 冲突层并落地门户配色、字体与布局修复**

具体覆盖点：
1. **去掉 `scrollbar-gutter: stable` 穿帮**：将第 1084 行 `html.guide-dialog-open { overflow: hidden; scrollbar-gutter: stable; }` 改为 `html.guide-dialog-open { overflow: hidden; }`。
2. **清除第 940–1080 行与第 1420–2253 行冲突旧层**：重写为单一、条理清晰的门户视觉层：
   - 无衬线清晰字体栈（绝不出现 `Songti SC`/`SimSun`），等宽数字 `tabular-nums`；
   - `--paper: #f6f4ed; --deep: #0b3a3d; --teal: #0e7c75; --beacon: #e06a43; --mist: #eaeee9; --white: #ffffff; --line: #dde2dc;`;
   - 深海青渐变 `.site-header`（带 `.bay-rings` 轨道线条与柔光），透明分隔线的 `.site-nav`（含桌面 `.nav-group` 下拉面板）、首页双栏 `.home-hero-grid`（左行动区 + 右悬浮暖白 `.voyage-card`）与 8 个内页 `.page-hero` + 暖白 `.page-progress`；
   - 卡片顶部纯平 `::before` 3px 色条（`overflow: hidden`），消除圆角弯刺；
   - `.program-grid` 三列卡内 `.subject-row` 在全尺寸与 `.guide-panel` 均采用 `repeat(2, minmax(0, 1fr))` 防折行；
   - 恢复材料双列打卡卡片、分数三栏柱状分布卡片、备考深青+暖白双卡、风险雷达多列网格、时间轴弹层 3 列紧凑航标网格、亮色调官方动态雷达控制台；
   - 弹层顶部深海青抬头 + 玻璃关闭/返回圆按钮（仅 `:focus-visible` 显示聚焦圈）。

- [ ] **Step 2: 编写全动作流畅动画层（`@media screen and (prefers-reduced-motion: no-preference)`）**

完整编排全部 10 类交互动作：
1. `@keyframes hero-rise`（首屏要素 `45ms` 错落上浮入场）+ `@keyframes ring-drift`（`.bay-rings` 轻柔漂移）+ `@keyframes beacon-pulse`（`.identity-beacon` 与当前航段微光呼吸）；
2. `@supports (animation-timeline: view())`（`.reference-card`、`.task-link`、`.live-updates-console` 滚入视口浮现）；
3. `@keyframes nav-drop` + `.nav-group::details-content`（`content-visibility: 0s 160ms allow-discrete`；`[open]` 延迟 `0s`）+ 手机抽屉 `block-size` 丝滑过渡；
4. 卡片悬停轻抬、箭头右推 `3px`、全局按钮/卡片 `:active { scale: .975 }` 弹性回弹、`#progress-bar` `480ms` 平滑进度推进；
5. `.guide-dialog` 空间放大/缩小开闭与卡片间左右方向切换；
6. `.reading-tabs` 胶囊平滑切换 + `pane-in` 滑入（`opacity: 0 -> 1`）+ `ContentTransition` 高度连续过渡；
7. 时间轴筛选高度自适应与节点详情双向过渡；
8. `.checklist-item` 复选框弹性放大打勾与柔和染色；
9. 官方动态 `NoticeSelect` 菜单顺滑展开/箭头翻转、列表刷新淡入、同步按钮脉冲；
10. `<details>` `interpolate-size: allow-keywords` 平滑伸缩 + `@view-transition { navigation: auto; }`。
并确认 `@media (prefers-reduced-motion: reduce)` 和 `@media print` 完整覆盖。

- [ ] **Step 3: 同步更新 `docs/界面优化方案.md` 指向并对齐最新门户规范**

- [ ] **Step 4: 运行 `node --test tests/styles.test.cjs` 验证 GREEN**

Run: `node --test tests/styles.test.cjs`
Expected: PASS（全通过）。

---

### Task 5: 重建静态产物、跑通全量测试与逐张实机截图视觉验收

**Files:**
- Generated: `public/*`（via `npm run build:vercel`）, `artifacts/card-navigation/*.png`（via `npm run test:browser`）

- [ ] **Step 1: 统一换行符并执行 `npm run build:vercel`**

Run: `node -e "const fs = require('node:fs'); for (const f of ['styles.css','app.js','index.html','tests/styles.test.cjs','tests/app.test.cjs','tests/card-navigation.browser.cjs','docs/界面优化方案.md','docs/superpowers/plans/2026-11-30-bay-portal-ui-and-motion-plan.md']) { fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\r?\n/g, '\r\n'), 'utf8'); }"; npm run build:vercel; git diff --check`
Expected: Exit 0，无任何 whitespace/CRLF 警告。

- [ ] **Step 2: 运行完整无头浏览器回归测试与全部 519+ 单元/集成测试**

Run: `npm run test:browser && npm run check`
Expected: `PASS: 28 desktop/mobile panels...` 与 `# fail 0`。

- [ ] **Step 3: 使用 `read_file` 逐张人工视觉复查关键实机截图**

检查 `home-1440.png`, `home-768.png`, `home-390.png`, `deadline-urgent-390.png`, `programs-1440.png`, `programs-390.png`, `scores-1440.png`, `direct-preparation-1440.png`, `preparation-1440.png`, `materials-1440.png`, `timeline-1440.png`, `application-1440.png`, `updates-1440.png`, `updates-390.png`, `sources-1440.png`，确认：无宋体降级、首屏双栏平衡、圆角顶条平顺、科目 `2×2` 无折行、弹层右边缘无穿帮白条、各内页卡片层次分明。
