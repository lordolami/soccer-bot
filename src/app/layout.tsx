export const metadata = { title: 'Soccer Bot', description: 'Automated Soccer News Poster' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#0A0F1E', color: '#E2E8F0', fontFamily: 'system-ui, Arial, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
