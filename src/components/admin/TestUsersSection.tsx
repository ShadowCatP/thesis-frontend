import {
  useCreateTestUsers,
  useDeleteTestUsers,
  useTestUsers,
} from '#/api/admin';
import type { CreatedTestUser } from '#/api/admin';
import { Button } from '#/components/ui/button';
import { useState } from 'react';

const inputClass =
  'border-input h-9 rounded-md border bg-transparent px-2 text-sm';

export function TestUsersSection() {
  const { data: testUsers, isLoading } = useTestUsers();
  const createUsers = useCreateTestUsers();
  const deleteUsers = useDeleteTestUsers();
  const [count, setCount] = useState(5);
  const [justCreated, setJustCreated] = useState<CreatedTestUser[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-bold">Test users</h2>

      <div className="flex items-center gap-2">
        <input
          type="number"
          min={1}
          max={100}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          className={`${inputClass} w-20`}
        />
        <Button
          onClick={async () => {
            const created = await createUsers.mutateAsync(count);
            setJustCreated(created);
          }}
          disabled={createUsers.isPending}
        >
          {createUsers.isPending ? 'Creating...' : 'Create users'}
        </Button>
      </div>

      {justCreated.length > 0 && (
        <div>
          <p className="text-sm font-medium">
            Just created (passwords shown once — copy them now):
          </p>
          <table className="mt-1 w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500">
                <th>Username</th>
                <th>Email</th>
                <th>Password</th>
              </tr>
            </thead>
            <tbody>
              {justCreated.map((u) => (
                <tr key={u.id} className="font-mono">
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>{u.password}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">All test users</p>
          <Button
            variant="outline"
            size="sm"
            disabled={selected.size === 0 || deleteUsers.isPending}
            onClick={async () => {
              await deleteUsers.mutateAsync(Array.from(selected));
              setSelected(new Set());
            }}
          >
            Delete selected ({selected.size})
          </Button>
        </div>

        {isLoading && <p className="text-sm text-gray-500">Loading...</p>}
        {testUsers?.length === 0 && (
          <p className="text-sm text-gray-500">No test users yet</p>
        )}

        <table className="mt-1 w-full text-sm">
          <tbody>
            {testUsers?.map((u) => (
              <tr key={u.id}>
                <td className="w-6">
                  <input
                    type="checkbox"
                    checked={selected.has(u.id)}
                    onChange={(e) => {
                      const next = new Set(selected);
                      if (e.target.checked) next.add(u.id);
                      else next.delete(u.id);
                      setSelected(next);
                    }}
                  />
                </td>
                <td>{u.username}</td>
                <td>{u.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
