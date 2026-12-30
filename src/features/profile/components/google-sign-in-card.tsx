import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

/** Holds the place of the Google sign-in, which needs accounts on the backend. */
export function GoogleSignInCard() {
  return (
    <Card>
      <h2 className="text-xl font-bold">Sign in with Google</h2>
      <p className="mt-1 mb-4 text-muted">
        Soon you can sign in with Google and find your profile again on any device. Your wallets stay the
        proof of who you are on Cardano.
      </p>
      <Button variant="secondary" disabled>
        Not available yet
      </Button>
    </Card>
  );
}
