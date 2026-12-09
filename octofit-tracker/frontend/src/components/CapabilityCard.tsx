import { useEffect, useState, type ReactNode } from 'react';
import { getJson } from '../api/client.js';

type Props<TResponse, TItem> = {
  title: string;
  description: string;
  path: string;
  emptyText: string;
  getItems: (response: TResponse) => TItem[];
  renderItem: (item: TItem) => ReactNode;
};

export function CapabilityCard<TResponse, TItem>({
  title,
  description,
  path,
  emptyText,
  getItems,
  renderItem,
}: Props<TResponse, TItem>) {
  const [items, setItems] = useState<TItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setItems(null);
    setError(null);

    getJson<TResponse>(path)
      .then((response) => {
        if (!cancelled) setItems(getItems(response));
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : 'Unknown request error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [getItems, path]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {items === null && error === null && <p role="status">Loading {title.toLowerCase()}...</p>}
        {error !== null && <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>}
        {items !== null && items.length === 0 && <p>{emptyText}</p>}
        {items !== null && items.length > 0 && (
          <ul>
            {items.map((item, index) => (
              <li key={index}>{renderItem(item)}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
