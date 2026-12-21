export interface ProductGridSkeletonProps {
  count?: number;
  columns?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
  };
}

export interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

export interface OrderListSkeletonProps {
  count?: number;
}
