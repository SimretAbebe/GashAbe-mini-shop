import React, { useState, useEffect } from 'react';
import { getItems } from '../lib/api';
import type { Item } from '../types/models';
import { ItemForm } from '../components/ItemForm';
import { ItemList } from '../components/ItemList';

export const ItemsPage: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await getItems();
      setItems(data);
    } catch (err) {
      console.error('Failed to fetch items', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ItemForm onItemAdded={fetchItems} />
      <ItemList items={items} loading={loading} />
    </div>
  );
};
