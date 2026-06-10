export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-black">HaneXes</h1>
          <p className="text-sm text-gray-600">Sales Intelligence Platform</p>
        </div>
        {children}
      </div>
    </div>
  )
}
