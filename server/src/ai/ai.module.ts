import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MockVisionProvider } from './providers/mock-vision.provider';
import { MockPlannerProvider } from './providers/mock-planner.provider';
import { MockImageProvider } from './providers/mock-image.provider';
import {
  AiOrchestratorService,
  AI_VISION,
  AI_PLANNER,
  AI_IMAGE,
} from './ai-orchestrator.service';

@Global()
@Module({
  providers: [
    MockVisionProvider,
    MockPlannerProvider,
    MockImageProvider,
    {
      provide: AI_VISION,
      inject: [ConfigService, MockVisionProvider],
      useFactory: (_: ConfigService, mock: MockVisionProvider) => mock,
    },
    {
      provide: AI_PLANNER,
      inject: [ConfigService, MockPlannerProvider],
      useFactory: (_: ConfigService, mock: MockPlannerProvider) => mock,
    },
    {
      provide: AI_IMAGE,
      inject: [ConfigService, MockImageProvider],
      useFactory: (_: ConfigService, mock: MockImageProvider) => mock,
    },
    AiOrchestratorService,
  ],
  exports: [AiOrchestratorService],
})
export class AiModule {}
