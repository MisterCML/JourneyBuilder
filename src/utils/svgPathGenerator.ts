import { JourneyNode, NodeLayout, SVGPath, BranchNode } from '../types/journey.types';
import { SVG_STYLES } from './constants';

// 生成普通直线路径
function generateStraightPath(fromLayout: NodeLayout, toLayout: NodeLayout): SVGPath {
  const startX = fromLayout.x + fromLayout.width / 2;
  const startY = fromLayout.y + fromLayout.height;
  const endX = toLayout.x + toLayout.width / 2;
  const endY = toLayout.y;

  return {
    id: `path-${fromLayout.id}-${toLayout.id}`,
    d: `M ${startX} ${startY} L ${endX} ${endY}`,
    from: fromLayout.id,
    to: toLayout.id
  };
}

// 生成分叉路径（分支节点到两个分支标签）
function generateBranchPaths(
  branchLayout: NodeLayout,
  leftLabelLayout: NodeLayout,
  rightLabelLayout: NodeLayout,
  branchId: string
): SVGPath[] {
  const startX = branchLayout.x + branchLayout.width / 2;
  const startY = branchLayout.y + branchLayout.height;

  const leftLabelX = leftLabelLayout.x + leftLabelLayout.width / 2;
  const leftLabelY = leftLabelLayout.y;

  const rightLabelX = rightLabelLayout.x + rightLabelLayout.width / 2;
  const rightLabelY = rightLabelLayout.y;

  const verticalGap = 20;
  const r = SVG_STYLES.cornerRadius;

  // 左分支路径
  const leftPath: SVGPath = {
    id: `branch-left-${branchId}`,
    d: `M ${startX} ${startY} 
        V ${startY + verticalGap} 
        A ${r} ${r} 0 0 1 ${startX - r} ${startY + verticalGap + r} 
        H ${leftLabelX + r} 
        A ${r} ${r} 0 0 0 ${leftLabelX} ${startY + verticalGap + r * 2} 
        V ${leftLabelY}`,
    from: branchId,
    to: leftLabelLayout.id
  };

  // 右分支路径
  const rightPath: SVGPath = {
    id: `branch-right-${branchId}`,
    d: `M ${startX} ${startY} 
        V ${startY + verticalGap} 
        A ${r} ${r} 0 0 0 ${startX + r} ${startY + verticalGap + r} 
        H ${rightLabelX - r} 
        A ${r} ${r} 0 0 1 ${rightLabelX} ${startY + verticalGap + r * 2} 
        V ${rightLabelY}`,
    from: branchId,
    to: rightLabelLayout.id
  };

  return [leftPath, rightPath];
}

// 生成汇合路径（两条分支末尾到分支后的节点）
function generateMergePaths(
  leftLastLayout: NodeLayout,
  rightLastLayout: NodeLayout,
  mergeTargetLayout: NodeLayout,
  branchId: string
): SVGPath[] {
  const mergeX = mergeTargetLayout.x + mergeTargetLayout.width / 2;
  const mergeY = mergeTargetLayout.y;

  const leftX = leftLastLayout.x + leftLastLayout.width / 2;
  const leftY = leftLastLayout.y + leftLastLayout.height;

  const rightX = rightLastLayout.x + rightLastLayout.width / 2;
  const rightY = rightLastLayout.y + rightLastLayout.height;

  const r = SVG_STYLES.cornerRadius;
  const verticalGap = 60;

  // 左分支汇合路径
  const leftMergePath: SVGPath = {
    id: `merge-left-${branchId}`,
    d: `M ${leftX} ${leftY} 
        V ${mergeY - verticalGap} 
        A ${r} ${r} 0 0 0 ${leftX + r} ${mergeY - verticalGap + r} 
        H ${mergeX - r} 
        A ${r} ${r} 0 0 1 ${mergeX} ${mergeY - verticalGap + r * 2} 
        V ${mergeY}`,
    from: leftLastLayout.id,
    to: mergeTargetLayout.id
  };

  // 右分支汇合路径
  const rightMergePath: SVGPath = {
    id: `merge-right-${branchId}`,
    d: `M ${rightX} ${rightY} 
        V ${mergeY - verticalGap} 
        A ${r} ${r} 0 0 1 ${rightX - r} ${mergeY - verticalGap + r} 
        H ${mergeX + r} 
        A ${r} ${r} 0 0 0 ${mergeX} ${mergeY - verticalGap + r * 2} 
        V ${mergeY}`,
    from: rightLastLayout.id,
    to: mergeTargetLayout.id
  };

  return [leftMergePath, rightMergePath];
}

// 递归处理节点数组生成路径
function processNodeArray(
  nodes: JourneyNode[],
  layouts: Map<string, NodeLayout>,
  paths: SVGPath[]
): void {
  for (let i = 0; i < nodes.length; i++) {
    const currentNode = nodes[i];

    if (currentNode.type === 'branch') {
      const branchNode = currentNode as BranchNode;

      // 1. 找到左右分支的第一个节点（branchLabel）
      const leftLabel = branchNode.exitConditionMet[0];
      const rightLabel = branchNode.exitConditionNotMet[0];

      const branchLayout = layouts.get(currentNode.id)!;
      const leftLabelLayout = layouts.get(leftLabel.id)!;
      const rightLabelLayout = layouts.get(rightLabel.id)!;

      // 2. 生成分叉路径
      const branchPaths = generateBranchPaths(
        branchLayout,
        leftLabelLayout,
        rightLabelLayout,
        currentNode.id
      );
      paths.push(...branchPaths);

      // 3. 递归处理两个分支
      processNodeArray(branchNode.exitConditionMet, layouts, paths);
      processNodeArray(branchNode.exitConditionNotMet, layouts, paths);

      // 4. 生成汇合路径
      if (i + 1 < nodes.length) {
        const mergeTarget = nodes[i + 1];
        const mergeTargetLayout = layouts.get(mergeTarget.id)!;

        // 找到两个分支的最后一个节点
        const leftLast = branchNode.exitConditionMet[branchNode.exitConditionMet.length - 1];
        const rightLast = branchNode.exitConditionNotMet[branchNode.exitConditionNotMet.length - 1];

        const leftLastLayout = layouts.get(leftLast.id)!;
        const rightLastLayout = layouts.get(rightLast.id)!;

        const mergePaths = generateMergePaths(
          leftLastLayout,
          rightLastLayout,
          mergeTargetLayout,
          currentNode.id
        );
        paths.push(...mergePaths);
      }
    } else if (i + 1 < nodes.length) {
      // 普通节点到下一个节点的连接
      const nextNode = nodes[i + 1];
      const currentLayout = layouts.get(currentNode.id)!;
      const nextLayout = layouts.get(nextNode.id)!;

      const straightPath = generateStraightPath(currentLayout, nextLayout);
      paths.push(straightPath);
    }
  }
}

// 生成所有路径
export function generateAllPaths(
  nodes: JourneyNode[],
  layouts: Map<string, NodeLayout>
): SVGPath[] {
  const paths: SVGPath[] = [];
  processNodeArray(nodes, layouts, paths);
  return paths;
}

