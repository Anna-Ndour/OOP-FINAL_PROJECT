import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(path !== null);

  const load = useCallback(() => {
    if (path === null) { setLoading(false); return; }
    setLoading(true);
    api.get<T>(path)
      .then((reply) => { setData(reply); setError(''); })
      .catch((caught) => setError(caught instanceof Error ? caught.message : 'Unable to load data.'))
      .finally(() => setLoading(false));
  }, [path]);

  useEffect(() => { load(); }, [load]);
  return { data, error, loading, reload: load, setData };
}
