import type { StreamCategory } from '#/api/categories';
import { Link } from '@tanstack/react-router';
import { Card, CardContent } from './ui/card';

interface CategoryCardProps {
  category: StreamCategory;
}

export const CategoryCard = ({ category }: CategoryCardProps) => {
  return (
    <Link
      to={'/categories/$categorySlug'}
      params={{ categorySlug: category.slug }}
    >
      <Card className="hover:bg-accent transition-colors">
        <CardContent>
          <span>{category.name}</span>
        </CardContent>
      </Card>
    </Link>
  );
};
