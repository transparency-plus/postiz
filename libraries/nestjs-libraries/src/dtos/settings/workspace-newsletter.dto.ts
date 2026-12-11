import { IsOptional, IsUrl, ValidateIf } from 'class-validator';

export class WorkspaceNewsletterDto {
  // empty removes the newsletter link
  @IsOptional()
  @ValidateIf((o) => !!o.url)
  @IsUrl({ protocols: ['https', 'http'], require_protocol: true })
  url?: string;
}
