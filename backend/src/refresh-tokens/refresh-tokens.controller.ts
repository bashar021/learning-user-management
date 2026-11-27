import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { RefreshTokensService } from './refresh-tokens.service';
import { CreateRefreshTokenDto } from './dto/create-refresh-token.dto';
import { UpdateRefreshTokenDto } from './dto/update-refresh-token.dto';

@Controller('refresh-tokens')
export class RefreshTokensController {
  constructor(private readonly refreshTokensService: RefreshTokensService) {}

  @Post()
  create(@Body() createRefreshTokenDto: CreateRefreshTokenDto) {
    return this.refreshTokensService.create(createRefreshTokenDto);
  }

  @Get()
  findAll(@Query('userId') userId?: string) {
    return this.refreshTokensService.findAll(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.refreshTokensService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateRefreshTokenDto: UpdateRefreshTokenDto,
  ) {
    return this.refreshTokensService.update(id, updateRefreshTokenDto);
  }

  // Convenience: soft-revoke a token instead of deleting it
  @Patch(':id/revoke')
  revoke(@Param('id') id: string) {
    return this.refreshTokensService.revoke(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.refreshTokensService.remove(id);
  }
}
