import { IsString } from 'class-validator';

export class FindRoomsDto {
	@IsString()
	startTime: string;

	@IsString()
	endTime: string
}