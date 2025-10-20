import './globals.css'; // Add this import

export const metadata = {
  title: 'Support Ticket System',
  description: 'Customer Support Ticketing System',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}