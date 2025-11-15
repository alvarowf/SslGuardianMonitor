import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SSL Guardian - Monitor de Certificados SSL/TLS",
  description: "Monitore a validade de certificados SSL/TLS de múltiplos domínios",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="min-h-screen bg-gray-50">
          <header className="bg-white shadow">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <h1 className="text-3xl font-bold text-gray-900">
                🔒 SSL Guardian
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Monitor de Validade de Certificados SSL/TLS
              </p>
            </div>
          </header>
          <main>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
