CREATE TABLE `scheduledSearches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(128) NOT NULL,
	`sources` text NOT NULL,
	`keywords` text NOT NULL,
	`cities` text NOT NULL,
	`frequency` varchar(32) NOT NULL,
	`isActive` tinyint NOT NULL DEFAULT 1,
	`notifyOnResults` tinyint DEFAULT 1,
	`nextExecution` timestamp,
	`lastExecution` timestamp,
	`executionCount` int DEFAULT 0,
	`leadsFound` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `scheduledSearches_id` PRIMARY KEY(`id`)
);
