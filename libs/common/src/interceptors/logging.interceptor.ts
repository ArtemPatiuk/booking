import {
	CallHandler,
	ExecutionContext,
	Injectable,
	NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
	intercept(context: ExecutionContext, next: CallHandler<any>): Observable<any> {
		const req = context.switchToHttp().getRequest();
		const res = context.switchToHttp().getResponse();

		const { method, url, body } = req;
		const startTime = Date.now();

		const logDir = path.join(process.cwd(), 'logs');
		const logFile = path.join(logDir, 'requests.log');

		if (!fs.existsSync(logDir)) {
			fs.mkdirSync(logDir, { recursive: true });
		}

		return next.handle().pipe(
			tap(() => {
				const endTime = Date.now();
				const executionTime = endTime - startTime;

				const log = `[${new Date().toISOString()}] ${method} ${url} STATUS: ${res.statusCode} TIME: ${executionTime}ms BODY: ${JSON.stringify(body)}\n`;

				fs.appendFileSync(logFile, log);
			}),
		);
	}
}
