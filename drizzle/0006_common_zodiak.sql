ALTER TABLE `properties` ADD `kenloReference` varchar(64);--> statement-breakpoint
ALTER TABLE `properties` ADD `kenloLastUpdate` timestamp;--> statement-breakpoint
ALTER TABLE `properties` ADD CONSTRAINT `properties_kenloReference_unique` UNIQUE(`kenloReference`);