declare module 'react-native-draggable-flatlist' {
  import { FlatListProps } from 'react-native';
  
  export interface DraggableFlatListProps<T> extends Omit<FlatListProps<T>, 'renderItem'> {
    data: T[];
    renderItem: ({ item, index, drag, isActive }: {
      item: T;
      index: number;
      drag: () => void;
      isActive: boolean;
    }) => React.ReactNode;
    keyExtractor: (item: T, index: number) => string;
    onDragEnd: ({ data }: { data: T[] }) => void;
    onDragBegin?: () => void;
    dragItemOverflow?: boolean;
  }

  export default function DraggableFlatList<T>(props: DraggableFlatListProps<T>): JSX.Element;
}

declare module 'react-native-confetti-cannon' {
  import React from 'react';
  
  export interface ConfettiProps {
    count?: number;
    origin?: { x: number; y: number };
    explosionSpeed?: number;
    fallSpeed?: number;
    fadeOut?: boolean;
    autoStart?: boolean;
    autoStartDelay?: number;
    colors?: string[];
    onAnimationEnd?: () => void;
  }
  
  export default class ConfettiCannon extends React.Component<ConfettiProps> {
    start: () => void;
    stop: () => void;
  }
}
