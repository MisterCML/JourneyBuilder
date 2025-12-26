import { NodeType, NodeSize } from '../types/journey.types';

// 节点固定尺寸
export const NODE_SIZES: Record<NodeType, NodeSize> = {
  start: { width: 260, height: 70 },
  exit: { width: 200, height: 70 },
  email: { width: 360, height: 70 },
  wait: { width: 360, height: 70 },
  phone: { width: 360, height: 70 },
  task: { width: 360, height: 70 },
  addButton: { width: 32, height: 32 },
  branchLabel: { width: 200, height: 40 },
  branch: { width: 0, height: 70 } // 动态计算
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

// SVG 样式常量
export const SVG_STYLES = {
  strokeWidth: 2.5,
  fill: 'none',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  cornerRadius: 20
};

