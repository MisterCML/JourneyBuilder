import { Card, Button, Menu, MenuTrigger, MenuPopover, MenuList, MenuItem, Badge } from '@fluentui/react-components';
import { Branch20Regular, MoreVertical20Regular } from '@fluentui/react-icons';
import { BranchNode as BranchNodeType } from '../../types/journey.types';
import { ICON_COLORS } from '../../utils/constants';
import './NodeStyles.css';

interface BranchNodeProps {
  node: BranchNodeType;
  onDelete?: () => void;
  onClick?: () => void;
}

export const BranchNode: React.FC<BranchNodeProps> = ({ node, onDelete, onClick }) => {
  return (
    <Card className="journey-node branch-node" onClick={onClick}>
      <div className="node-content">
        <div 
          className="node-icon square"
          style={{ 
            backgroundColor: ICON_COLORS.branch.bg,
            color: ICON_COLORS.branch.icon
          }}
        >
          <Branch20Regular />
        </div>
        <div className="node-text">
          <div className="node-label">{node.label}</div>
          <div className="node-title">{node.title}</div>
        </div>
        <Badge appearance="filled" color="informative" size="small">2</Badge>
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

