import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '@/theme/theme';
import { QueryErrorState, SafeImage } from '@/components/common';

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
