import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Patch,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';

@ApiTags('messages')
@Controller('api/v1/conversations/:conversationId/messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @ApiOperation({ summary: 'Send a message in a conversation' })
  @ApiParam({ name: 'conversationId', description: 'Conversation ID' })
  @ApiResponse({ status: 201, description: 'Message sent successfully' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  create(
    @Param('conversationId') conversationId: string,
    @Body() createMessageDto: CreateMessageDto
  ) {
    return this.messagesService.create(conversationId, createMessageDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all messages in a conversation' })
  @ApiParam({ name: 'conversationId', description: 'Conversation ID' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  @ApiQuery({ name: 'orderBy', required: false, enum: ['asc', 'desc'] })
  @ApiResponse({ status: 200, description: 'List of messages' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  findAll(
    @Param('conversationId') conversationId: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
    @Query('orderBy') orderBy?: 'asc' | 'desc'
  ) {
    return this.messagesService.findAll(conversationId, {
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined,
      orderBy,
    });
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread message count' })
  @ApiParam({ name: 'conversationId', description: 'Conversation ID' })
  @ApiQuery({ name: 'userId', required: true })
  @ApiResponse({ status: 200, description: 'Unread message count' })
  getUnreadCount(
    @Param('conversationId') conversationId: string,
    @Query('userId') userId: string
  ) {
    return this.messagesService.getUnreadCount(conversationId, userId);
  }

  @Patch('mark-read')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Mark messages as read' })
  @ApiParam({ name: 'conversationId', description: 'Conversation ID' })
  @ApiResponse({ status: 204, description: 'Messages marked as read' })
  markAsRead(
    @Param('conversationId') conversationId: string,
    @Body('messageIds') messageIds: string[]
  ) {
    return this.messagesService.markAsRead(conversationId, messageIds);
  }

  @Patch('mark-delivered')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Mark messages as delivered' })
  @ApiParam({ name: 'conversationId', description: 'Conversation ID' })
  @ApiResponse({ status: 204, description: 'Messages marked as delivered' })
  markAsDelivered(
    @Param('conversationId') conversationId: string,
    @Body('messageIds') messageIds: string[]
  ) {
    return this.messagesService.markAsDelivered(conversationId, messageIds);
  }
}
