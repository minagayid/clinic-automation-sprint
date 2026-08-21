CREATE TABLE `leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`businessName` varchar(160) NOT NULL,
	`contactEmail` varchar(320) NOT NULL,
	`phone` varchar(50) NOT NULL,
	`bottleneck` text NOT NULL,
	`lead_status` enum('new','contacted','booked','paid','delivered','closed') NOT NULL DEFAULT 'new',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`leadId` int NOT NULL,
	`offer_tier` enum('workflow_diagnostic','automation_sprint','retainer') NOT NULL,
	`grossCents` int NOT NULL,
	`platformFeeCents` int NOT NULL DEFAULT 0,
	`taxCents` int NOT NULL DEFAULT 0,
	`deliveryCostCents` int NOT NULL DEFAULT 0,
	`refundCents` int NOT NULL DEFAULT 0,
	`netContributionCents` int NOT NULL,
	`paymentDate` timestamp NOT NULL,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('admin','user') NOT NULL DEFAULT 'user';