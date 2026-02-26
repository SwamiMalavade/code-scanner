import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { ScannerService } from './scanner.service';

@Controller('api/scanner')
export class ScannerController {
  constructor(private readonly scannerService: ScannerService) {}

  @Post('scan')
  async scanCode(
    @Body() body: { code: string; language: string },
  ) {
    try {
      const { code, language } = body;

      if (!code) {
        throw new HttpException(
          'Code is required',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (!language) {
        throw new HttpException(
          'Language is required',
          HttpStatus.BAD_REQUEST,
        );
      }

      const result = await this.scannerService.scanCode(code, language);

      return {
        success: true,
        result,
        metadata: {
          codeLength: code.length,
          language,
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to scan code',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
