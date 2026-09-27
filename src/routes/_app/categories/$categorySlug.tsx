import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/categories/$categorySlug')({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_app/categories/$categoryId"!</div>;
}
