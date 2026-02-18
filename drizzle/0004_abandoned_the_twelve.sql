ALTER TABLE `leads` ADD `landCommissionPercent` varchar(10) DEFAULT '2.5';--> statement-breakpoint
ALTER TABLE `leads` ADD `houseCommissionPercent` varchar(10) DEFAULT '2.5';--> statement-breakpoint
ALTER TABLE `leads` DROP COLUMN `commissionPercent`;