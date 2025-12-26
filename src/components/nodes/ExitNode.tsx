import { Card } from '@fluentui/react-components';
import { DoorArrowRight20Regular } from '@fluentui/react-icons';
import { ICON_COLORS } from '../../utils/constants';
import './NodeStyles.css';

export const ExitNode: React.FC = () => {
  return (
    <Card className="journey-node exit-node">
      <div className="node-content">
        <div 
          className="node-icon circle"
          style={{ 
            backgroundColor: ICON_COLORS.exit.bg,
            color: ICON_COLORS.exit.icon
          }}
        >
          <DoorArrowRight20Regular />
        </div>
        <div className="node-text">
          <div className="node-title">Exit</div>
        </div>
      </div>
    </Card>
  );
};

