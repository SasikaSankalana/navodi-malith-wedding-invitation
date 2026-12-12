import './globals.css';

export const metadata = {
  title: 'Mandalaa Lotus – Ivory & Gold Wedding Invitation',
  description: 'A Sinhala & English ivory and gold wedding invitation.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#F6EEDB',
};

export default function RootLayout({ children }) {
  return (
    <html lang="si">
      <head>
        <link rel="preload" href="/fonts/nimsara.ttf" as="font" type="font/ttf" crossOrigin="" />
        <link rel="preload" href="/fonts/sara-seth.ttf" as="font" type="font/ttf" crossOrigin="" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Abhaya+Libre:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,500;1,600;1,700&family=Playfair+Display:wght@400;600&family=Montserrat:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="locked">{children}</body>
    </html>
  );
}
