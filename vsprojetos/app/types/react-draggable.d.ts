declare module 'react-draggable' {
  import * as React from 'react';

  interface DraggableProps {
    axis?: 'both' | 'x' | 'y';
    bounds?: string | object;
    defaultClassName?: string;
    defaultClassNameDragging?: string;
    defaultClassNameDragged?: string;
    handle?: string;
    onDrag?: (e: React.DragEvent<HTMLDivElement>, data: DraggableData) => void;
    onStart?: (e: React.DragEvent<HTMLDivElement>, data: DraggableData) => void;
    onStop?: (e: React.DragEvent<HTMLDivElement>, data: DraggableData) => void;
    position?: { x: number, y: number };
    positionOffset?: { x: number, y: number };
    grid?: [number, number];
    scale?: number;
  }

  interface DraggableData {
    x: number;
    y: number;
    deltaX: number;
    deltaY: number;
    lastX: number;
    lastY: number;
  }

  export default class Draggable extends React.Component<DraggableProps> {}
}
