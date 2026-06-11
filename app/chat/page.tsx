import Link from 'next/link'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat'
import { getUserBySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export default async function ChatPage() {
  const cookieStore = await cookies()
  const user = getUserBySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value)

  if (!user) {
    redirect('/login?next=/chat')
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="flex-1 px-3 py-3 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/"
            className="mb-3 inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground md:text-sm lg:mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Înapoi la pagina principală
          </Link>

          <AnimatedAIChat minHeightClassName="h-[calc(100svh-128px)] min-h-[520px] max-h-[760px] md:h-[calc(100vh-220px)] md:min-h-[560px] md:max-h-[780px]" />
        </div>
      </main>

      <Footer />
    </div>
  )
}
