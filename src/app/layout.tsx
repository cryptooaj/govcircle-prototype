import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { ThemeScript } from '@/components/layout/theme-script';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { PageTransition } from '@/components/motion/page-transition';
import { OpinionSessionProvider } from '@/features/opinions/components/opinion-session-provider';
import { AccountButton } from '@/features/profile/components/account-button';
import { ProfileProvider } from '@/features/profile/components/profile-provider';
import { GoogleButton } from '@/features/sign-in/components/google-button';
import { getSignInState } from '@/features/sign-in/server/session';
import { ViewModeButton } from '@/features/view-mode/components/view-mode-button';
import { ViewModeProvider } from '@/features/view-mode/components/view-mode-provider';
import { getViewMode } from '@/features/view-mode/server/get-view-mode';
import { WalletProvider } from '@/features/wallet/components/wallet-provider';

import './globals.css';

export const metadata: Metadata = {
  title: { default: 'GovCircle', template: '%s | GovCircle' },
  description: 'Read constitutions, see how they changed, and discuss amendments with the community.',
};

export const viewport: Viewport = { themeColor: '#0047b3' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Reading the nonce also makes every page render per request, which a strict policy needs. See src/proxy.ts.
  const nonce = (await headers()).get('x-nonce') ?? undefined;

  const signIn = await getSignInState();

  return (
    // The theme script changes the class before React starts.
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <ThemeScript nonce={nonce} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans antialiased selection:bg-primary/25">
        <ViewModeProvider initial={await getViewMode()}>
          <WalletProvider otherSignIn={signIn.isGoogleAvailable && !signIn.google ? <GoogleButton /> : null}>
            <ProfileProvider signIn={signIn}>
              <OpinionSessionProvider>
                <SiteHeader>
                  <ViewModeButton />
                  <span className="max-sm:hidden">
                    <ThemeToggle />
                  </span>
                  <AccountButton />
                </SiteHeader>
                <main className="flex-1">
                  <PageTransition watch="area">{children}</PageTransition>
                </main>
                <SiteFooter />
              </OpinionSessionProvider>
            </ProfileProvider>
          </WalletProvider>
        </ViewModeProvider>
      </body>
    </html>
  );
}
