import React, { FC } from 'react';
import { Skeleton } from '@mui/material';

interface BaseSkeletonProps {
  width?: number | string;
  height?: number | string;
}

const BaseSkeleton: FC<BaseSkeletonProps> = (props) => {
  const { width, height = 450 } = props;
  return (
    <Skeleton
      animation="pulse"
      variant="rectangular"
      width={width}
      height={height}
      sx={{ borderRadius: '6px' }}
    />
  );
};

export default BaseSkeleton;
