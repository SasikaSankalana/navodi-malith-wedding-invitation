import './globals.css';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

const title = 'Navodi & Malith – Wedding Invitation';
const description =
  'With joy, we invite you to the wedding of Navodi & Malith on Friday, 15 January 2027 at Saminro Grand Palace, Kiribathgoda. | නවෝදි සහ මලිත්ගේ මංගල ආරාධනාව.';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: { title, description, type: 'website', locale: 'en_US', alternateLocale: ['si_LK'], siteName: 'Navodi & Malith' },
  twitter: { card: 'summary_large_image', title, description },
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
