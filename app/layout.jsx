import "./globals.css";

export const metadata = {
  title: "Refresh — Ramadan Companion",
  description:
    "Live Sehri & Iftar countdown with 5 daily prayer times for your location.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Lato:wght@300;400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
