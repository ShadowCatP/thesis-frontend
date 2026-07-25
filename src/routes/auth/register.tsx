import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { useForm } from '@tanstack/react-form'

const registerSchema = z.object({
  email: z.email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const Route = createFileRoute('/auth/register')({
  component: RouteComponent,
})

function RouteComponent() {
  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onChange: registerSchema,
    },
    onSubmit: async ({ value }) => {
      alert(`submitted: ${value.email} ${value.password}`)
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <div>
        <form.Field name="email">
          {(field) => (
            <div>
              <label htmlFor={field.name}>Email</label>
              <input
                id={field.name}
                name={field.name}
                type="email"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              {field.state.meta.errors.length > 0 && (
                <span>
                  {field.state.meta.errors
                    .map((err) => err?.message)
                    .join(', ')}
                </span>
              )}
            </div>
          )}
        </form.Field>
      </div>

      <div>
        <form.Field name="password">
          {(field) => (
            <div>
              <label htmlFor={field.name}>Password</label>
              <input
                id={field.name}
                name={field.name}
                type="password"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              {field.state.meta.errors.length > 0 && (
                <span>
                  {field.state.meta.errors
                    .map((err) => err?.message)
                    .join(', ')}
                </span>
              )}
            </div>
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
            className="border-2 border-black disabled:bg-gray-600 disabled:text-white cursor-pointer"
          >
            {isSubmitting ? 'Submitting...' : 'Register'}
          </button>
        )}
      </form.Subscribe>
    </form>
  )
}
