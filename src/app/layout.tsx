import type { Metadata } from "next";
import { ThemeProvider } from "../components/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Đoán Tỉnh Việt Nam — Thử thách địa lý tương tác",
  description: "Trò chơi bản đồ tương tác rèn luyện địa lý Việt Nam. Đoán tên, đoán vị trí, và đoán hình dạng tỉnh thành. Hỗ trợ 63 và 34 tỉnh thành.",
  openGraph: {
    title: "Đoán Tỉnh Việt Nam",
    description: "Thử thách địa lý với bản đồ tương tác hiện đại",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="h-full" suppressHydrationWarning>
      <head>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var test = '__test_ls__';
                window.localStorage.setItem(test, test);
                window.localStorage.removeItem(test);
              } catch (e) {
                var storage = {};
                Object.defineProperty(window, 'localStorage', {
                  value: {
                    getItem: function(k) { return storage[k] || null; },
                    setItem: function(k, v) { storage[k] = String(v); },
                    removeItem: function(k) { delete storage[k]; },
                    clear: function() { storage = {}; },
                    key: function(i) { return Object.keys(storage)[i] || null; },
                    length: 0
                  },
                  configurable: true,
                  writable: true
                });
              }
            `,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;700&family=Instrument+Serif:ital,wght@0,400;0,400italic;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-[100dvh] flex flex-col antialiased" suppressHydrationWarning>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
