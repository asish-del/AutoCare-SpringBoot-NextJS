import './globals.css';
import Nav from '../components/Nav';

export const metadata = {
  title: 'Auto Care Agency - Doorstep Car Service',
  description: 'ASDC-certified technicians, 100% genuine OEM parts, transparent digital approvals.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main className="wrap">{children}</main>
        <footer className="footer">Auto Care Agency - Community Service Project, Vishnu Institute of Technology, Bhimavaram</footer>
      </body>
    </html>
  );
}
