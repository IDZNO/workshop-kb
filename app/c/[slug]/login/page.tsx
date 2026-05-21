import { loginClient } from './actions'

export default async function ClientLoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { slug } = await params
  const { error } = await searchParams

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="mb-10">
          <p className="text-xs font-medium text-stone-400 uppercase tracking-widest mb-2">
            Skyddad sida
          </p>
          <h1 className="text-2xl font-semibold text-stone-900">Ange lösenord</h1>
          <p className="text-sm text-stone-400 mt-1">
            Den här sidan är lösenordsskyddad.
          </p>
        </div>

        <form className="space-y-4">
          <input type="hidden" name="slug" value={slug} />
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-stone-700 mb-1.5">
              Lösenord
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoFocus
              className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:border-transparent"
            />
          </div>

          {error && (
            <p className="text-sm text-red-500">Fel lösenord. Försök igen.</p>
          )}

          <button
            formAction={loginClient}
            className="w-full rounded-lg bg-stone-900 text-white text-sm font-medium px-4 py-2.5 hover:bg-stone-700 transition-colors"
          >
            Öppna
          </button>
        </form>
      </div>
    </div>
  )
}
