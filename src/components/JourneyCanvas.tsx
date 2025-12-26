import { JourneyNode as JourneyNodeType, NodeLayout, SVGPath } from '../types/journey.types';
import { JourneyNode } from './JourneyNode';
import { SVGConnector } from './SVGConnector';
import './JourneyCanvas.css';

interface JourneyCanvasProps {
  nodes: JourneyNodeType[];
  layouts: Map<string, NodeLayout>;
  paths: SVGPath[];
  zoom: number;
  onAddNode?: (nodeId: string, type: 'email' | 'wait' | 'phone' | 'task' | 'branch') => void;
  onDeleteNode?: (nodeId: string) => void;
  onNodeClick?: (node: JourneyNodeType) => void;
}

export const JourneyCanvas: React.FC<JourneyCanvasProps> = ({
  nodes,
  layouts,
  paths,
  zoom,
  onAddNode,
  onDeleteNode,
  onNodeClick
}) => {
  // 计算画布尺寸
  let maxX = 0;
  let maxY = 0;
  layouts.forEach(layout => {
    maxX = Math.max(maxX, layout.x + layout.width);
    maxY = Math.max(maxY, layout.y + layout.height);
  });

  const canvasWidth = Math.max(maxX + 200, 1200);
  const canvasHeight = maxY + 200;

  // 递归渲染所有分支中的节点
  const renderAllNodes = (nodeArray: JourneyNodeType[]): React.ReactNode[] => {
    const result: React.ReactNode[] = [];
    
    nodeArray.forEach(node => {
      const layout = layouts.get(node.id);
      if (layout) {
        result.push(
          <JourneyNode
            key={node.id}
            node={node}
            layout={layout}
            onAddNode={onAddNode}
            onDeleteNode={onDeleteNode}
            onNodeClick={onNodeClick}
          />
        );
      }

      // 递归处理分支节点
      if (node.type === 'branch') {
        result.push(...renderAllNodes(node.exitConditionMet));
        result.push(...renderAllNodes(node.exitConditionNotMet));
      }
    });

    return result;
  };

  return (
    <div className="journey-canvas-container">
      <div 
        className="journey-canvas"
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: 'top center'
        }}
      >
        <div
          style={{
            position: 'relative',
            width: canvasWidth,
            height: canvasHeight,
            margin: '0 auto'
          }}
        >
          <SVGConnector paths={paths} width={canvasWidth} height={canvasHeight} />
          {renderAllNodes(nodes)}
        </div>
      </div>
    </div>
  );
};

