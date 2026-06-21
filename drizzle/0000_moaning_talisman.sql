CREATE TABLE `app_settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `health_samples` (
	`id` text PRIMARY KEY NOT NULL,
	`log_id` text NOT NULL,
	`type` text NOT NULL,
	`value` real NOT NULL,
	`timestamp` text NOT NULL,
	FOREIGN KEY (`log_id`) REFERENCES `logs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `logs` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text DEFAULT '' NOT NULL,
	`activity_type` text NOT NULL,
	`plan_id` text,
	`started_at` text NOT NULL,
	`ended_at` text,
	`memo` text DEFAULT '' NOT NULL,
	`fuel_efficiency` real,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`plan_id`) REFERENCES `plans`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `plans` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`activity_type` text NOT NULL,
	`memo` text DEFAULT '' NOT NULL,
	`route_geometry_json` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `track_points` (
	`id` text PRIMARY KEY NOT NULL,
	`log_id` text NOT NULL,
	`lat` real NOT NULL,
	`lng` real NOT NULL,
	`altitude` real,
	`speed` real,
	`timestamp` text NOT NULL,
	FOREIGN KEY (`log_id`) REFERENCES `logs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `waypoints` (
	`id` text PRIMARY KEY NOT NULL,
	`plan_id` text NOT NULL,
	`order` integer NOT NULL,
	`lat` real NOT NULL,
	`lng` real NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`memo` text DEFAULT '' NOT NULL,
	FOREIGN KEY (`plan_id`) REFERENCES `plans`(`id`) ON UPDATE no action ON DELETE cascade
);
