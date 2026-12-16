import { Metadata } from 'next';
import { UseWithAiComponent } from '@gitroom/frontend/components/ai/use.with.ai.component';

export const metadata: Metadata = {
  title: 'Transparency Plus - Use with AI',
  description: '',
};

export default async function Page() {
  return (
    <UseWithAiComponent
      hubUrl={(process.env.TP_ACCOUNTS_URL || 'https://accounts.transparency.plus').replace(/\/$/, '')}
    />
  );
}
