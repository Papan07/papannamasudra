"use client";

import React from "react";
import { AppProvider, useApp } from "../context/AppContext";
import { AppHeader } from "./AppHeader";
import { AppFooter } from "./AppFooter";
import { AccessibilityPanel } from "./AccessibilityPanel";
import { ContactDialog } from "./ContactDialog";
import { RouteTransitionOverlay } from "./RouteTransitionOverlay";
import { LoadingScreen } from "./LoadingScreen";
import { PortfolioCursor } from "./PortfolioCursor";

function ShellInner({ children }: { children: React.ReactNode }) {
  const { mobileMenuOpen, t } = useApp();

  return (
    <>
      <a href="#main" className="skip-link heading-xs">
        {t.nav.skipToContent}
      </a>
      <AppHeader />
      <div inert={mobileMenuOpen} className="contents">
        <main id="main" className="flex-1">
          {children}
        </main>
        <AppFooter />
      </div>
      <AccessibilityPanel />
      <ContactDialog />
      <RouteTransitionOverlay />
      <LoadingScreen />
      <PortfolioCursor />
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <ShellInner>{children}</ShellInner>
    </AppProvider>
  );
}
