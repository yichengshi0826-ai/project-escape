# Project Escape V1 中期复盘

**日期**：2026-06-19  
**范围**：当前个人站原型  
**判断**：不要重开一套全站设计。这个站已经有足够清晰的身份感，剩下的工作应该围绕发布面收口，而不是再发明第二个项目。

## 当前判断

项目里最强的部分已经成立：

- 首页已经有明确的暗场 / 物件索引方向，而不是普通开发者作品集网格。
- `/music` 是当前最强的技术和体验证明：它已经是一个可部署的 Three.js 独立路由，有 Blender 生成的 GLB、空白 album/poster 替换槽位契约、12 个交互目标、键盘支持、直接 canvas QA、移动端检查，以及生产资产清理。
- AI 已经有连贯的本地 WebGL signal-field 方向，不再依赖第三方 embed。
- 仓库里已经有很强的过程记录：设计方向、QA notes、changelog、public runtime validation、release checks。

薄弱点不是审美，也不是野心。薄弱点是发布焦点。

如果接下来的 50% 继续往 Music 里加细节，这个站会变得很惊艳但不均衡：一个房间像完成品，作品集叙事、首页路径、非 Music 频道和 demo 说明却仍然像临时状态。对 v1 来说，这是错误的取舍。

## V1 命题

V1 应该发布成：

> 一个电影感个人站切片：强物件索引首页 + 一个旗舰 3D Music 世界 + 一个 polished AI signal 页面 + 其他频道的诚实预览状态。

这已经足够展示审美、技术深度和迭代纪律。它不需要每个频道都有完整世界。

## 应该停止

- v1 前不要继续给 `/music` 增加新物件、音频播放、真实 album cover、真实 poster artwork 或更多 mascot pose pass。
- v1 发布打包前，不要启动新的 Aimee-style R3F channel worlds。
- 不要要求 Fashion、Philosophy、Game、Profile 在 v1 里达到 Music 的深度。
- 不要加入明显教程文字或解释性 UI 来证明交互。体验应该继续保持物理、克制。
- v1 前不要大规模重构 `prototype/src/App.jsx`，除非有阻塞 build 或 QA 的 bug。

## 应该完成

剩下 50% 应该收口这些表面：

1. **锁定发布范围**  
   明确定义 v1 包含什么、不包含什么。保留 Music 的空白槽位契约和无音频范围。

2. **首页可发布性**  
   确保物件索引首页作为第一屏成立，能打开 AI，能进入 Music，并且 placeholder 频道不会像坏掉。

3. **最低频道完整度**  
   AI 和 Music 是真实 featured channels。Fashion、Philosophy、Game、Profile 可以是诚实的 v1 archive previews，但文案和返回路径要 polished。

4. **QA 平衡**  
   保留 `npm run verify:music` 作为 Music 的硬门槛。为 homepage、AI、direct `/music`、mobile、static-host fallback 补轻量发布检查。

5. **面试包装**  
   更新 README 和 demo script，让 reviewer 明白什么是真实完成的，什么是刻意留白，以及这个项目为什么是可信的 AI application portfolio artifact。

6. **部署证据**  
   产出一个可部署 build、最终截图和短 release note。不要声称 game prototype 已完成。

## 推荐 V1 切法

### 必须发布

- 首页 object index 能正常渲染和路由。
- AI 页面能打开和返回。
- Music 页面能通过首页点击进入，也能直接访问 `/music`。
- Music 空白槽位保持稳定并有文档说明。
- Fashion、Philosophy、Game、Profile 打开后是清晰的 v1 preview states，或明确标记为未来方向，但不能像 broken links。
- 移动端没有页面级横向溢出。
- build 和 release checks 通过。
- README、demo script、changelog、QA notes 与真实构建一致。

### 应该发布

- 一组最终截图：homepage、AI、Music desktop、Music mobile。
- 一条 v1 release note 或 devlog entry，解释这次发布切法。
- 一个简短的 “next after v1” 部分，说明 Aimee-style channel worlds 和 game prototype discovery 会放到 v1 之后。

### 必须延后

- 真实 album/poster artwork。
- 音频播放。
- Fashion、Game、Profile、Philosophy 的完整 3D 空间。
- 可玩的 game slice。
- R3F migration。
- 全面组件重构。

## 置信度

96/100

唯一实质不确定点是最终 public host 的选择，以及 v1 前是否要放真实个人联系方式 / profile 文案。这不阻塞 release spec，因为可以在执行阶段使用安全的 placeholder 文案并进行人工 review。

