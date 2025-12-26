import { BranchLabelNode } from '../../types/journey.types';
import './NodeStyles.css';

interface BranchLabelProps {
  node: BranchLabelNode;
}

export const BranchLabel: React.FC<BranchLabelProps> = ({ node }) => {
  return (
    <div className="branch-label">
      {node.text}
    </div>
  );
};

