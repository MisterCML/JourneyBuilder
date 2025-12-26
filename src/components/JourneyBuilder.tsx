import { useState, useMemo } from 'react';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { JourneyData, JourneyNode, BranchNode } from '../types/journey.types';
import { calculateLayout } from '../utils/layoutCalculator';
import { generateAllPaths } from '../utils/svgPathGenerator';
import { JourneyCanvas } from './JourneyCanvas';
import { ZoomControls } from './ZoomControls';
import { ConfigPanel } from './ConfigPanel';
import './JourneyBuilder.css';

interface JourneyBuilderProps {
  initialData: JourneyData;
}

export const JourneyBuilder: React.FC<JourneyBuilderProps> = ({ initialData }) => {
  const [journeyData, setJourneyData] = useState<JourneyData>(initialData);
  const [zoom, setZoom] = useState(1.0);
  const [selectedNode, setSelectedNode] = useState<JourneyNode | null>(null);

  // 计算布局
  const layouts = useMemo(() => {
    return calculateLayout(journeyData.nodes);
  }, [journeyData]);

  // 生成SVG路径
  const paths = useMemo(() => {
    return generateAllPaths(journeyData.nodes, layouts);
  }, [journeyData, layouts]);

  // 生成唯一 ID
  const generateId = (type: string) => {
    return `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  // 在节点数组中查找并添加节点
  const addNodeInArray = (
    nodes: JourneyNode[],
    addButtonId: string,
    type: 'email' | 'wait' | 'phone' | 'task' | 'branch'
  ): JourneyNode[] => {
    const result: JourneyNode[] = [];

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];

      if (node.type === 'branch') {
        // 递归处理分支节点
        const branchNode = node as BranchNode;
        result.push({
          ...branchNode,
          exitConditionMet: addNodeInArray(branchNode.exitConditionMet, addButtonId, type),
          exitConditionNotMet: addNodeInArray(branchNode.exitConditionNotMet, addButtonId, type)
        });
      } else if (node.id === addButtonId && node.type === 'addButton') {
        // 找到目标 addButton
        if (type === 'branch') {
          // 插入分支节点：替换原来的 + 按钮（不保留原 +）
          // 示例：[..., add-2, ...] → [..., branch, add-3, ...]
          const newBranchId = generateId('branch');
          result.push({
            id: newBranchId,
            type: 'branch',
            label: 'Run until',
            title: 'New Condition',
            exitConditionMet: [
              {
                id: generateId('label'),
                type: 'branchLabel',
                text: 'Exit condition met'
              },
              {
                id: generateId('add'),
                type: 'addButton'
              }
            ],
            exitConditionNotMet: [
              {
                id: generateId('label'),
                type: 'branchLabel',
                text: 'Exit condition not met'
              },
              {
                id: generateId('add'),
                type: 'addButton'
              }
            ]
          });
          // 添加新的 addButton
          result.push({
            id: generateId('add'),
            type: 'addButton'
          });
        } else {
          // 插入活动节点：保留原来的 + 按钮
          // 示例：[..., add-1, ...] → [..., add-1, email, add-2, ...]
          result.push(node); // 保留原来的 + 按钮

          const nodeLabels = {
            email: { label: 'Email', title: 'New Email' },
            wait: { label: 'Wait', title: '1 day' },
            phone: { label: 'Create a phone call activity', title: 'Phone call' },
            task: { label: 'Create a task activity', title: 'Task' }
          };

          result.push({
            id: generateId(type),
            type: type,
            label: nodeLabels[type].label,
            title: nodeLabels[type].title
          } as ActionNode);

          // 添加新的 addButton
          result.push({
            id: generateId('add'),
            type: 'addButton'
          });
        }
      } else {
        result.push(node);
      }
    }

    return result;
  };

  // 在节点数组中查找并删除节点
  const deleteNodeInArray = (nodes: JourneyNode[], nodeId: string): JourneyNode[] => {
    const result: JourneyNode[] = [];

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];

      if (node.type === 'branch') {
        // 递归处理分支节点
        const branchNode = node as BranchNode;
        if (node.id === nodeId) {
          // 删除分支节点及其后面的 addButton，并恢复原来的 addButton
          // 跳过当前分支节点
          // 跳过下一个 addButton（如果存在）
          if (i + 1 < nodes.length && nodes[i + 1].type === 'addButton') {
            i++; // 跳过分支后的 addButton
          }
          // 添加一个新的 addButton 来替代被删除的分支节点
          result.push({
            id: generateId('add'),
            type: 'addButton'
          });
          continue;
        } else {
          result.push({
            ...branchNode,
            exitConditionMet: deleteNodeInArray(branchNode.exitConditionMet, nodeId),
            exitConditionNotMet: deleteNodeInArray(branchNode.exitConditionNotMet, nodeId)
          });
        }
      } else if (node.id === nodeId && (node.type === 'email' || node.type === 'wait' || node.type === 'phone' || node.type === 'task')) {
        // 删除活动节点及其后面的 addButton
        if (i + 1 < nodes.length && nodes[i + 1].type === 'addButton') {
          // 跳过该节点和其后的 addButton（通过不添加到 result）
          i++; // 跳过下一个 addButton
        }
        continue;
      } else {
        result.push(node);
      }
    }

    return result;
  };

  // 添加节点
  const handleAddNode = (addButtonId: string, type: 'email' | 'wait' | 'phone' | 'task' | 'branch') => {
    setJourneyData(prev => ({
      ...prev,
      nodes: addNodeInArray(prev.nodes, addButtonId, type)
    }));
  };

  // 删除节点
  const handleDeleteNode = (nodeId: string) => {
    setJourneyData(prev => ({
      ...prev,
      nodes: deleteNodeInArray(prev.nodes, nodeId)
    }));
  };

  // 缩放控制
  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.1, 2.0));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.1, 0.5));
  };

  // 节点点击处理
  const handleNodeClick = (node: JourneyNode) => {
    // 只有特定类型的节点才打开配置面板
    if (node.type === 'start' || node.type === 'email' || node.type === 'wait' || 
        node.type === 'phone' || node.type === 'task' || node.type === 'branch') {
      setSelectedNode(node);
    }
  };

  // 关闭配置面板
  const handleClosePanel = () => {
    setSelectedNode(null);
  };

  return (
    <FluentProvider theme={webLightTheme}>
      <div className="journey-builder">
        <JourneyCanvas
          nodes={journeyData.nodes}
          layouts={layouts}
          paths={paths}
          zoom={zoom}
          onAddNode={handleAddNode}
          onDeleteNode={handleDeleteNode}
          onNodeClick={handleNodeClick}
        />
        <ZoomControls
          zoom={zoom}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
        />
        <ConfigPanel
          node={selectedNode}
          onClose={handleClosePanel}
        />
      </div>
    </FluentProvider>
  );
};

