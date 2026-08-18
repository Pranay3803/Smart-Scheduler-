import { Controller, Get } from '@nestjs/common';

type HealthResponse = {
  status: 'ok';
  timestamp: string;
};

@Controller()
export class HealthController {
  @Get('health')
  getHealth(): HealthResponse {
    return {
      status: 'ok',
      timestamp: new Date().toISOString()
    };
  }
}
