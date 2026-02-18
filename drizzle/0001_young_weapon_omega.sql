CREATE TABLE `leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(128) NOT NULL,
	`email` varchar(320),
	`phone` varchar(20),
	`source` varchar(32),
	`sourceUrl` text,
	`city` varchar(64) NOT NULL,
	`budget` int,
	`budgetMin` int,
	`budgetMax` int,
	`propertyType` varchar(32),
	`bedrooms` int,
	`bathrooms` int,
	`area` int,
	`interests` text,
	`status` varchar(32) DEFAULT 'novo',
	`notes` text,
	`lastContact` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `properties` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`reference` varchar(64),
	`title` text NOT NULL,
	`type` varchar(32) NOT NULL,
	`status` varchar(32) DEFAULT 'ativo',
	`address` text NOT NULL,
	`city` varchar(64) NOT NULL,
	`neighborhood` varchar(64),
	`price` int,
	`bedrooms` int,
	`bathrooms` int,
	`area` int,
	`description` text,
	`images` text,
	`source` varchar(32),
	`sourceUrl` text,
	`latitude` varchar(32),
	`longitude` varchar(32),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `properties_id` PRIMARY KEY(`id`),
	CONSTRAINT `properties_reference_unique` UNIQUE(`reference`)
);
--> statement-breakpoint
CREATE TABLE `property_matches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`leadId` int NOT NULL,
	`propertyId` int NOT NULL,
	`matchScore` int,
	`reason` text,
	`contacted` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `property_matches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scraping_sources` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(128) NOT NULL,
	`url` text NOT NULL,
	`selector` text,
	`enabled` int DEFAULT 1,
	`lastScraped` timestamp,
	`nextScrape` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `scraping_sources_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `social_media_sources` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`platform` varchar(32) NOT NULL,
	`keywords` text,
	`cities` text,
	`enabled` int DEFAULT 1,
	`lastScraped` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `social_media_sources_id` PRIMARY KEY(`id`)
);
