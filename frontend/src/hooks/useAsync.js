import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Tải dữ liệu bất đồng bộ; chạy lại khi deps đổi hoặc gọi reload().
 * Kết quả của request cũ bị bỏ qua nếu deps đã đổi hoặc component đã unmount.
 * Trong lúc tải lại, data cũ vẫn được giữ để tránh nháy giao diện.
 */
export function useAsync(fn, deps = []) {
  const [nonce, setNonce] = useState(0);
  const key = JSON.stringify([deps, nonce]);
  const [state, setState] = useState({ key: null, data: undefined, error: null });
  const fnRef = useRef(fn);

  useEffect(() => {
    fnRef.current = fn;
  });

  useEffect(() => {
    let cancelled = false;
    fnRef.current()
      .then((data) => !cancelled && setState({ key, data, error: null }))
      .catch((error) => !cancelled && setState((s) => ({ key, data: s.data, error })));
    return () => {
      cancelled = true;
    };
  }, [key]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const setData = useCallback((data) => setState((s) => ({ ...s, data })), []);
  const loading = state.key !== key;

  return { data: state.data, error: loading ? null : state.error, loading, reload, setData };
}
