import { Module } from '@nestjs/common';
import { ScannerController } from './scanner.controller';
import { ScannerService } from './scanner.service';
import { CohereService } from './cohere.service';

@Module({
  controllers: [ScannerController],
  providers: [ScannerService, CohereService],
})
export class ScannerModule {}
