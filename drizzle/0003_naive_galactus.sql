ALTER TABLE `leads` ADD `purchaseType` varchar(64);--> statement-breakpoint
ALTER TABLE `leads` ADD `landValue` int;--> statement-breakpoint
ALTER TABLE `leads` ADD `houseValue` int;--> statement-breakpoint
ALTER TABLE `leads` ADD `landValueCaixa` int;--> statement-breakpoint
ALTER TABLE `leads` ADD `houseValueCaixa` int;--> statement-breakpoint
ALTER TABLE `leads` ADD `commissionPercent` varchar(10) DEFAULT '2.5';--> statement-breakpoint
ALTER TABLE `leads` ADD `landCommission` int;--> statement-breakpoint
ALTER TABLE `leads` ADD `houseCommission` int;