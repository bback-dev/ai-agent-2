import { useState, useEffect } from 'react';

/**
 * EventSource를 사용하여 SSE 스트림에 연결하는 훅
 * @param {string} url - SSE 엔드포인트 URL
 * @returns {{ data: any, connected: boolean, error: Error|null }}
 */
export function useEventSource(url) {
  const [data, setData] = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let es = null;
    let reconnectTimer = null;

    function connect() {
      es = new EventSource(url);

      es.onopen = () => {
        setConnected(true);
        setError(null);
      };

      es.onmessage = (event) => {
        if (event.data === 'keep-alive') return;
        try {
          const parsed = JSON.parse(event.data);
          setData(parsed);
          setConnected(true);
        } catch (err) {
          console.warn('[SSE] Failed to parse event data:', err);
        }
      };

      es.onerror = () => {
        setConnected(false);
        setError(new Error('SSE connection lost'));
        es.close();
        reconnectTimer = setTimeout(connect, 5000);
      };
    }

    connect();

    return () => {
      clearTimeout(reconnectTimer);
      if (es) es.close();
      setConnected(false);
    };
  }, [url]);

  return { data, connected, error };
}
