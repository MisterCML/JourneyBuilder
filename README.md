# Journey Builder

一个完整的 Journey Builder 应用，复刻 Microsoft Dynamics 365 Customer Insights Journeys 的可视化流程构建器。

## 功能特性

- ✅ 可视化流程构建
- ✅ 支持多种节点类型（Start, Exit, Email, Wait, Phone, Task, Branch）
- ✅ 分支嵌套支持
- ✅ SVG 连接线（普通连接、分叉、汇合）
- ✅ 缩放功能（50%-200%）
- ✅ 节点增删操作
- ✅ Fluent UI 样式

## 技术栈

- **框架**: Vite + React 18 + TypeScript
- **UI 库**: Fluent UI React v9
- **图标**: @fluentui/react-icons
- **状态管理**: React useState
- **样式**: CSS + Fluent UI tokens

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

## 项目结构

```
journey-builder/
├── src/
│   ├── components/
│   │   ├── JourneyBuilder.tsx       # 主容器组件
│   │   ├── JourneyCanvas.tsx        # 画布（支持缩放）
│   │   ├── JourneyNode.tsx          # 节点递归渲染器
│   │   ├── nodes/                   # 各类节点组件
│   │   ├── SVGConnector.tsx         # SVG 路径渲染器
│   │   └── ZoomControls.tsx         # 缩放控件
│   ├── types/
│   │   └── journey.types.ts         # 类型定义
│   ├── utils/
│   │   ├── layoutCalculator.ts      # 布局算法
│   │   ├── svgPathGenerator.ts      # SVG 路径生成
│   │   ├── mockData.ts              # Mock 数据
│   │   └── constants.ts             # 常量定义
│   ├── App.tsx
│   └── main.tsx
└── package.json
```

## 核心算法

### 布局计算算法

采用两阶段布局计算：
1. **尺寸计算**（自底向上）：递归计算每个节点的包围盒
2. **坐标分配**（自顶向下）：为每个节点分配绝对坐标

### SVG 路径生成

支持三种路径类型：
- **普通连接**：节点间的直线连接
- **分叉路径**：分支节点到两个分支标签
- **汇合路径**：两条分支汇合到统一节点

## 开发进度

- [x] 项目搭建
- [x] 类型定义
- [x] Mock 数据
- [x] 基础节点组件
- [x] 活动节点组件
- [x] 分支节点组件
- [x] 布局计算算法
- [x] SVG 路径生成
- [x] 递归渲染
- [x] 缩放功能
- [ ] 节点增删逻辑（待完善）
- [ ] 样式精修
- [ ] 测试优化

## License

MIT

