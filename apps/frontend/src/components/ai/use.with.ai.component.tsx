'use client';

// Transparency Plus: "Use with AI" (replaces the built-in Agent page). People connect their own AI app
// (Claude, ChatGPT, ...) to Social through its MCP connector, so the AI runs on their own plan.
// The skill files are served by the login hub (/static/skills/), the same for every portal.
import { FC, ReactNode, useEffect, useState } from 'react';
import copy from 'copy-to-clipboard';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useUser } from '@gitroom/frontend/components/layout/user.context';
import { useOrganizations } from '@gitroom/frontend/components/layout/organization.selector';

const Card: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <div className="bg-newBgColor border border-newTableBorder rounded-[16px] p-[24px] mobile:p-[16px] flex flex-col gap-[12px]">
    <h2 className="text-[20px] font-[600]">{title}</h2>
    {children}
  </div>
);

const Steps: FC<{ children: ReactNode }> = ({ children }) => (
  <ol className="list-decimal ps-[22px] flex flex-col gap-[6px] text-[15px] leading-[1.5]">
    {children}
  </ol>
);

const CopyBox: FC<{ text: string; label: string }> = ({ text, label }) => {
  const toaster = useToaster();
  return (
    <div className="flex items-center gap-[8px] mobile:flex-col mobile:items-stretch">
      <code className="flex-1 min-w-0 break-all bg-newBgColorInner border border-newTableBorder rounded-[8px] px-[12px] py-[9px] text-[14px]">
        {text}
      </code>
      <button
        type="button"
        onClick={() => {
          copy(text);
          toaster.show(`${label} copied`, 'success');
        }}
        className="cursor-pointer px-[16px] h-[40px] bg-btnSimple hover:bg-boxHover transition-colors rounded-[8px] text-[14px] font-[600] whitespace-nowrap"
      >
        Copy
      </button>
    </div>
  );
};

const LinkButton: FC<{ href: string; children: ReactNode; primary?: boolean }> = ({
  href,
  children,
  primary,
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={
      primary
        ? 'inline-flex items-center justify-center h-[40px] px-[18px] rounded-[8px] bg-[#c83803] hover:bg-[#a52e02] text-white text-[14px] font-[600]'
        : 'inline-flex items-center justify-center h-[40px] px-[18px] rounded-[8px] bg-btnSimple hover:bg-boxHover text-[14px] font-[600]'
    }
  >
    {children}
  </a>
);

export const UseWithAiComponent: FC<{ hubUrl: string }> = ({ hubUrl }) => {
  const user = useUser();
  const { data: organizations } = useOrganizations();
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);
  const workspace = organizations?.find((o: { id: string }) => o.id === user?.orgId)?.name;
  const several = (organizations?.length || 0) > 1;
  const skill = `${hubUrl}/static/skills/transparency-plus-social`;
  const connectorName = several && workspace ? `Social - ${workspace}` : 'Transparency Plus Social';

  return (
    <div className="bg-newBgColorInner p-[20px] mobile:p-[12px] flex flex-1 flex-col transition-all overflow-y-auto">
      <div className="w-full max-w-[860px] mx-auto flex flex-col gap-[16px]">
        <div className="flex flex-col gap-[8px]">
          <h1 className="text-[28px] font-[700]">Use with AI</h1>
          <p className="text-[15px] leading-[1.5] text-textItemBlur">
            Connect your own AI assistant to Social. It can plan and write posts, save them as
            drafts or schedule them, upload media and read your analytics. It runs on your own AI
            plan, so there's nothing extra to pay us.
          </p>
          {!!workspace && (
            <p className="text-[15px] leading-[1.5]">
              It connects to the workspace that's open now: <strong>{workspace}</strong>.
              {several &&
                ' To connect another workspace, switch to it first and add the connector again.'}
            </p>
          )}
        </div>

        <Card title="Claude">
          <Steps>
            <li>
              In Claude (website or desktop app), open <strong>Settings</strong>, then{' '}
              <strong>Connectors</strong>.
            </li>
            <li>
              Choose <strong>Add custom connector</strong>. Name it{' '}
              <strong>{connectorName}</strong> and paste this address:
            </li>
          </Steps>
          {!!origin && <CopyBox text={`${origin}/mcp-oauth-claude`} label="Address" />}
          <Steps>
            <li value={3}>
              Click <strong>Connect</strong> and sign in with your Transparency Plus login, then
              allow access.
            </li>
            <li value={4}>
              In a chat, make sure the connector is switched on (the tools menu under the message
              box), then just ask.
            </li>
          </Steps>
        </Card>

        <Card title="ChatGPT and other AI apps">
          <p className="text-[15px] leading-[1.5]">
            Any AI app that can add a connector (an MCP server) with sign-in can use Social, for
            example ChatGPT with developer mode on, Cursor or VS Code. Add a connector with this
            address and sign in with your Transparency Plus login:
          </p>
          {!!origin && <CopyBox text={`${origin}/mcp-oauth-dynamic`} label="Address" />}
        </Card>

        <Card title="Make your AI work well with Social">
          <p className="text-[15px] leading-[1.5]">
            Our instructions teach your AI how Social works: check your calendar first, follow
            each network's rules, save drafts unless you say to schedule, and show you preview
            links.
          </p>
          <Steps>
            <li>
              <strong>Claude:</strong> download the skill, then in Claude open{' '}
              <strong>Settings</strong>, find <strong>Skills</strong> and upload the file
              (don't unzip it).
            </li>
            <li>
              <strong>Other AI apps:</strong> open the instructions and paste them into your
              assistant's custom instructions (in ChatGPT: a Project's instructions or a custom
              GPT).
            </li>
          </Steps>
          <div className="flex flex-wrap gap-[8px]">
            <LinkButton href={`${skill}.zip`} primary>
              Download the Claude skill
            </LinkButton>
            <LinkButton href={`${skill}.txt`}>Open the instructions</LinkButton>
          </div>
        </Card>

        <Card title="Things to ask">
          <ul className="list-disc ps-[22px] flex flex-col gap-[6px] text-[15px] leading-[1.5]">
            <li>Draft three posts for next week about our weekend special, one per channel.</li>
            <li>What's on my calendar for the next two weeks? Any gaps?</li>
            <li>Schedule this photo on Instagram and Facebook for Friday at 6 pm.</li>
            <li>How did our posts do last month, and what should we post more of?</li>
          </ul>
        </Card>
      </div>
    </div>
  );
};
