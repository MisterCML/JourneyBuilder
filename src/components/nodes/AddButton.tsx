import { Button, Menu, MenuTrigger, MenuPopover, MenuList, MenuItem } from '@fluentui/react-components';
import { Add20Regular } from '@fluentui/react-icons';
import './NodeStyles.css';

interface AddButtonProps {
  onAddNode?: (type: 'email' | 'wait' | 'phone' | 'task' | 'branch') => void;
}

export const AddButton: React.FC<AddButtonProps> = ({ onAddNode }) => {
  return (
    <Menu>
      <MenuTrigger disableButtonEnhancement>
        <Button 
          appearance="outline" 
          shape="circular"
          size="small"
          icon={<Add20Regular />}
          className="add-button"
        />
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MenuItem onClick={() => onAddNode?.('email')}>Email</MenuItem>
          <MenuItem onClick={() => onAddNode?.('wait')}>Wait</MenuItem>
          <MenuItem onClick={() => onAddNode?.('phone')}>Phone call</MenuItem>
          <MenuItem onClick={() => onAddNode?.('task')}>Task</MenuItem>
          <MenuItem onClick={() => onAddNode?.('branch')}>Run until</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

