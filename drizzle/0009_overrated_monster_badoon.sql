CREATE TABLE `searchHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`searchType` varchar(32) NOT NULL,
	`platform` varchar(32),
	`keywords` text,
	`cities` text,
	`filters` text,
	`resultsCount` int DEFAULT 0,
	`status` varchar(32) DEFAULT 'completed',
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `searchHistory_id` PRIMARY KEY(`id`)
);
