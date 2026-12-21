'use client';

import { useEffect, useRef, useState, MouseEvent } from 'react';
import Button from '@mui/material/Button';
import { Loader } from '../Loader';
import { ActionButtonProps } from './ActionButton.types';

/**
 * Reusable async-aware button that disables duplicate submissions, shows an inline Loader
 * while pending, and automatically resets if the async handler rejects.
 */
export function ActionButton({
  loading = false,
  loadingText,
  spinnerSize = 16,
  disabled = false,
  startIcon,
  children,
  onClick,
  ...rest
}: ActionButtonProps) {
  const [internalLoading, setInternalLoading] = useState(false);
  const pendingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isPending = Boolean(loading || internalLoading);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled || isPending || pendingRef.current) {
      event.preventDefault();
      return;
    }

    if (!onClick) return;

    const result = onClick(event);
    if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
      pendingRef.current = true;
      setInternalLoading(true);
      Promise.resolve(result)
        .catch(() => {
          // Avoid unhandled rejection on internal cleanup chain; caller handles errors.
        })
        .finally(() => {
          pendingRef.current = false;
          if (mountedRef.current) {
            setInternalLoading(false);
          }
        });
    }
  };

  return (
    <Button
      {...rest}
      disabled={disabled || isPending}
      aria-busy={isPending || undefined}
      onClick={onClick ? handleClick : undefined}
      startIcon={isPending ? <Loader size={spinnerSize} color="inherit" inline /> : startIcon}
    >
      {isPending && loadingText ? loadingText : children}
    </Button>
  );
}
