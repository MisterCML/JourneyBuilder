import { JourneyNode, NodeLayout, NodeSize, BranchNode } from '../types/journey.types';
import { NODE_SIZES, LAYOUT_SPACING } from './constants';

// 计算单个节点的尺寸
export function calculateNodeSize(node: JourneyNode): NodeSize {
  // 普通节点：直接返回固定尺寸
  if (node.type !== 'branch') {
    return { ...NODE_SIZES[node.type] };
  }

  // 分支节点：递归计算子分支尺寸
  const branchNode = node as BranchNode;
  const leftBranchSize = calculateBranchArraySize(branchNode.exitConditionMet);
  const rightBranchSize = calculateBranchArraySize(branchNode.exitConditionNotMet);

  // 分支节点的整体尺寸
  const branchCardHeight = 70; // Run until 卡片高度

  return {
    width: leftBranchSize.width + rightBranchSize.width + LAYOUT_SPACING.branchHorizontalGap,
    height: branchCardHeight + LAYOUT_SPACING.branchTopGap +
      Math.max(leftBranchSize.height, rightBranchSize.height) +
      LAYOUT_SPACING.branchBottomGap
  };
}

// 计算节点数组的总尺寸
export function calculateBranchArraySize(nodes: JourneyNode[]): NodeSize {
  let totalHeight = 0;
  let maxWidth = 0;

  for (let i = 0; i < nodes.length; i++) {
    const nodeSize = calculateNodeSize(nodes[i]);

    // 累加高度
    totalHeight += nodeSize.height;
    if (i < nodes.length - 1) {
      totalHeight += LAYOUT_SPACING.verticalGap + LAYOUT_SPACING.connectionHeight;
    }

    // 取最大宽度
    maxWidth = Math.max(maxWidth, nodeSize.width);
  }

  return { width: maxWidth, height: totalHeight };
}

// 为节点数组分配坐标
export function assignNodeArrayLayouts(
  nodes: JourneyNode[],
  containerWidth: number,
  startX: number,
  startY: number,
  layouts: Map<string, NodeLayout>
): number {
  let currentY = startY;

  for (const node of nodes) {
    const nodeSize = calculateNodeSize(node);

    if (node.type === 'branch') {
      const branchNode = node as BranchNode;

      // 计算左右分支的容器尺寸
      const leftSize = calculateBranchArraySize(branchNode.exitConditionMet);
      const rightSize = calculateBranchArraySize(branchNode.exitConditionNotMet);

      // 分支节点卡片的固定宽度（根据内容调整，这里使用一个合理的默认值）
      const branchCardWidth = 360; // 分支节点卡片的宽度
      
      // 分支节点卡片应该在容器中居中
      const branchCardX = startX + (containerWidth - branchCardWidth) / 2;

      // 1. 分支节点卡片布局（卡片居中）
      layouts.set(node.id, {
        id: node.id,
        x: branchCardX,
        y: currentY,
        width: branchCardWidth,
        height: 70
      });

      currentY += 70 + LAYOUT_SPACING.branchTopGap;

      // 2. 计算分支结构的总宽度和起始位置
      const totalBranchWidth = leftSize.width + rightSize.width + LAYOUT_SPACING.branchHorizontalGap;
      const branchStartX = startX + (containerWidth - totalBranchWidth) / 2;

      // 3. 左分支：从分支结构的左边开始
      const leftStartX = branchStartX;
      assignNodeArrayLayouts(
        branchNode.exitConditionMet,
        leftSize.width,
        leftStartX,
        currentY,
        layouts
      );

      // 4. 右分支：从左分支右边 + 间距开始
      const rightStartX = leftStartX + leftSize.width + LAYOUT_SPACING.branchHorizontalGap;
      assignNodeArrayLayouts(
        branchNode.exitConditionNotMet,
        rightSize.width,
        rightStartX,
        currentY,
        layouts
      );

      // 5. 当前 Y 坐标移动到分支区域底部
      const branchHeight = Math.max(leftSize.height, rightSize.height);
      currentY += branchHeight + LAYOUT_SPACING.branchBottomGap;

    } else {
      // 普通节点布局（居中）
      const x = startX + (containerWidth - nodeSize.width) / 2;
      
      layouts.set(node.id, {
        id: node.id,
        x,
        y: currentY,
        width: nodeSize.width,
        height: nodeSize.height
      });

      currentY += nodeSize.height + LAYOUT_SPACING.verticalGap + LAYOUT_SPACING.connectionHeight;
    }
  }

  return currentY;
}

// 计算所有节点的布局
export function calculateLayout(nodes: JourneyNode[]): Map<string, NodeLayout> {
  const layouts = new Map<string, NodeLayout>();
  const containerSize = calculateBranchArraySize(nodes);
  const canvasWidth = Math.max(containerSize.width, 1200); // 最小画布宽度

  assignNodeArrayLayouts(nodes, canvasWidth, 0, 100, layouts);

  return layouts;
}

