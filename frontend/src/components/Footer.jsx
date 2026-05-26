import React from 'react';

const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white py-6 dark:border-dark-900 dark:bg-dark-950">
      <div className="mx-auto max-w-7xl px-4 text-center text-xs text-slate-400 dark:text-slate-500 sm:px-6 lg:px-8">
        <p>&copy; {new Date().getFullYear()} MockMate AI. All rights reserved.</p>
        <p className="mt-1">Empowering candidates worldwide with premium AI interview feedback.</p>
      </div>
    </footer>
  );
};

export default Footer;
