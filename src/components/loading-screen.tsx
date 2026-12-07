export function LoadingScreen() {
  return (
    <main className="grid min-h-svh place-items-center bg-samuh-app-bg">
      <div
        className="relative size-8 animate-spin"
        role="status"
        aria-label="Loading"
      >
        <span className="absolute left-1 top-1 size-2 rounded-full bg-samuh-green" />
        <span className="absolute right-1 top-1 size-2 rounded-full bg-samuh-green" />
        <span className="absolute bottom-1 left-1 size-2 rounded-full bg-samuh-green" />
        <span className="absolute bottom-1 right-1 size-2 rounded-full bg-samuh-green" />
      </div>
    </main>
  )
}
