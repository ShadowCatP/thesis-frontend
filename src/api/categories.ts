import { queryOptions, useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';

export type StreamCategory = {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
};

export const categoriesKeys = {
  all: ['categories'],
  list: () => [...categoriesKeys.all, 'list'],
};

export const getCategories = () => apiFetch<StreamCategory[]>('/categories');

export const getCategoriesOptions = () =>
  queryOptions({ queryKey: categoriesKeys.list(), queryFn: getCategories });

export const useCategories = () => useQuery(getCategoriesOptions());
