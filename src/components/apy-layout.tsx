"use client";
import React, { useState } from "react";
import Header from "./header";
import Menu from "./menu";

interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout = ({ children }: AppLayoutProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col">
      <Header
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
      />

      <Menu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      <main className="lg:pl-60 pl-0 pt-14 min-h-screen transition-all duration-200 w-full overflow-x-hidden">
        <div className="p-3 sm:p-4 md:p-5 max-w-full">{children}</div>
      </main>
    </div>
  );
};

export default AppLayout;
