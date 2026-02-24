import type React from "react"
import type { Metadata } from "next"
import { Inter, Poppins } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProvider } from "@/components/theme-provider"
import { ChatLayout } from "@/components/chat/chat-layout"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
})

export const metadata: Metadata = {
  title: "SPARQNOW.ai - Chat",
  description: "AI-powered expert discovery and conversational interface",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${poppins.variable}`}>
      <body className={`font-sans antialiased`}>
        <ThemeProvider>
          <ChatLayout>{children}</ChatLayout>
        </ThemeProvider>
        <Analytics />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Hide Next.js dev indicator and compiling status
              (function() {
                function hideDevIndicator() {
                  // Remove Next.js build indicator
                  const indicator = document.getElementById('__next-build-indicator');
                  if (indicator) indicator.remove();
                  
                  // Remove any element with "compiling" text in bottom left
                  const allDivs = document.querySelectorAll('body > div');
                  allDivs.forEach(div => {
                    const style = window.getComputedStyle(div);
                    if ((style.position === 'fixed' || style.position === 'absolute') && 
                        (style.bottom === '0px' || style.bottom.includes('px')) &&
                        (style.left === '0px' || style.left.includes('px'))) {
                      const text = div.textContent || div.innerText || '';
                      if (text.toLowerCase().includes('compiling') || 
                          text.toLowerCase().includes('building') ||
                          div.querySelector('img[alt*="N"]') ||
                          div.querySelector('img[src*="icon"]')) {
                        div.style.display = 'none';
                        div.remove();
                      }
                    }
                  });
                  
                  // Remove Next.js portal elements
                  const portals = document.querySelectorAll('nextjs-portal, [data-nextjs-toast]');
                  portals.forEach(portal => portal.remove());
                }
                
                // Run immediately and on DOM changes
                hideDevIndicator();
                if (document.readyState === 'loading') {
                  document.addEventListener('DOMContentLoaded', hideDevIndicator);
                }
                const observer = new MutationObserver(hideDevIndicator);
                observer.observe(document.body, { childList: true, subtree: true });
              })();
            `,
          }}
        />
      </body>
    </html>
  )
}
