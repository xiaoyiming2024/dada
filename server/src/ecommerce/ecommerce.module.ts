import { Global, Module } from '@nestjs/common';
import { EcommerceService } from './ecommerce.service';
import {
  MockTaobaoProvider,
  MockJdProvider,
  MockPddProvider,
} from './providers/mock-taobao.provider';

@Global()
@Module({
  providers: [MockTaobaoProvider, MockJdProvider, MockPddProvider, EcommerceService],
  exports: [EcommerceService],
})
export class EcommerceModule {}
