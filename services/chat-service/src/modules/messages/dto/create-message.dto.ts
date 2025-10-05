import { IsString, IsOptional, IsEnum, IsBoolean, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

enum SenderType {
  CUSTOMER = 'customer',
  AGENT = 'agent',
  AI = 'ai',
  SYSTEM = 'system',
}

enum ContentType {
  TEXT = 'text',
  IMAGE = 'image',
  FILE = 'file',
  PRODUCT_CARD = 'product_card',
}

export class CreateMessageDto {
  @ApiProperty({ description: 'Sender ID' })
  @IsString()
  senderId: string;

  @ApiProperty({ enum: SenderType })
  @IsEnum(SenderType)
  senderType: string;

  @ApiProperty({ description: 'Message content' })
  @IsString()
  content: string;

  @ApiPropertyOptional({ enum: ContentType, default: 'text' })
  @IsOptional()
  @IsEnum(ContentType)
  contentType?: string;

  @ApiPropertyOptional({ description: 'File attachments' })
  @IsOptional()
  attachments?: any;

  @ApiPropertyOptional({ description: 'Additional metadata' })
  @IsOptional()
  metadata?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Is AI generated message' })
  @IsOptional()
  @IsBoolean()
  isAiGenerated?: boolean;

  @ApiPropertyOptional({ description: 'AI model used' })
  @IsOptional()
  @IsString()
  aiModel?: string;

  @ApiPropertyOptional({ description: 'AI confidence score' })
  @IsOptional()
  @IsNumber()
  aiConfidence?: number;

  @ApiPropertyOptional({ description: 'AI detected intent' })
  @IsOptional()
  @IsString()
  aiIntent?: string;
}
