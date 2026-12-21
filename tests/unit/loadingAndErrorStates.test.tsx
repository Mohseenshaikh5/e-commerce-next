import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '@/theme/theme';
import { tokens } from '@/theme/tokens';
import {
  ActionButton,
  ConfirmDialog,
  Loader,
  QueryErrorState,
  SafeImage,
} from '@/components/common';

describe('QueryErrorState & SafeImage', () => {
  it('renders error alert and calls onRetry when Try again is clicked', () => {
    const onRetry = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <QueryErrorState
          title="Load failed"
          message="Temporary network issue"
          onRetry={onRetry}
        />
      </ThemeProvider>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Load failed')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders fallback illustration when SafeImage src is omitted or errors', () => {
    const { rerender } = render(
      <ThemeProvider theme={theme}>
        <SafeImage src={null} alt="Missing serum" width={80} height={80} fallbackType="serum" />
      </ThemeProvider>
    );

    expect(screen.queryByRole('img', { name: 'Missing serum' })).not.toBeInTheDocument();

    rerender(
      <ThemeProvider theme={theme}>
        <SafeImage
          src="/images/broken-sample.jpg"
          alt="Broken serum"
          width={80}
          height={80}
          fallbackType="serum"
        />
      </ThemeProvider>
    );

    const img = screen.getByAltText('Broken serum');
    fireEvent.error(img);
    expect(screen.queryByAltText('Broken serum')).not.toBeInTheDocument();
  });
});

describe('Phase 2 UI: Loader, ActionButton, ConfirmDialog, and cardSurface token', () => {
  it('uses 1px cardSurface token without modifying theme.shape.borderRadius', () => {
    expect(tokens.radii.cardSurface).toBe('1px');
    expect(theme.shape.borderRadius).toBe(24);
  });

  it('renders Loader with accessible status role and optional visible label', () => {
    render(
      <ThemeProvider theme={theme}>
        <Loader showLabel label="Loading items..." />
      </ThemeProvider>
    );

    const status = screen.getByRole('status', { name: 'Loading items...' });
    expect(status).toBeInTheDocument();
    expect(screen.getByText('Loading items...')).toBeInTheDocument();
  });

  it('ActionButton blocks double clicks during pending async action and resets after error', async () => {
    let rejectPromise: ((err: Error) => void) | undefined;
    const handler = vi.fn(
      () =>
        new Promise<void>((_resolve, reject) => {
          rejectPromise = reject;
        })
    );

    render(
      <ThemeProvider theme={theme}>
        <ActionButton onClick={handler} loadingText="Saving...">
          Save
        </ActionButton>
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /save/i });
    fireEvent.click(button);
    fireEvent.click(button);

    expect(handler).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Saving...')).toBeInTheDocument();

    await act(async () => {
      rejectPromise?.(new Error('Network failure'));
    });

    await waitFor(() => {
      expect(button).not.toBeDisabled();
      expect(screen.getByText('Save')).toBeInTheDocument();
    });
  });

  it('ConfirmDialog disables both Cancel and Confirm while loading and shows spinner', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <ConfirmDialog
          open
          title="Delete Item"
          message="Are you sure?"
          confirmText="Confirm Delete"
          cancelText="Cancel"
          loading
          onConfirm={onConfirm}
          onCancel={onCancel}
        />
      </ThemeProvider>
    );

    const cancelBtn = screen.getByRole('button', { name: 'Cancel' });
    const confirmBtn = screen.getByRole('button', { name: /confirm delete/i });
    expect(cancelBtn).toBeDisabled();
    expect(confirmBtn).toBeDisabled();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
