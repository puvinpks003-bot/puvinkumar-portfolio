import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { LenisProvider } from "@/components/providers/LenisProvider";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#050507" },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "Puvinkumar S — Full-Stack Developer & Django Specialist",
    template: "%s | Puvinkumar S",
  },
  description:
    "Portfolio of Puvinkumar S, a Full-Stack Developer and Django Specialist with 4 years 10 months of experience building scalable web applications, financial platforms, and backend systems.",
  keywords: [
    "Puvinkumar S",
    "Puvin Kumar S",
    "Django Developer",
    "Python Developer",
    "Full-Stack Developer",
    "FastAPI",
    "Django REST Framework",
    "PostgreSQL",
    "Chennai",
    "Erode",
    "India",
  ],
  authors: [{ name: "Puvinkumar S" }],
  creator: "Puvinkumar S",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Puvinkumar S — Full-Stack Developer | Django Specialist",
    description:
      "I build scalable digital products, intelligent backend systems and powerful web applications that solve real business problems.",
    siteName: "Puvinkumar S Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Puvinkumar S — Full-Stack Developer | Django Specialist",
    description:
      "4 years 10 months of experience engineering scalable Python, Django, PostgreSQL, and full-stack web applications.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){document.querySelector('meta[name="color-scheme"]').content=s;}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full bg-canvas text-ink selection:bg-blue-500/25 selection:text-ink">
        <a
          href="#main-content"
          className="visually-hidden fixed top-4 left-4 z-[100] rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg"
        >
          Skip to main content
        </a>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
