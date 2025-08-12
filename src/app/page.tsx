"use client"

import RegistrationFlow from "../components/RegistrationFlow"

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Meta-style Header */}
      {/* <header className="bg-white shadow-sm border-b">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-center">
            <div className="text-blue-600 text-3xl font-bold">facebook</div>
          </div>
        </div>
      </header> */}

      {/* Main Registration Content */}
      <main className="max-w-md mx-auto px-4 py-8">
        <RegistrationFlow />
      </main>

      {/* Meta-style Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-md mx-auto px-4 py-6">
          <div className="text-center text-gray-500 text-sm">
            <p>Gily © 2025</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
