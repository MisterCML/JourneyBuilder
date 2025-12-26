import { Button } from '@fluentui/react-components';
import { Add20Regular, Subtract20Regular } from '@fluentui/react-icons';
import './ZoomControls.css';

interface ZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export const ZoomControls: React.FC<ZoomControlsProps> = ({ zoom, onZoomIn, onZoomOut }) => {
  return (
    <div className="zoom-controls">
      <div className="zoom-display">{Math.round(zoom * 100)}%</div>
      <div className="zoom-buttons">
        <Button
          appearance="subtle"
          icon={<Add20Regular />}
          onClick={onZoomIn}
          disabled={zoom >= 2.0}
          size="small"
        />
        <Button
          appearance="subtle"
          icon={<Subtract20Regular />}
          onClick={onZoomOut}
          disabled={zoom <= 0.5}
          size="small"
        />
      </div>
    </div>
  );
};

