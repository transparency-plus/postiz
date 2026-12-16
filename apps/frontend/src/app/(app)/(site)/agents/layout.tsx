import { redirect } from 'next/navigation';

// Transparency Plus: the built-in Agent is replaced by "Use with AI" (people connect their own AI app)
export default async function Layout() {
  return redirect('/ai');
}
