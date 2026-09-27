import { queryOptions, useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';

export type StreamCategory = {
  id: string;
  slug: string;
  name: string;
};

export const categoriesKeys = {
  all: ['categories'],
};

export const getCategories = () => apiFetch<StreamCategory[]>('/categories');

export const getCategoriesOptions = () =>
  queryOptions({ queryKey: categoriesKeys.all, queryFn: getCategories });

export const useCategories = () => useQuery(getCategoriesOptions());
