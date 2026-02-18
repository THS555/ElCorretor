CREATE TABLE `conversions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`leadId` int NOT NULL,
	`propertyId` int NOT NULL,
	`pipelineId` int,
	`saleDate` timestamp NOT NULL,
	`saleValue` decimal(12,2) NOT NULL,
	`commission` decimal(12,2),
	`daysToConversion` int,
	`source` varchar(32),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `conversions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `interactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`leadId` int NOT NULL,
	`pipelineId` int,
	`type` enum('chamada','mensagem','email','visita','reuniao','proposta','negociacao','acompanhamento','outro') NOT NULL,
	`channel` varchar(32),
	`description` text,
	`outcome` varchar(32),
	`nextSteps` text,
	`duration` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `interactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reminders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`leadId` int NOT NULL,
	`pipelineId` int,
	`title` varchar(256) NOT NULL,
	`description` text,
	`dueDate` timestamp NOT NULL,
	`priority` enum('baixa','media','alta') DEFAULT 'media',
	`status` enum('pendente','concluido','cancelado') DEFAULT 'pendente',
	`notificationType` varchar(32),
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reminders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `salesPipeline` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`leadId` int NOT NULL,
	`propertyId` int,
	`stage` enum('lead','contato','proposta','negociacao','venda') NOT NULL DEFAULT 'lead',
	`score` int DEFAULT 0,
	`scoreGrade` varchar(1),
	`probability` int DEFAULT 0,
	`value` decimal(12,2),
	`commission` decimal(12,2),
	`notes` text,
	`nextAction` text,
	`nextActionDate` timestamp,
	`stageChangedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `salesPipeline_id` PRIMARY KEY(`id`)
);
