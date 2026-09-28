import type { StreamCategory } from '#/api/categories';
import { Link } from '@tanstack/react-router';
import { Card, CardContent } from '../ui/card';

interface CategoryCardProps {
  category: StreamCategory;
}

export const CategoryCard = ({ category }: CategoryCardProps) => {
  return (
    <Link
      to={'/categories/$categorySlug'}
      params={{ categorySlug: category.slug }}
    >
      <Card className="hover:bg-accent pt-0 transition-colors">
        <div className="bg-muted aspect-3/4">
          {category.imageUrl && (
            <img
              src={category.imageUrl}
              alt={category.name}
              className="h-full w-full object-cover"
            />
          )}
        </div>
        <CardContent>
          <span>{category.name}</span>
        </CardContent>
      </Card>
    </Link>
  );
};
