ALTER TABLE `leads` ADD `origin` varchar(100);--> statement-breakpoint
ALTER TABLE `leads` ADD `financingAmount` int;--> statement-breakpoint
ALTER TABLE `leads` ADD `approvedFinancing` int;--> statement-breakpoint
ALTER TABLE `leads` ADD `fgts` int;--> statement-breakpoint
ALTER TABLE `leads` ADD `subsidy` int;--> statement-breakpoint
ALTER TABLE `leads` ADD `installments` int;--> statement-breakpoint
ALTER TABLE `leads` ADD `modality` varchar(100);--> statement-breakpoint
ALTER TABLE `properties` ADD `acceptsFinancing` int DEFAULT 0;