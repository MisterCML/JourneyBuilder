// journey.types.ts
export type NodeType = 'start' | 'exit' | 'email' | 'wait' | 'phone' | 'task' | 'branch' | 'addButton' | 'branchLabel';

export interface BaseNode {
  id: string;
  type: NodeType;
}

export interface StartNode extends BaseNode {
  type: 'start';
  title: string;
}

export interface ExitNode extends BaseNode {
  type: 'exit';
}

export interface ActionNode extends BaseNode {
  type: 'email' | 'wait' | 'phone' | 'task';
  label: string;
  title: string;
  config?: Record<string, any>;
}

export interface BranchNode extends BaseNode {
  type: 'branch';
  label: string;
  title: string;
  exitConditionMet: JourneyNode[];
  exitConditionNotMet: JourneyNode[];
}

export interface AddButtonNode extends BaseNode {
  type: 'addButton';
}

export interface BranchLabelNode extends BaseNode {
  type: 'branchLabel';
  text: 'Exit condition met' | 'Exit condition not met';
}

export type JourneyNode = StartNode | ExitNode | ActionNode | BranchNode | AddButtonNode | BranchLabelNode;

export interface JourneyData {
  nodes: JourneyNode[];
}

// 布局信息
export interface NodeLayout {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

// SVG 路径类型
export interface SVGPath {
  id: string;
  d: string;
  from: string;
  to: string;
}

// 节点尺寸类型
export interface NodeSize {
  width: number;
  height: number;
}

