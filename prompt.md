# 🎧 项目名称

Player UI Platform（播放器 UI 平台 + 创作者经济）

---

# 🎯 产品目标

构建一个平台：

1. 用户在 Web 端拖拽生成播放器 UI（低代码）
2. 生成 JSON UI Schema
3. 发布为 Theme（主题）
4. Flutter 客户端动态加载并渲染 UI
5. 支持 Theme Marketplace（主题市场）

---

# 🧠 核心架构

```
Web Builder → JSON Schema → API → Flutter Renderer
                          ↓
                    Theme Marketplace
```

---

# 一、Web 端（Next.js + TypeScript + MUI）

## 技术要求

* Next.js（App Router）
* TypeScript
* MUI（UI组件）
* dnd-kit（拖拽）
* Zustand（状态管理）
* Zod（Schema 校验）

---

## 1. UI Builder（核心模块）

### 页面结构

```
左侧：组件库（Component Library）
中间：画布（Canvas）
右侧：属性面板（Inspector）
```

---

## 组件类型（第一版限制）

```
container（布局）
cover（封面）
text（文本）
progress（进度条）
controls（控制按钮）
spacer（间距）
```

---

## 节点结构（核心数据模型）

```ts
type Node = {
  id: string
  type: string
  props: Record<string, any>
  style?: Record<string, any>
  children?: Node[]
}
```

---

## Canvas 状态（Zustand）

```ts
type BuilderState = {
  nodes: Node[]
  selectedNodeId?: string
  addNode: (node: Node, parentId?: string) => void
  updateNode: (id: string, patch: Partial<Node>) => void
}
```

---

## 拖拽要求

* 使用 dnd-kit
* 支持：

  * 拖入组件
  * 排序
  * 嵌套（container 内）

---

## 属性面板（Inspector）

根据组件类型动态生成表单：

示例：

### cover

* size（number）
* radius（number）

### text

* field（title / artist）
* fontSize
* color

---

## JSON Schema 输出

```json
{
  "version": "1.0",
  "layout": "column",
  "theme": {
    "primary": "#FF3B30",
    "background": {
      "type": "gradient",
      "colors": ["#FF3B30", "#000000"]
    }
  },
  "components": [...]
}
```

---

## Schema 校验（Zod）

必须实现：

* 类型校验
* 默认值填充
* 非法结构拦截

---

# 二、Theme Marketplace（主题市场）

## 功能

### 1. 主题列表

* 热门
* 最新
* 分类（极简 / 炫酷 / 商务）

### 2. 主题详情

* 预览图
* 作者
* 标签
* 使用次数

### 3. 发布主题

字段：

```ts
type Theme = {
  id: string
  name: string
  description: string
  authorId: string
  schema: object
  previewUrl: string
  tags: string[]
  price: number
  createdAt: string
}
```

---

## 创作者经济（必须实现）

* 用户可上传 Theme
* 支持免费 / 付费
* 平台抽成（默认 30%）

---

# 三、API 设计（Node / PostgreSQL）

## 主题接口

```
GET /themes
GET /themes/:id
POST /themes
POST /themes/:id/publish
```

---

## 用户接口

```
GET /me
POST /login
```

---

## 返回 Schema 示例

```json
{
  "themeId": "theme_001",
  "schema": {...}
}
```

---

# 四、Flutter 客户端（核心渲染引擎）

## 技术要求

* Flutter 3+
* Riverpod（状态管理）
* Dio（网络请求）

---

## 1. 数据加载

```dart
Future<Map<String, dynamic>> fetchTheme() async {
  final res = await dio.get('/themes/active');
  return res.data['schema'];
}
```

---

## 2. PlayerState（播放器状态）

```dart
class PlayerState {
  final String title;
  final String artist;
  final bool isPlaying;
  final double progress;
}
```

---

## 3. Dynamic Renderer（核心）

```dart
class DynamicRenderer extends StatelessWidget {
  final Map<String, dynamic> schema;
  final PlayerState state;

  @override
  Widget build(BuildContext context) {
    return buildLayout(schema);
  }
}
```

---

## 4. Component Registry

```dart
Widget buildComponent(Map node, PlayerState state) {
  switch (node['type']) {
    case 'cover':
      return CoverWidget(node, state);
    case 'text':
      return TextWidget(node, state);
    case 'progress':
      return ProgressWidget(state);
    case 'controls':
      return ControlsWidget(state);
    default:
      return SizedBox();
  }
}
```

---

## 5. 数据绑定规则（关键）

JSON：

```json
{
  "type": "text",
  "props": {
    "field": "title"
  }
}
```

Flutter：

```dart
Text(state.title)
```

---

## 6. Layout 支持

* Column
* Row
* Stack

---

## 7. Theme 应用

```dart
Container(
  decoration: BoxDecoration(
    gradient: LinearGradient(
      colors: [...]
    ),
  ),
)
```

---

## 8. 缓存策略

* 本地缓存 schema（SharedPreferences）
* 网络失败 fallback 默认 UI

---

## 9. 实时更新（可选）

* WebSocket 
* 热更新 UI

---

# 五、安全与约束（必须实现）

## 1. Schema 限制

* 最大组件数量（≤20）
* 最大嵌套深度（≤5）

---

## 2. 容错

* 未识别组件 → 忽略
* 字段缺失 → 使用默认值

---

## 3. 版本控制

```json
{
  "version": "1.0"
}
```

---

# 六、输出要求

请生成：

## Web端

* UI Builder 页面
* Marketplace 页面
* API 接口实现

## Flutter端

* Dynamic Renderer
* Component Widgets
* Theme Loader

## 示例

* 至少 3 个 Theme JSON
* 示例 UI 渲染效果

---

# 七、扩展（下一阶段）

* AI 生成 UI（输入风格 → 输出 JSON）
* Theme 排行榜
* 用户评分系统
* 多端支持（iOS / Web）

---
