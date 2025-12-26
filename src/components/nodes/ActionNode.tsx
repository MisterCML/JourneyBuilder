import { Card, Button, Menu, MenuTrigger, MenuPopover, MenuList, MenuItem } from '@fluentui/react-components';
import { 
  Mail20Regular, 
  Clock20Regular, 
  Call20Regular, 
  TaskListSquareLtr20Regular,
  MoreVertical20Regular 
} from '@fluentui/react-icons';
import { ActionNode as ActionNodeType } from '../../types/journey.types';
import { ICON_COLORS } from '../../utils/constants';
import './NodeStyles.css';

interface ActionNodeProps {
  node: ActionNodeType;
  onDelete?: () => void;
  onClick?: () => void;
}

const iconMap = {
  email: Mail20Regular,
  wait: Clock20Regular,
  phone: Call20Regular,
  task: TaskListSquareLtr20Regular
};

const shapeMap = {
  email: 'square',
  wait: 'circle',
  phone: 'circle',
  task: 'square'
};

export const ActionNode: React.FC<ActionNodeProps> = ({ node, onDelete, onClick }) => {
  const IconComponent = iconMap[node.type];
  const iconColor = ICON_COLORS[node.type];
  const shape = shapeMap[node.type];

  return (
    <Card className="journey-node action-node" onClick={onClick}>
      <div className="node-content">
        <div 
          className={`node-icon ${shape}`}
          style={{ 
            backgroundColor: iconColor.bg,
            color: iconColor.icon
          }}
        >
          <IconComponent />
        </div>
        <div className="node-text">
          <div className="node-label">{node.label}</div>
          <div className="node-title">{node.title}</div>
        </div>
        {onDelete && (
          <div onClick={(e) => e.stopPropagation()}>
            <Menu>
              <MenuTrigger disableButtonEnhancement>
                <Button 
                  appearance="subtle" 
                  icon={<MoreVertical20Regular />}
                  size="small"
                  className="node-menu-button"
                />
              </MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItem onClick={onDelete}>Delete</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
          </div>
        )}
      </div>
    </Card>
  );
};

