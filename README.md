---
name: Journey Builder 实现
overview: 构建一个完整的 Journey Builder 应用，复刻 Microsoft Dynamics 365 Customer Insights Journeys 的可视化流程构建器，支持节点增删、分支嵌套、SVG 连接线和缩放功能。
todos:
  - id: setup-project
    content: 创建 Vite React TypeScript 项目并安装 Fluent UI 依赖
    status: pending
  - id: define-types
    content: 定义所有 TypeScript 类型和接口（节点、布局、路径）
    status: pending
    dependencies:
      - setup-project
  - id: create-mock-data
    content: 创建 Mock 数据，包含开始、结束、活动节点和嵌套分支
    status: pending
    dependencies:
      - define-types
  - id: implement-basic-nodes
    content: 实现基础节点组件（StartNode, ExitNode, AddButton）
    status: pending
    dependencies:
      - define-types
  - id: implement-action-nodes
    content: 实现活动节点组件（Email, Wait, Phone, Task）支持扩展
    status: pending
    dependencies:
      - implement-basic-nodes
  - id: implement-branch-node
    content: 实现分支节点组件（BranchNode）和分支标签
    status: pending
    dependencies:
      - implement-action-nodes
  - id: implement-node-interactions
    content: 实现节点交互（AddButton 菜单、节点删除菜单）
    status: pending
    dependencies:
      - implement-action-nodes
  - id: implement-data-management
    content: 实现数据管理逻辑（useState + 增删节点函数）
    status: pending
    dependencies:
      - define-types
      - create-mock-data
  - id: implement-layout-algorithm
    content: 实现布局计算算法（自底向上，计算所有节点位置）
    status: pending
    dependencies:
      - implement-data-management
  - id: implement-recursive-rendering
    content: 实现递归节点渲染器（JourneyNode）和画布组件
    status: pending
    dependencies:
      - implement-branch-node
      - implement-layout-algorithm
  - id: implement-svg-paths
    content: 实现 SVG 路径生成（普通连接、分叉、汇合，带圆角）
    status: pending
    dependencies:
      - implement-layout-algorithm
  - id: implement-svg-connector
    content: 实现 SVGConnector 组件渲染所有路径
    status: pending
    dependencies:
      - implement-svg-paths
  - id: implement-zoom-controls
    content: 实现缩放控件（右下角 +/- 按钮，50%-200%）
    status: pending
    dependencies:
      - implement-recursive-rendering
  - id: integrate-components
    content: 集成所有组件到 JourneyBuilder 主组件
    status: pending
    dependencies:
      - implement-recursive-rendering
      - implement-svg-connector
      - implement-zoom-controls
  - id: style-refinement
    content: 精确还原 Dynamics 365 样式（颜色、间距、阴影、字体）
    status: pending
    dependencies:
      - integrate-components
  - id: test-nested-branches
    content: 测试嵌套分支场景和复杂数据结构
    status: pending
    dependencies:
      - integrate-components
  - id: test-zoom-scaling
    content: 测试缩放功能（应用内 + 浏览器缩放），确保 SVG 不错位
    status: pending
    dependencies:
      - implement-zoom-controls
      - implement-svg-connector
---

# Journey Builder 实现计划

## 项目架构

### 技术栈

- **框架**: Vite + React 18 + TypeScript
- **UI 库**: Fluent UI React v9 (@fluentui/react-components)
- **图标**: @fluentui/react-icons
- **状态管理**: React useState/useReducer
- **样式**: CSS Modules + Fluent UI tokens

### 项目结构

```javascript
journey-builder/
├── src/
│   ├── components/
│   │   ├── JourneyBuilder.tsx       # 主容器组件
│   │   ├── JourneyCanvas.tsx        # 画布（支持缩放）
│   │   ├── JourneyNode.tsx          # 节点递归渲染器
│   │   ├── nodes/
│   │   │   ├── StartNode.tsx        # 开始节点
│   │   │   ├── ExitNode.tsx         # 结束节点
│   │   │   ├── ActionNode.tsx       # 活动节点（Email/Wait/Call/Task）
│   │   │   ├── BranchNode.tsx       # 分支节点（Run until）
│   │   │   ├── AddButton.tsx        # + 按钮
│   │   │   └── BranchLabel.tsx      # 分支标签
│   │   ├── SVGConnector.tsx         # SVG 路径渲染器
│   │   └── ZoomControls.tsx         # 缩放控件
│   ├── hooks/
│   │   ├── useJourneyData.ts        # 数据管理 hook
│   │   ├── useLayoutCalculator.ts   # 布局计算 hook
│   │   └── useSVGPathGenerator.ts   # SVG 路径生成 hook
│   ├── types/
│   │   └── journey.types.ts         # 类型定义
│   ├── utils/
│   │   ├── layoutCalculator.ts      # 布局算法
│   │   ├── svgPathGenerator.ts      # SVG path 生成算法
│   │   └── mockData.ts              # Mock 数据
│   ├── styles/
│   │   └── journey.module.css       # 全局样式
│   ├── App.tsx
│   └── main.tsx
└── package.json
```



## 数据结构设计

### 核心类型定义

```typescript
// journey.types.ts
type NodeType = 'start' | 'exit' | 'email' | 'wait' | 'phone' | 'task' | 'branch' | 'addButton' | 'branchLabel';

interface BaseNode {
  id: string;
  type: NodeType;
}

interface StartNode extends BaseNode {
  type: 'start';
  title: string;
}

interface ExitNode extends BaseNode {
  type: 'exit';
}

interface ActionNode extends BaseNode {
  type: 'email' | 'wait' | 'phone' | 'task';
  label: string;
  title: string;
  config?: Record<string, any>; // Placeholder 配置
}

interface BranchNode extends BaseNode {
  type: 'branch';
  label: string;
  title: string;
  exitConditionMet: JourneyNode[];    // 条件满足分支
  exitConditionNotMet: JourneyNode[]; // 条件不满足分支
}

interface AddButtonNode extends BaseNode {
  type: 'addButton';
}

interface BranchLabelNode extends BaseNode {
  type: 'branchLabel';
  text: 'Exit condition met' | 'Exit condition not met';
}

type JourneyNode = StartNode | ExitNode | ActionNode | BranchNode | AddButtonNode | BranchLabelNode;

interface JourneyData {
  nodes: JourneyNode[];
}

// 布局信息
interface NodeLayout {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

// SVG 路径类型
interface SVGPath {
  id: string;
  d: string; // path 的 d 属性
  from: string; // 起始节点 id
  to: string; // 结束节点 id
}
```



## 核心算法

### 1. 布局计算算法（自底向上 + 自顶向下）

布局计算分为两个阶段：**尺寸计算**（自底向上）和**坐标分配**（自顶向下）

#### 关键概念：分支节点作为整体

**分支节点及其包含的所有子分支应该看作一个不可分割的整体**。这个整体在主数组中占据一个位置：

```javascript
┌─────────────────────────────────────────┐
│  Run until (Email Opened) [卡片]       │ ← 70px 高
├─────────────────┬───────────────────────┤
│  左分支区域      │  右分支区域           │
│  垂直排列       │  垂直排列             │
│  [所有节点]     │  [所有节点]          │
└─────────────────┴───────────────────────┘

整体宽度 = 左分支宽度 + 右分支宽度 + 水平间距(40px)
整体高度 = 卡片高度(70px) + 间距(20px) + max(左分支高度, 右分支高度) + 间距(60px)
```



#### Phase 1: 尺寸计算（自底向上）

**目标**：计算每个节点的宽度和高度（包围盒）**固定尺寸节点**：

```typescript
const NODE_SIZES = {
  start: { width: 400, height: 70 },
  exit: { width: 200, height: 70 },
  email: { width: 360, height: 70 },
  wait: { width: 360, height: 70 },
  phone: { width: 360, height: 70 },
  task: { width: 360, height: 70 },
  addButton: { width: 32, height: 32 },
  branchLabel: { width: 200, height: 40 }
};

const VERTICAL_GAP = 16;      // 节点之间的垂直间距
const CONNECTION_HEIGHT = 40; // 连接线占用的垂直空间
const BRANCH_HORIZONTAL_GAP = 40; // 左右分支之间的水平间距
```

**算法实现**：

```typescript
interface NodeSize {
  width: number;
  height: number;
}

function calculateNodeSize(node: JourneyNode): NodeSize {
  // 1. 普通节点：直接返回固定尺寸
  if (node.type !== 'branch') {
    return { ...NODE_SIZES[node.type] };
  }
  
  // 2. 分支节点：递归计算子分支尺寸
  const leftBranchSize = calculateBranchArraySize(node.exitConditionMet);
  const rightBranchSize = calculateBranchArraySize(node.exitConditionNotMet);
  
  // 3. 分支节点的整体尺寸
  const branchCardHeight = 70; // Run until 卡片高度
  const topGap = 20;          // 卡片到分支的间距
  const bottomGap = 60;       // 分支到汇合点的间距
  
  return {
    width: leftBranchSize.width + rightBranchSize.width + BRANCH_HORIZONTAL_GAP,
    height: branchCardHeight + topGap + 
            Math.max(leftBranchSize.height, rightBranchSize.height) + 
            bottomGap
  };
}

function calculateBranchArraySize(nodes: JourneyNode[]): NodeSize {
  let totalHeight = 0;
  let maxWidth = 0;
  
  for (let i = 0; i < nodes.length; i++) {
    const nodeSize = calculateNodeSize(nodes[i]);
    
    // 累加高度
    totalHeight += nodeSize.height;
    if (i < nodes.length - 1) {
      totalHeight += VERTICAL_GAP + CONNECTION_HEIGHT; // 间距 + 连接线
    }
    
    // 取最大宽度
    maxWidth = Math.max(maxWidth, nodeSize.width);
  }
  
  return { width: maxWidth, height: totalHeight };
}
```



#### Phase 2: 坐标分配（自顶向下）

**目标**：为每个节点分配实际的 (x, y) 坐标**算法实现**：

```typescript
function assignNodeArrayLayouts(
  nodes: JourneyNode[],
  containerWidth: number,
  startY: number,
  layouts: Map<string, NodeLayout>
): number {
  let currentY = startY;
  
  for (const node of nodes) {
    const nodeSize = calculateNodeSize(node);
    
    // 水平居中
    const x = (containerWidth - nodeSize.width) / 2;
    
    if (node.type === 'branch') {
      // 1. 分支节点卡片布局
      layouts.set(node.id, {
        id: node.id,
        x,
        y: currentY,
        width: nodeSize.width,
        height: 70
      });
      
      currentY += 70 + 20; // 卡片高度 + 间距
      
      // 2. 计算左右分支的容器尺寸
      const leftSize = calculateBranchArraySize(node.exitConditionMet);
      const rightSize = calculateBranchArraySize(node.exitConditionNotMet);
      
      // 3. 左分支：从整体左边界开始
      assignNodeArrayLayouts(
        node.exitConditionMet,
        leftSize.width,
        currentY,
        layouts
      );
      
      // 4. 右分支：从左分支右边 + 间距开始
      assignNodeArrayLayouts(
        node.exitConditionNotMet,
        rightSize.width,
        currentY,
        layouts
      );
      
      // 5. 当前 Y 坐标移动到分支区域底部
      const branchHeight = Math.max(leftSize.height, rightSize.height);
      currentY += branchHeight + 60; // 分支高度 + 汇合间距
      
    } else {
      // 普通节点布局
      layouts.set(node.id, {
        id: node.id,
        x,
        y: currentY,
        width: nodeSize.width,
        height: nodeSize.height
      });
      
      currentY += nodeSize.height + VERTICAL_GAP + CONNECTION_HEIGHT;
    }
  }
  
  return currentY;
}
```



#### 如何保证元素不重叠

1. **严格的尺寸计算**：分支节点的宽度 = 子分支宽度之和 + 间距（足够容纳所有子节点）
2. **固定的间距**：垂直间距 16px + 连接线 40px，水平间距 40px，这些间距不会被压缩
3. **水平居中对齐**：每个节点在其容器中水平居中，分支节点的左右子分支各自占据固定的水平空间
4. **自底向上的尺寸累积**：父节点的尺寸完全包含所有子节点，嵌套分支层层累积
5. **坐标的确定性**：每个节点的坐标由其父容器和前序节点唯一决定

#### 处理高度不一致的分支

当左右分支高度不同时，**顶部对齐**：两个分支从同一个 y 坐标开始，较短的分支留出底部空白，汇合点位置 = 起始 y + max(左分支高度, 右分支高度) + 间距

### 2. SVG 路径生成算法

基于几何特征和连接拓扑，SVG 路径分为三种类型：

#### A. 普通连接路径（1对1连接）

**适用场景**：

- 相邻两个普通节点之间的连接
- 示例：start → email, email → branch, label → wait

**几何特征**：

- 单条垂直直线
- 连接上节点的底部中心和下节点的顶部中心

**生成算法**：

```typescript
function generateStraightPath(fromNode: NodeLayout, toNode: NodeLayout): SVGPath {
  const startX = fromNode.x + fromNode.width / 2;
  const startY = fromNode.y + fromNode.height;
  const endX = toNode.x + toNode.width / 2;
  const endY = toNode.y;
  
  return {
    id: `path-${fromNode.id}-${toNode.id}`,
    d: `M ${startX} ${startY} V ${endY}`,
    from: fromNode.id,
    to: toNode.id
  };
}
```

**识别条件**：

- 当前节点和下一个节点都不是分支节点
- 当前节点不是分支数组的最后一个 addButton

#### B. 分叉路径（1对2连接）

**适用场景**：

- 从分支节点（Run until）到两个分支标签
- 每个分支节点生成 2 条独立路径

**几何特征**：

- 两条独立 path，共享同一个起点（分支节点底部中心）
- 路径形态：垂直向下 → 圆角转折 → 水平延伸 → 圆角转折 → 垂直到达目标
- 左右路径镜像对称

**生成算法**：

```typescript
function generateBranchPaths(branchNode: NodeLayout, branchLayouts: {
  leftLabel: NodeLayout,
  rightLabel: NodeLayout
}): SVGPath[] {
  const startX = branchNode.x + branchNode.width / 2;
  const startY = branchNode.y + branchNode.height;
  
  const leftLabelX = branchLayouts.leftLabel.x + branchLayouts.leftLabel.width / 2;
  const leftLabelY = branchLayouts.leftLabel.y;
  
  const rightLabelX = branchLayouts.rightLabel.x + branchLayouts.rightLabel.width / 2;
  const rightLabelY = branchLayouts.rightLabel.y;
  
  const verticalGap = 20; // 垂直下移距离
  const cornerRadius = 20; // 圆角半径
  
  // 左分支路径
  const leftPath = {
    id: `branch-left-${branchNode.id}`,
    d: `M ${startX} ${startY} 
        V ${startY + verticalGap} 
        A ${cornerRadius} ${cornerRadius} 0 0 1 ${startX - cornerRadius} ${startY + verticalGap + cornerRadius} 
        H ${leftLabelX + cornerRadius} 
        A ${cornerRadius} ${cornerRadius} 0 0 0 ${leftLabelX} ${startY + verticalGap + cornerRadius * 2} 
        V ${leftLabelY}`,
    from: branchNode.id,
    to: branchLayouts.leftLabel.id
  };
  
  // 右分支路径（镜像对称）
  const rightPath = {
    id: `branch-right-${branchNode.id}`,
    d: `M ${startX} ${startY} 
        V ${startY + verticalGap} 
        A ${cornerRadius} ${cornerRadius} 0 0 0 ${startX + cornerRadius} ${startY + verticalGap + cornerRadius} 
        H ${rightLabelX - cornerRadius} 
        A ${cornerRadius} ${cornerRadius} 0 0 1 ${rightLabelX} ${startY + verticalGap + cornerRadius * 2} 
        V ${rightLabelY}`,
    from: branchNode.id,
    to: branchLayouts.rightLabel.id
  };
  
  return [leftPath, rightPath];
}
```

**识别条件**：

- 当前节点类型是 `branch`
- 需要找到分支节点的 exitConditionMet 和 exitConditionNotMet 数组的第一个 branchLabel 节点

#### C. 汇合路径（2对1连接）

**适用场景**：

- 两条分支的末尾 addButton 汇合到分支节点后面的 addButton
- 每个分支节点生成 2 条独立汇合路径

**几何特征**：

- 两条独立 path，共享同一个终点（分支节点后的 addButton）
- 路径形态：垂直向下 → 圆角转折 → 水平收拢 → 圆角转折 → 垂直到达汇合点
- 从两侧向中心汇合

**生成算法**：

```typescript
function generateMergePaths(
  branchNode: BranchNode,
  nodeArray: JourneyNode[],
  layouts: Map<string, NodeLayout>
): SVGPath[] {
  // 1. 找到分支节点在数组中的位置
  const branchIndex = nodeArray.indexOf(branchNode);
  
  // 2. 汇合目标：分支节点后面的 addButton
  const mergeTargetButton = nodeArray[branchIndex + 1]; // 必定是 addButton
  const mergeTargetLayout = layouts.get(mergeTargetButton.id);
  
  // 3. 找到两条分支的最后一个 addButton
  const leftBranchButtons = branchNode.exitConditionMet.filter(n => n.type === 'addButton');
  const leftLastButton = leftBranchButtons[leftBranchButtons.length - 1];
  const leftLastLayout = layouts.get(leftLastButton.id);
  
  const rightBranchButtons = branchNode.exitConditionNotMet.filter(n => n.type === 'addButton');
  const rightLastButton = rightBranchButtons[rightBranchButtons.length - 1];
  const rightLastLayout = layouts.get(rightLastButton.id);
  
  const mergeX = mergeTargetLayout.x + mergeTargetLayout.width / 2;
  const mergeY = mergeTargetLayout.y;
  
  const leftX = leftLastLayout.x + leftLastLayout.width / 2;
  const leftY = leftLastLayout.y + leftLastLayout.height;
  
  const rightX = rightLastLayout.x + rightLastLayout.width / 2;
  const rightY = rightLastLayout.y + rightLastLayout.height;
  
  const cornerRadius = 20;
  const verticalGap = 60; // 汇合前的垂直延伸距离
  
  // 左分支汇合路径
  const leftMergePath = {
    id: `merge-left-${branchNode.id}`,
    d: `M ${leftX} ${leftY} 
        V ${mergeY - verticalGap} 
        A ${cornerRadius} ${cornerRadius} 0 0 0 ${leftX + cornerRadius} ${mergeY - verticalGap + cornerRadius} 
        H ${mergeX - cornerRadius} 
        A ${cornerRadius} ${cornerRadius} 0 0 1 ${mergeX} ${mergeY - verticalGap + cornerRadius * 2} 
        V ${mergeY}`,
    from: leftLastButton.id,
    to: mergeTargetButton.id
  };
  
  // 右分支汇合路径（镜像对称）
  const rightMergePath = {
    id: `merge-right-${branchNode.id}`,
    d: `M ${rightX} ${rightY} 
        V ${mergeY - verticalGap} 
        A ${cornerRadius} ${cornerRadius} 0 0 1 ${rightX - cornerRadius} ${mergeY - verticalGap + cornerRadius} 
        H ${mergeX + cornerRadius} 
        A ${cornerRadius} ${cornerRadius} 0 0 0 ${mergeX} ${mergeY - verticalGap + cornerRadius * 2} 
        V ${mergeY}`,
    from: rightLastButton.id,
    to: mergeTargetButton.id
  };
  
  return [leftMergePath, rightMergePath];
}
```

**识别条件**：

- 遍历节点数组时，如果当前节点是 `branch` 类型
- 需要找到：
- 分支节点的两个子数组的最后一个 addButton（路径起点）
- 分支节点后面的 addButton（汇合目标）

**关键点**：

- **汇合目标明确定义**：分支节点所在数组中，分支节点后面的第一个节点（必定是 addButton）
- 示例：`[..., branch-main, add-3, ...]` 中，add-3 就是汇合目标

#### 路径生成总流程

```typescript
function generateAllPaths(journeyData: JourneyData, layouts: Map<string, NodeLayout>): SVGPath[] {
  const paths: SVGPath[] = [];
  
  function processNodeArray(nodes: JourneyNode[]) {
    for (let i = 0; i < nodes.length - 1; i++) {
      const currentNode = nodes[i];
      const nextNode = nodes[i + 1];
      
      if (currentNode.type === 'branch') {
        // 1. 生成分叉路径（分支节点 → 两个 branchLabel）
        const branchPaths = generateBranchPaths(currentNode, layouts);
        paths.push(...branchPaths);
        
        // 2. 递归处理两个分支数组
        processNodeArray(currentNode.exitConditionMet);
        processNodeArray(currentNode.exitConditionNotMet);
        
        // 3. 生成汇合路径（两个分支末尾 → 分支节点后的 addButton）
        const mergePaths = generateMergePaths(currentNode, nodes, layouts);
        paths.push(...mergePaths);
      } else if (currentNode.type !== 'addButton' || nextNode.type !== 'exit') {
        // 4. 生成普通连接路径
        const straightPath = generateStraightPath(
          layouts.get(currentNode.id),
          layouts.get(nextNode.id)
        );
        paths.push(straightPath);
      }
    }
  }
  
  processNodeArray(journeyData.nodes);
  return paths;
}
```

**圆角实现细节**：使用 SVG Arc 命令：`A rx ry x-axis-rotation large-arc-flag sweep-flag x y`

- `rx, ry`: 圆角半径（通常都是 20）
- `x-axis-rotation`: 0（无旋转）
- `large-arc-flag`: 0（小弧）
- `sweep-flag`: 0（逆时针）或 1（顺时针），根据转折方向决定
- `x, y`: 圆角终点坐标

## 组件实现

### 1. JourneyBuilder（主组件）

- 管理全局状态（journeyData, zoom）
- 提供节点增删的回调函数
- 渲染画布和缩放控件

### 2. JourneyCanvas（画布）

- 应用缩放变换（transform: scale(zoom)）
- 渲染 SVG 背景层（连接线）
- 渲染节点前景层

### 3. JourneyNode（递归节点渲染）

- 根据节点类型渲染不同组件
- 处理分支节点的递归渲染
- 传递布局信息

### 4. BranchNode（分支节点）

- 渲染 Run until 头部卡片
- 创建两列布局（Flexbox）
- 递归渲染两个分支的节点数组

### 5. ActionNode（活动节点）

- 渲染节点卡片（图标、标题、菜单）
- 点击事件（打开配置 placeholder）
- 菜单（删除选项）

### 6. SVGConnector（SVG 生成器）

- 接收布局信息
- 生成所有路径的 d 属性
- 渲染 `<svg>` 和 `<path>` 元素

### 7. AddButton（+ 按钮）

- 点击打开节点选择菜单
- 菜单选项：Email, Wait, Phone call, Task, Run until
- 调用插入节点的回调

### 8. ZoomControls（缩放控件）

- 右下角固定定位
- + / - 按钮
- 缩放范围: 50% - 200%
- 步进: 10%

## 交互逻辑

### 节点插入

1. 用户点击 + 按钮
2. 弹出菜单（Fluent UI Menu）
3. 用户选择节点类型
4. 找到 + 按钮在数组中的位置（索引 i）
5. **插入逻辑分两种情况**：

- **插入 Action 节点**（Email/Wait/Phone/Task）：
    - 在索引 i+1 位置插入 [新节点, 新+]
    - 保留原来的 + 按钮（索引 i）
    - 示例：`[..., add-1, ...]` → `[..., add-1, email, add-2, ...]`
- **插入 Branch 节点**（Run until）：
    - 替换索引 i 的 +：删除 +，在原位置插入 [新分支节点, 新+]
    - 示例：`[..., add-2, ...]` → `[..., branch, add-3, ...]`
    - 初始化两个分支数组：
    - exitConditionMet: [branchLabel("Exit condition met"), addButton]
    - exitConditionNotMet: [branchLabel("Exit condition not met"), addButton]

6. 触发重新渲染和布局计算

**关键点**：分支节点与上一个节点强绑定，分支条件配置来自上个节点的属性

### 节点删除

**可删除的节点**：

- Action 节点（email, wait, phone, task）
- Branch 节点（Run until）

**不可删除的节点**：

- Start 节点（开始节点）
- Exit 节点（结束节点）
- AddButton 节点（+ 按钮）
- BranchLabel 节点（Exit condition met/not met）

**删除流程**：

1. 用户点击节点菜单（三个点）— 仅 Action 和 Branch 节点显示菜单按钮
2. 显示删除选项
3. 用户确认删除
4. **删除节点和其后面的 + 按钮**（成对删除）

- 找到节点在数组中的位置（索引 i）
- 删除索引 i 的节点和索引 i+1 的 + 按钮
- 示例：`[start, add-1, email, add-2, exit]` 删除 email → `[start, add-1, exit]`

5. 如果是分支节点，删除整个分支结构（包括所有子节点和分支数组）
6. 触发重新渲染和布局计算

**关键点**：插入时成对添加 [节点, +]，删除时也成对删除

### 缩放

1. 用户点击 +/- 按钮
2. 更新 zoom 状态
3. 应用 CSS transform 到画布
4. SVG 路径自动跟随缩放（因为在同一变换容器内）

## 视觉样式还原（基于截图精确提取）

### Fluent UI 组件使用策略

**直接使用 Fluent UI 组件**：

- `Card` - 所有节点卡片容器
- `Button` - AddButton、菜单触发按钮、缩放控件按钮
- `Menu` / `MenuTrigger` / `MenuPopover` / `MenuList` / `MenuItem` - 节点操作菜单
- `Badge` - 分支节点右侧的数字标记（如显示"2"）
- `@fluentui/react-icons` - 所有图标（Play、Mail、Clock、Phone、Task等）

**使用 Fluent UI Design Tokens**：

- 颜色：`tokens.colorNeutralBackground1`、`tokens.colorNeutralForeground1` 等
- 间距：`tokens.spacingHorizontalM`、`tokens.spacingVerticalS` 等
- 字体：`tokens.fontSizeBase200`（12px）、`tokens.fontSizeBase300`（14px）
- 字重：`tokens.fontWeightRegular`、`tokens.fontWeightSemibold`
- 圆角：`tokens.borderRadiusMedium`（4px）、`tokens.borderRadiusCircular`（50%）
- 阴影：`tokens.shadow4`
- 边框：`tokens.colorNeutralStroke1`

**自定义部分**：

- 节点固定尺寸（width/height）
- 节点图标背景色（精确还原截图颜色）
- SVG 连接线生成和渲染
- 布局计算算法

### 详细节点样式规格

#### 1. Start Node (开始节点)

```typescript
{
  size: { width: 260, height: 70 },
  component: 'Card (Fluent UI)',
  icon: {
    component: 'Play20Regular (Fluent UI)',
    backgroundColor: '#DFF6DD',  // 自定义
    color: '#107C10',            // 自定义
    shape: 'circle',
    size: '40px'
  },
  text: {
    label: 'Journey start',
    labelStyle: { fontSize: tokens.fontSizeBase200, color: tokens.colorNeutralForeground2 },
    title: 'A Grade Customer Contact',
    titleStyle: { fontSize: tokens.fontSizeBase300, fontWeight: tokens.fontWeightSemibold }
  }
}
```



#### 2. Email Node (邮件节点)

```typescript
{
  size: { width: 360, height: 70 },
  component: 'Card (Fluent UI)',
  icon: {
    component: 'Mail20Regular (Fluent UI)',
    backgroundColor: '#DCEDFA',  // 自定义
    color: '#0078D4',            // 自定义
    shape: 'square',
    size: '40px'
  },
  menu: 'Button + Menu (Fluent UI)',
  text: {
    label: 'Email',
    title: 'Email 2' | 'Email 1'
  }
}
```



#### 3. Branch Node (分支节点)

```typescript
{
  size: { height: 70, width: 'dynamic' },
  component: 'Card (Fluent UI)',
  icon: {
    component: 'Branch20Regular (Fluent UI)',
    backgroundColor: '#F3E6FA',  // 自定义
    color: '#8764B8',            // 自定义
    shape: 'square',
    size: '40px'
  },
  badge: 'Badge (Fluent UI)',  // 右侧数字标记
  menu: 'Button + Menu (Fluent UI)',
  text: {
    label: 'Run until',
    title: 'Email Opened' | 'Email Link Clicked'
  },
  branchLabels: {
    component: 'div with custom styles',
    text: 'Exit condition met' | 'Exit condition not met',
    style: {
      backgroundColor: tokens.colorNeutralBackground1,
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      borderRadius: '20px',  // 自定义椭圆
      padding: '8px 24px',
      fontSize: tokens.fontSizeBase300
    }
  }
}
```



#### 4. Wait Node (等待节点)

```typescript
{
  size: { width: 360, height: 70 },
  component: 'Card (Fluent UI)',
  icon: {
    component: 'Clock20Regular (Fluent UI)',
    backgroundColor: '#FBDDF0',  // 自定义
    color: '#E3008C',            // 自定义
    shape: 'circle',
    size: '40px'
  },
  text: {
    label: 'Wait',
    title: '1 week'
  }
}
```



#### 5. Phone Call Node (电话节点)

```typescript
{
  size: { width: 360, height: 70 },
  component: 'Card (Fluent UI)',
  icon: {
    component: 'Call20Regular (Fluent UI)',
    backgroundColor: '#FCEFDB',  // 自定义
    color: '#F7630C',            // 自定义
    shape: 'circle',
    size: '40px'
  },
  text: {
    label: 'Create a phone call activity',
    title: 'Phone call' | 'Call'
  }
}
```



#### 6. Task Node (任务节点)

```typescript
{
  size: { width: 360, height: 70 },
  component: 'Card (Fluent UI)',
  icon: {
    component: 'TaskListSquareLtr20Regular (Fluent UI)',
    backgroundColor: '#FCEFDB',  // 自定义
    color: '#F7630C',            // 自定义
    shape: 'square',
    size: '40px'
  },
  text: {
    label: 'Create a task activity',
    title: 'Task'
  }
}
```



#### 7. Exit Node (结束节点)

```typescript
{
  size: { width: 200, height: 70 },
  component: 'Card (Fluent UI)',
  icon: {
    component: 'DoorArrowRight20Regular (Fluent UI)',
    backgroundColor: '#FFF4CE',  // 自定义
    color: '#CA5010',            // 自定义
    shape: 'circle',
    size: '40px'
  },
  text: {
    title: 'Exit'
  }
}
```



#### 8. Add Button (+ 按钮)

```typescript
{
  size: { width: 32, height: 32 },
  component: 'Button (Fluent UI)',
  props: {
    appearance: 'outline',
    shape: 'circular',
    size: 'small',
    icon: '<Add20Regular />'
  },
  style: {
    borderColor: '#0078D4',  // 或使用 tokens.colorBrandStroke1
    color: '#0078D4'
  }
}
```



### SVG 连接线样式（自定义实现）

```typescript
const SVG_STYLES = {
  stroke: tokens.colorNeutralStroke2,  // #C8C6C4
  strokeWidth: 2.5,
  fill: 'none',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  cornerRadius: 20  // 用于圆角转折的 Arc 命令
};
```



### 自定义样式常量（constants.ts）

```typescript
// 节点固定尺寸
export const NODE_SIZES = {
  start: { width: 260, height: 70 },
  exit: { width: 200, height: 70 },
  email: { width: 360, height: 70 },
  wait: { width: 360, height: 70 },
  phone: { width: 360, height: 70 },
  task: { width: 360, height: 70 },
  addButton: { width: 32, height: 32 },
  branchLabel: { width: 200, height: 40 }
};

// 节点图标背景色（精确还原截图）
export const ICON_COLORS = {
  start: { bg: '#DFF6DD', icon: '#107C10' },
  email: { bg: '#DCEDFA', icon: '#0078D4' },
  wait: { bg: '#FBDDF0', icon: '#E3008C' },
  phone: { bg: '#FCEFDB', icon: '#F7630C' },
  task: { bg: '#FCEFDB', icon: '#F7630C' },
  branch: { bg: '#F3E6FA', icon: '#8764B8' },
  exit: { bg: '#FFF4CE', icon: '#CA5010' }
};

// 布局间距
export const LAYOUT_SPACING = {
  verticalGap: 16,
  connectionHeight: 40,
  branchHorizontalGap: 40,
  branchTopGap: 20,
  branchBottomGap: 60
};
```



## Mock 数据示例

```typescript
// 完整 Mock 数据（对应提供的截图）
const mockJourneyData: JourneyData = {
  nodes: [
    {
      id: "start-1",
      type: "start",
      title: "A Grade Customer Contact"
    },
    {
      id: "add-1",
      type: "addButton"
    },
    {
      id: "email-1",
      type: "email",
      label: "Email",
      title: "Email 2"
    },
    {
      id: "branch-main",
      type: "branch",
      label: "Run until",
      title: "Email Opened",
      exitConditionMet: [
        {
          id: "label-main-met",
          type: "branchLabel",
          text: "Exit condition met"
        },
        {
          id: "add-main-met-1",
          type: "addButton"
        },
        {
          id: "wait-1",
          type: "wait",
          label: "Wait",
          title: "1 week"
        },
        {
          id: "add-main-met-2",
          type: "addButton"
        },
        {
          id: "phone-1",
          type: "phone",
          label: "Create a phone call activity",
          title: "Phone call"
        },
        {
          id: "add-main-met-3",
          type: "addButton"
        }
      ],
      exitConditionNotMet: [
        {
          id: "label-main-notmet",
          type: "branchLabel",
          text: "Exit condition not met"
        },
        {
          id: "add-main-notmet-1",
          type: "addButton"
        },
        {
          id: "email-2",
          type: "email",
          label: "Email",
          title: "Email 1"
        },
        {
          id: "branch-nested",
          type: "branch",
          label: "Run until",
          title: "Email Link Clicked",
          exitConditionMet: [
            {
              id: "label-nested-met",
              type: "branchLabel",
              text: "Exit condition met"
            },
            {
              id: "add-nested-met-1",
              type: "addButton"
            },
            {
              id: "phone-2",
              type: "phone",
              label: "Create a phone call activity",
              title: "Call"
            },
            {
              id: "add-nested-met-2",
              type: "addButton"
            }
          ],
          exitConditionNotMet: [
            {
              id: "label-nested-notmet",
              type: "branchLabel",
              text: "Exit condition not met"
            },
            {
              id: "add-nested-notmet-1",
              type: "addButton"
            },
            {
              id: "task-1",
              type: "task",
              label: "Create a task activity",
              title: "Task"
            },
            {
              id: "add-nested-notmet-2",
              type: "addButton"
            }
          ]
        },
        {
          id: "add-main-notmet-3",
          type: "addButton"
        }
      ]
    },
    {
      id: "add-3",
      type: "addButton"
    },
    {
      id: "exit-1",
      type: "exit"
    }
  ]
};
```



## 实现步骤

### Phase 1: 项目搭建与基础组件

- 创建 Vite + React + TS 项目
- 安装 Fluent UI 依赖
- 创建类型定义文件
- 实现 StartNode, ExitNode, AddButton 基础组件
- 实现基本的垂直布局渲染

### Phase 2: 活动节点与交互

- 实现 ActionNode 组件（4种类型）
- 实现节点菜单（删除功能）
- 实现 AddButton 菜单（插入功能）
- 实现节点增删逻辑

### Phase 3: 分支节点与递归

- 实现 BranchNode 组件
- 实现分支标签组件
- 实现递归渲染逻辑
- 实现分支的水平布局

### Phase 4: 布局计算

- 实现布局计算算法
- 计算每个节点的绝对位置
- 处理分支节点的尺寸计算
- 处理分支对齐逻辑

### Phase 5: SVG 连接线

- 实现普通连接路径生成
- 实现分叉路径生成（两条独立 path）
- 实现汇合路径生成（两条独立 path）
- 实现圆角转折
- 渲染所有路径

### Phase 6: 缩放功能

- 实现 ZoomControls 组件
- 实现缩放状态管理
- 应用 transform 到画布
- 测试不同缩放比例下的渲染

### Phase 7: 样式精修与测试

- 精确还原 Dynamics 365 样式
- 调整颜色、间距、阴影
- 测试嵌套分支场景
- 测试浏览器缩放
- 优化性能

## 关键技术难点

1. **递归布局计算**: 需要从叶子节点向上计算尺寸，确保分支节点能正确包含子节点
2. **SVG 路径坐标**: 需要准确计算每个节点的绝对坐标，生成正确的路径
3. **分叉和汇合路径**: 两条独立路径需要正确的起点/终点和圆角转折
4. **缩放适配**: 确保缩放后 SVG 路径不错位，相对位置保持正确
5. **状态不可变更新**: 深层嵌套结构的增删操作需要保持不可变性

## 文件清单

创建以下文件：

- `package.json` - 依赖配置
- `vite.config.ts` - Vite 配置
- `tsconfig.json` - TypeScript 配置
- `src/types/journey.types.ts` - 类型定义
- `src/utils/mockData.ts` - Mock 数据
- `src/utils/layoutCalculator.ts` - 布局算法
- `src/utils/svgPathGenerator.ts` - SVG 生成算法