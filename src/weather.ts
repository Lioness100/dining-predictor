/* eslint-disable import/no-unresolved */
import { Database } from 'bun:sqlite';

const db = new Database('dining.db');

db.run(`
	CREATE TABLE IF NOT EXISTS weather (
		timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP PRIMARY KEY,
        temperature REAL,
		apparent_temperature REAL,
        windspeed REAL,
        winddirection REAL,
        weathercode INTEGER,
        is_day INTEGER,
		precipitation REAL,
		relative_humidity REAL
	);
`);

const prepared = db.prepare(`
	INSERT INTO weather (temperature, apparent_temperature, windspeed, winddirection, weathercode, is_day, precipitation, relative_humidity)
	VALUES (?, ?, ?, ?, ?, ?, ?, ?);
`);

const API_URL =
	'https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current=precipitation,temperature_2m,apparent_temperature,weather_code,is_day,relative_humidity_2m,wind_speed_10m,wind_direction_10m&timezone=America%2FNew_York&temperature_unit=fahrenheit';

export async function getWeather() {
	const res = await fetch(API_URL);
	const data = (await res.json()) as { current: Weather };

	prepared.run(
		data.current.temperature_2m,
		data.current.apparent_temperature,
		data.current.wind_speed_10m,
		data.current.wind_direction_10m,
		data.current.weather_code,
		data.current.is_day,
		data.current.precipitation,
		data.current.relative_humidity_2m
	);
}

export interface Weather {
	apparent_temperature: number;
	is_day: number;
	precipitation: number;
	relative_humidity_2m: number;
	temperature_2m: number;
	weather_code: number;
	wind_direction_10m: number;
	wind_speed_10m: number;
}
