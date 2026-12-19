'use client';

import { useAuth } from '@clerk/nextjs';
import { useMemo } from 'react';
import { createApi } from '@/lib/api';

export const useApi = () => {
  const { getToken } = useAuth();
  return useMemo(() => createApi(() => getToken()), [getToken]);
};
