import { useEffect, useState } from 'react';

/** Result of an async loader for `key`; undefined while it loads. */
export function useLoaded<T>(key: string, load: () => Promise<T>): T | undefined {
  const [state, setState] = useState<{ key: string; value: T } | undefined>();
  useEffect(() => {
    let live = true;
    load().then((value) => live && setState({ key, value }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state && state.key === key ? state.value : undefined;
}
