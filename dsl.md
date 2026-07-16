# 🎧 Player UI DSL — Final Spec v1.0

---

# 🧠 设计目标

本 DSL 用于描述播放器 UI + 行为，具备：

* 动态 UI 渲染（Flutter / Web）
* 数据绑定（PlayerState）
* 行为系统（Action DSL）
* 主题系统（Design Tokens）
* 可扩展组件机制（Registry）

---

# 🧩 一、顶层结构（固定）

```json
{
  "version": "1.0.0",
  "meta": {},
  "theme": {},
  "bindings": {},
  "layout": {}
}
```

---

## 字段说明

| 字段       | 类型     | 必填 | 说明    |
| -------- | ------ | -- | ----- |
| version  | string | ✅  | DSL版本 |
| meta     | object | ❌  | 主题信息  |
| theme    | object | ❌  | 设计系统  |
| bindings | object | ❌  | 数据绑定  |
| layout   | Node   | ✅  | UI结构  |

---

# 🧱 二、Node 标准（统一协议）

```json
{
  "id": "node_1",
  "type": "text",
  "props": {},
  "style": {},
  "children": [],
  "visible": true,
  "actions": {},
  "animation": {}
}
```

---

## 字段规范

| 字段        | 类型                   | 说明   |
| --------- | -------------------- | ---- |
| id        | string               | 唯一   |
| type      | string               | 组件类型 |
| props     | object               | 功能参数 |
| style     | object               | UI样式 |
| children  | Node[]               | 子节点  |
| visible   | boolean / expression | 显示控制 |
| actions   | ActionMap            | 行为   |
| animation | object               | 动画   |

---

# 🎨 三、Theme 系统（Token）

```json
{
  "theme": {
    "tokens": {
      "primary": "#FF3B30",
      "textPrimary": "#FFFFFF",
      "radius": 16
    }
  }
}
```

---

## 使用方式

```json
{
  "style": {
    "color": "$textPrimary",
    "radius": "$radius"
  }
}
```

---

# 🔗 四、Binding 系统

```json
{
  "bindings": {
    "title": "player.title",
    "artist": "player.artist",
    "progress": "player.progress",
    "audioUrl": "player.url"
  }
}
```

---

## 使用规则

```json
{
  "props": {
    "text": "{{title}}"
  }
}
```

---

# ⚡ 五、表达式系统

支持：

* 变量：{{title}}
* 条件：{{player.isPlaying}}
* 三元表达式

---

## 示例

```json
{
  "visible": "{{player.isPlaying}}"
}
```

```json
{
  "style": {
    "color": "{{player.isPlaying ? '#fff' : '#999'}}"
  }
}
```

---

# 🎛 六、组件类型（最终版 v1）

## 1️⃣ Layout

* container
* row
* column
* stack

---

## 2️⃣ Content

* cover
* text
* marquee_text

---

## 3️⃣ Player Core

* progress
* controls
* play_button

---

## 4️⃣ Interaction（核心）

* icon_button ⭐（统一交互入口）

---

# ⚠️ 说明

❌ 不提供：

* download_button
* ringtone_button

✅ 统一使用：
icon_button + action

---

# 🎯 七、Action DSL（最终版）

## 标准结构

```json
{
  "actions": {
    "onTap": Action | Action[]
  }
}
```

---

## Action 定义

```json
{
  "type": "action_type",
  "payload": {},
  "condition": ""
}
```

---

## 内置 Action 类型

### 播放控制

* play
* pause
* next
* prev

---

### 功能操作

* download ⭐
* set_ringtone ⭐
* like
* share

---

### UI行为

* navigate
* toast

---

## 示例：下载

```json
{
  "type": "icon_button",
  "props": {
    "icon": "download"
  },
  "actions": {
    "onTap": {
      "type": "download",
      "payload": {
        "url": "{{audioUrl}}"
      }
    }
  }
}
```

---

## 示例：设置铃声

```json
{
  "type": "icon_button",
  "props": {
    "icon": "ringtone"
  },
  "actions": {
    "onTap": {
      "type": "set_ringtone",
      "payload": {
        "file": "{{audioUrl}}"
      }
    }
  }
}
```

---

## Action 链

```json
{
  "onTap": [
    { "type": "download" },
    { "type": "toast", "payload": { "text": "已下载" } }
  ]
}
```

---

# 🎬 八、Animation DSL

```json
{
  "animation": {
    "type": "rotate",
    "duration": 20000,
    "loop": true,
    "condition": "{{player.isPlaying}}"
  }
}
```

---

## 支持类型

* rotate
* scale
* fade

---

# 📱 九、Flutter 渲染规范

## 渲染流程

```text
DSL → Parse → Resolve → Build Widget
```

---

## 核心能力

### 1. Binding 解析

```dart
resolve("{{title}}") → state.title
```

---

### 2. Component Registry

```dart
Map<String, Widget Function(Node)> registry;
```

---

### 3. Action Dispatcher

```dart
void handleAction(Action action)
```

---

### 4. 表达式解析（安全）

* 禁止 eval
* 仅支持白名单字段

---

# 🌐 十、Web Builder 规范

## 必须实现

* 拖拽组件
* 属性面板
* Action 配置 UI
* JSON 实时生成

---

## 属性驱动

```ts
const componentSchema = {
  icon_button: {
    props: {
      icon: "string"
    },
    actions: ["onTap"]
  }
}
```

---

# ⚠️ 十一、安全约束（必须）

* 最大节点数 ≤ 20
* 最大嵌套 ≤ 5
* 未识别组件忽略
* 非法表达式 fallback

---

# 🔄 十二、版本控制

```json
{
  "version": "1.0.0"
}
```

---

# 🧠 十三、设计原则（最终）

1. UI 可变，DSL 不变
2. 行为通过 Action，不写死组件
3. 所有扩展通过 registry
4. 用户不直接写 DSL（由 Builder 生成）

---

# 🚀 结论

本 DSL 已具备：

* 可视化构建能力
* 动态渲染能力
* 行为扩展能力
* 商业化（主题市场）能力

可直接用于生产环境。
