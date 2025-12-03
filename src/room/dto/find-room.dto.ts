import { IsISO8601} from 'class-validator';

export class FindRoomsDto {
	@IsISO8601()
	startTime: string;

	@IsISO8601()
	endTime: string
}