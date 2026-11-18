'use client';

import * as React from 'react';

export function useProductGallery(tintBg: string) {
  const tintOptions = React.useMemo(
    () => [tintBg, '#EFE3D2', '#E5E7DC', '#F0DDE0'],
    [tintBg]
  );
  const [activeTintIndex, setActiveTintIndex] = React.useState(0);

  return {
    tintOptions,
    activeTintIndex,
    setActiveTintIndex,
  };
}

