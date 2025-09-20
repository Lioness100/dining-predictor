/* eslint-disable import/no-unresolved */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable no-mixed-operators */
import { Database } from 'bun:sqlite';

const db = new Database('dining.db');

db.run(`
	CREATE TABLE IF NOT EXISTS dining_hall (
	    id INTEGER PRIMARY KEY AUTOINCREMENT,
		hall_id INT,
    	business_level INT,
    	notbusy_level INT,
    	moderate_level INT,
    	opening_minutes SMALLINT,
    	closing_minutes SMALLINT,
		timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	);
`);

const prepared = db.prepare(`
	INSERT INTO dining_hall (hall_id, business_level, notbusy_level, moderate_level, opening_minutes, closing_minutes)
	VALUES (?, ?, ?, ?, ?, ?);
	`);

const halls = ['Berkshire Dining Commons', 'Franklin Dining Commons', 'Worcester Commons', 'Hampshire Dining Commons'];
const API_URL = 'https://umassdining.com/uapp/get_infov2';

export async function scrapeDining() {
	const res = await fetch(API_URL);
	const data = (await res.json()) as DiningHall[];

	for (const hall of data) {
		if (!halls.includes(hall.location_title)) {
			continue;
		}

		prepared.run(
			halls.indexOf(hall.location_title),
			hall.business_level,
			Number(hall.notbusy_level),
			Number(hall.moderate_level),
			timeStringToMinutes(hall.opening_hours),
			timeStringToMinutes(hall.closing_hours)
		);
	}
}

function timeStringToMinutes(time: string) {
	const [hourMinute, modifier] = time.split(' ');
	let [hours, minutes] = hourMinute.split(':').map(Number);

	if (modifier === 'PM' && hours !== 12) {
		hours += 12;
	} else if (modifier === 'AM' && hours === 12) {
		hours = 0;
	}

	return hours * 60 + minutes;
}

export interface DiningHall {
	business_level: number;
	closing_hours: string;
	location_title: string;
	moderate_level: string;
	notbusy_level: string;
	opening_hours: string;
}
