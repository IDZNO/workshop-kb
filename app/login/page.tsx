import { login } from './actions'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <div className="w-full max-w-sm">
      <div className="mb-10">
        <h1 className="text-2xl font-semibold text-stone-900 tracking-tight">Workshop KB</h1>
        <p className="text-sm text-stone-400 mt-1">Din privata arbetsyta</p>
      </div>

      <form className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-stone-700 mb-1.5">
            E-post
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-stone-700 mb-1.5">
            Lösenord
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:border-transparent"
          />
        </div>

        {error && (
          <p className="text-sm text-red-500">Fel e-post eller lösenord.</p>
        )}

        <button
          formAction={login}
          className="w-full rounded-lg bg-stone-900 text-white text-sm font-medium px-4 py-2.5 hover:bg-stone-700 transition-colors mt-2"
        >
          Logga in
        </button>
      </form>
    </div>
  )
}
