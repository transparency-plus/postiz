import { IsOptional, IsString } from 'class-validator';

export class WorkspaceLogoDto {
  @IsString()
  @IsOptional()
  mediaId?: string;
}
