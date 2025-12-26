import { Button } from '@fluentui/react-components';
import { Dismiss24Regular } from '@fluentui/react-icons';
import { JourneyNode } from '../types/journey.types';
import './ConfigPanel.css';

interface ConfigPanelProps {
  node: JourneyNode | null;
  onClose: () => void;
}

export const ConfigPanel: React.FC<ConfigPanelProps> = ({ node, onClose }) => {
  if (!node) return null;

  const getNodeTitle = () => {
    switch (node.type) {
      case 'start':
        return 'Configure Journey Start';
      case 'email':
      case 'wait':
      case 'phone':
      case 'task':
        return `Configure ${node.type.charAt(0).toUpperCase() + node.type.slice(1)}`;
      case 'branch':
        return 'Configure Branch';
      default:
        return 'Configure Node';
    }
  };

  const getNodeDescription = () => {
    switch (node.type) {
      case 'start':
        return node.title;
      case 'email':
      case 'wait':
      case 'phone':
      case 'task':
        return node.title;
      case 'branch':
        return node.title;
      default:
        return '';
    }
  };

  return (
    <div className="config-panel">
      <div className="config-panel-header">
        <div className="config-panel-title">
          <h2>{getNodeTitle()}</h2>
          <p className="config-panel-subtitle">{getNodeDescription()}</p>
        </div>
        <Button
          appearance="subtle"
          icon={<Dismiss24Regular />}
          onClick={onClose}
          className="config-panel-close"
        />
      </div>
      <div className="config-panel-content">
        <div className="config-placeholder">
          <p>Configuration options will be added here.</p>
          <p className="config-hint">Node ID: {node.id}</p>
          <p className="config-hint">Node Type: {node.type}</p>
        </div>
      </div>
    </div>
  );
};

