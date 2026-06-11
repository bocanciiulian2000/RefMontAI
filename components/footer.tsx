import Link from 'next/link'
import Image from 'next/image'

export function Footer() {
  return (
    <footer className="mt-auto min-h-[190px] border-t border-border bg-card md:h-[300px]">
      <div className="mx-auto flex min-h-[190px] max-w-7xl flex-col justify-center px-4 py-5 md:h-full md:py-8 lg:px-8">
        <div className="grid grid-cols-3 gap-3 text-left md:gap-8">
          {/* Brand */}
          <div className="space-y-2 md:space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/logo.png"
                alt="RefMontAI"
                width={44}
                height={33}
                className="block object-contain md:h-[42px] md:w-[56px]"
              />
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-foreground md:text-lg">RefMontAI</span>
                <span className="text-xs text-muted-foreground">România</span>
              </div>
            </Link>
            <p className="text-xs leading-5 text-muted-foreground md:text-sm">
              Platformă pentru descoperirea și rezervarea refugiilor montane din România, cu recomandări asistate de AI.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="mb-2 text-xs font-semibold text-foreground md:mb-4 md:text-sm">Destinații populare</h3>
            <ul className="space-y-1 md:space-y-2">
              <li>
                <Link href="/refugii?mountain=Mun%C8%9Bii%20F%C4%83g%C4%83ra%C8%99ului" className="text-xs text-muted-foreground hover:text-foreground md:text-sm">
                  Munții Făgărașului
                </Link>
              </li>
              <li>
                <Link href="/refugii?mountain=Mun%C8%9Bii%20Bucegi" className="text-xs text-muted-foreground hover:text-foreground md:text-sm">
                  Munții Bucegi
                </Link>
              </li>
              <li>
                <Link href="/refugii?mountain=Mun%C8%9Bii%20Retezat" className="text-xs text-muted-foreground hover:text-foreground md:text-sm">
                  Munții Retezat
                </Link>
              </li>
              <li>
                <Link href="/refugii?mountain=Mun%C8%9Bii%20Piatra%20Craiului" className="text-xs text-muted-foreground hover:text-foreground md:text-sm">
                  Munții Piatra Craiului
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-semibold text-foreground md:mb-4 md:text-sm">Asistență</h3>
            <ul className="space-y-1 md:space-y-2">
              <li>
                <Link href="/chat" className="text-xs text-muted-foreground hover:text-foreground md:text-sm">
                  Asistent AI
                </Link>
              </li>
              <li>
                <Link href="/despre" className="text-xs text-muted-foreground hover:text-foreground md:text-sm">
                  Despre RefMontAI
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-xs text-muted-foreground hover:text-foreground md:text-sm">
                  Contact și inquiries
                </Link>
              </li>
              <li>
                <span className="text-xs text-muted-foreground md:text-sm">
                  Urgențe: 112 / Salvamont
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-border pt-4 md:mt-12 md:pt-8">
          <p className="text-xs text-muted-foreground md:text-sm">
            &copy; {new Date().getFullYear()} RefMontAI. Toate drepturile rezervate.
          </p>
          <div className="flex gap-4">
            <Link href="#" className="text-muted-foreground hover:text-foreground">
              <span className="sr-only">Facebook</span>
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
              </svg>
            </Link>
            <Link href="#" className="text-muted-foreground hover:text-foreground">
              <span className="sr-only">Instagram</span>
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
