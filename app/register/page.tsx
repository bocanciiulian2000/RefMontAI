import { Suspense } from 'react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { AuthForm } from '@/components/auth/auth-form'

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-6 lg:px-8 lg:py-12">
        <Suspense fallback={null}>
          <AuthForm mode="register" />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
