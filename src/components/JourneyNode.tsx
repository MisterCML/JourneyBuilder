import { JourneyNode as JourneyNodeType, NodeLayout } from '../types/journey.types';
import { StartNode } from './nodes/StartNode';
import { ExitNode } from './nodes/ExitNode';
import { ActionNode } from './nodes/ActionNode';
import { BranchNode } from './nodes/BranchNode';
import { BranchLabel } from './nodes/BranchLabel';
import { AddButton } from './nodes/AddButton';

interface JourneyNodeProps {
  node: JourneyNodeType;
  layout: NodeLayout;
  onAddNode?: (nodeId: string, type: 'email' | 'wait' | 'phone' | 'task' | 'branch') => void;
  onDeleteNode?: (nodeId: string) => void;
  onNodeClick?: (node: JourneyNodeType) => void;
}

export const JourneyNode: React.FC<JourneyNodeProps> = ({ 
  node, 
  layout, 
  onAddNode, 
  onDeleteNode,
  onNodeClick
}) => {
  const style: React.CSSProperties = {
    position: 'absolute',
    left: layout.x,
    top: layout.y,
    zIndex: 1
  };

  const renderNode = () => {
    switch (node.type) {
      case 'start':
        return <StartNode node={node} onClick={() => onNodeClick?.(node)} />;
      case 'exit':
        return <ExitNode />;
      case 'email':
      case 'wait':
      case 'phone':
      case 'task':
        return <ActionNode node={node} onDelete={() => onDeleteNode?.(node.id)} onClick={() => onNodeClick?.(node)} />;
      case 'branch':
        return <BranchNode node={node} onDelete={() => onDeleteNode?.(node.id)} onClick={() => onNodeClick?.(node)} />;
      case 'branchLabel':
        return <BranchLabel node={node} />;
      case 'addButton':
        return <AddButton onAddNode={(type) => onAddNode?.(node.id, type)} />;
      default:
        return null;
    }
  };

  return <div style={style}>{renderNode()}</div>;
};

