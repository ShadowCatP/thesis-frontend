import { TextField } from '#/components/TextField'
import { useForm } from '@tanstack/react-form'
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const Route = createFileRoute('/auth/login')({
  component: RouteComponent,
})

function RouteComponent() {
  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onChange: loginSchema,
    },
    onSubmit: async ({ value }) => {
      alert(`submitted: ${value.email} ${value.password}`)
    },
  })

  return (
    <main className="flex min-h-screen items-center justify-center">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
        className="flex w-full max-w-sm flex-col gap-4 border-2 border-black p-6"
      >
        <div>
          <form.Field name="email">
            {(field) => <TextField field={field} type="email" label="Email" />}
          </form.Field>
        </div>

        <div>
          <form.Field name="password">
            {(field) => (
              <TextField field={field} type="password" label="Password" />
            )}
          </form.Field>
        </div>

        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
        >
          {([canSubmit, isSubmitting]) => (
            <button
              type="submit"
              disabled={!canSubmit}
              className="cursor-pointer border-2 border-black disabled:bg-gray-600 disabled:text-white"
            >
              {isSubmitting ? 'Submitting...' : 'Login'}
            </button>
          )}
        </form.Subscribe>
      </form>
    </main>
  )
}
