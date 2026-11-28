import './globals.css';
import Nav from '../components/Nav';

export const metadata = {
  title: 'AutoCare Agency | Doorstep Car Servicing',
  description: 'Book car servicing with ASDC-certified technicians, genuine OEM parts, and photo or video proof of replacements.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Nav />
        <main className="site-main" id="main-content" tabIndex={-1}>{children}</main>
        <footer className="footer">
          <div className="wrap footer-inner">
            <span className="footer-brand">AutoCare Agency</span>
            <span>Community Service Project · Vishnu Institute of Technology, Bhimavaram</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
