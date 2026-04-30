const Footer = () => {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white/70">
      <div className="container-page py-6 text-sm text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
        <p>© {new Date().getFullYear()} DriveFlow. All rights reserved.</p>
        <p>Built for speed, safety, and seamless rentals.</p>
      </div>
    </footer>
  );
};

export default Footer;
