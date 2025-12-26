import { Card } from '@fluentui/react-components';
import { Play20Regular } from '@fluentui/react-icons';
import { StartNode as StartNodeType } from '../../types/journey.types';
import { ICON_COLORS } from '../../utils/constants';
import './NodeStyles.css';

interface StartNodeProps {
  node: StartNodeType;
  onClick?: () => void;
}

export const StartNode: React.FC<StartNodeProps> = ({ node, onClick }) => {
  return (
    <Card className="journey-node start-node" onClick={onClick}>
      <div className="node-content">
        <div 
          className="node-icon circle"
          style={{ 
            backgroundColor: ICON_COLORS.start.bg,
            color: ICON_COLORS.start.icon
          }}
        >
          <Play20Regular />
        </div>
        <div className="node-text">
          <div className="node-label">Journey start</div>
          <div className="node-title">{node.title}</div>
        </div>
      </div>
    </Card>
  );
};

