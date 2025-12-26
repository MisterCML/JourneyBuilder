import { SVGPath } from '../types/journey.types';
import { SVG_STYLES } from '../utils/constants';

interface SVGConnectorProps {
  paths: SVGPath[];
  width: number;
  height: number;
}

export const SVGConnector: React.FC<SVGConnectorProps> = ({ paths, width, height }) => {
  return (
    <svg
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0
      }}
      width={width}
      height={height}
    >
      {paths.map(path => (
        <path
          key={path.id}
          d={path.d}
          stroke="#c8c6c4"
          strokeWidth={SVG_STYLES.strokeWidth}
          fill={SVG_STYLES.fill}
          strokeLinecap={SVG_STYLES.strokeLinecap}
          strokeLinejoin={SVG_STYLES.strokeLinejoin}
        />
      ))}
    </svg>
  );
};

