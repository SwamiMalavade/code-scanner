import { Injectable } from '@nestjs/common';
import { CohereService, ScanResult } from './cohere.service';

@Injectable()
export class ScannerService {
  constructor(private cohereService: CohereService) {}

  async scanCode(code: string, language: string): Promise<ScanResult> {
    if (!code || code.trim().length === 0) {
      throw new Error('Code input is required');
    }

    if (code.length > 50000) {
      throw new Error('Code is too long. Maximum 50,000 characters allowed.');
    }

    const validLanguages = ['html', 'css', 'javascript', 'jsx', 'tsx', 'mixed'];
    if (!validLanguages.includes(language.toLowerCase())) {
      throw new Error(`Invalid language. Must be one of: ${validLanguages.join(', ')}`);
    }

    return await this.cohereService.analyzeCode(code, language);
  }
}
