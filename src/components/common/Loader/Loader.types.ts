import { CircularProgressProps } from '@mui/material/CircularProgress';
import { SxProps, Theme } from '@mui/material/styles';

export interface LoaderProps {
  /** Accessible label read by screen readers and optionally rendered beside/below the spinner. */
  label?: string;
  /** Render label visibly alongside or below the spinner. */
  showLabel?: boolean;
  /** Spinner diameter in pixels. Defaults to 24 (or 16 when inline is true). */
  size?: number;
  /** MUI CircularProgress color. Defaults to 'inherit' when inline, otherwise 'primary'. */
  color?: CircularProgressProps['color'];
  /** Compact inline layout suitable for inside buttons, inputs, and table controls. */
  inline?: boolean;
  /** Vertical centering container height when inline is false. */
  minHeight?: number | string;
  sx?: SxProps<Theme>;
}
