import { cookies } from 'next/headers';
import { TermsGate } from './terms-gate';

// Wrap every layout whose pages show Ad Library data (/dashboard, which includes Genome, and /analyser).
// Checked on the server so no data reaches the browser before the visitor accepts.
// ponytail: the /api routes behind these pages stay open; check this cookie there too if that matters.
const TERMS = { name: 'kiri_data_terms', value: 'v1' };

export const termsAccepted = async () => (await cookies()).get(TERMS.name)?.value === TERMS.value;

// For pages that build their data themselves: call termsAccepted() before loading anything and return this
// instead. Wrapping a page's own JSX in <TermsGated> is not enough there: the element and its props are
// created before the gate decides, and the dev RSC stream was seen carrying them.
export const TermsGateScreen = () => <TermsGate cookie={`${TERMS.name}=${TERMS.value}`} />;

export async function TermsGated({ children }: { children: React.ReactNode }) {
  return (await termsAccepted()) ? <>{children}</> : <TermsGateScreen />;
}
