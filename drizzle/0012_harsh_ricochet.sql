ALTER TABLE `scraped_properties` ADD `status` enum('novo','revisado','aprovado','rejeitado','duplicado') DEFAULT 'novo';--> statement-breakpoint
ALTER TABLE `scraped_properties` ADD `approvedAt` timestamp;--> statement-breakpoint
ALTER TABLE `scraped_properties` ADD `approvedBy` int;--> statement-breakpoint
ALTER TABLE `scraped_properties` ADD `rejectionReason` text;--> statement-breakpoint
ALTER TABLE `scraped_properties` ADD `notes` text;--> statement-breakpoint
ALTER TABLE `scraped_properties` ADD `sourceName` varchar(128);