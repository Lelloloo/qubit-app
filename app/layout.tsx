import "./globals.css";
import Link from "next/link";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "OmniaConverter | All-in-One Digital Workspace",
  description: "Converti, modifica e gestisci i tuoi file in locale.",
  verification: {
    google: "gLWg8HRpWok1kcZYP6CtV5Bf6dmBGd8SI4NXeiAjbEk",
  },
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it">
      <body className={`${inter.className} bg-gray-50 text-gray-900 min-h-screen flex flex-col`}>
        {/* Barra di Navigazione Globale */}
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="text-2xl font-extrabold tracking-tight">
              Qubit<span className="text-blue-600">.</span>
            </Link>
            
            <div className="flex gap-6 text-sm font-bold text-gray-500">
              <Link href="/" className="hover:text-blue-600 transition-colors focus:text-blue-600">
                Convert
              </Link>
              <Link href="/video" className="hover:text-blue-600 transition-colors">
                Video
              </Link>
              <Link href="/photo" className="hover:text-blue-600 transition-colors">
                Photo
              </Link>
              <Link href="/pdf" className="hover:text-blue-600 transition-colors">
                PDF
              </Link>
            </div>
          </div>
        </nav>

        {/* Contenuto dinamico delle varie pagine */}
        <div className="flex-grow">
          {children}
        </div>
      </body>
    </html>
  );
}
