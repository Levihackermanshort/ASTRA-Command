CREATE TABLE `api_keys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`keyHash` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`isActive` boolean DEFAULT true,
	`lastUsed` datetime,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` datetime,
	CONSTRAINT `api_keys_id` PRIMARY KEY(`id`),
	CONSTRAINT `api_keys_keyHash_unique` UNIQUE(`keyHash`)
);
--> statement-breakpoint
CREATE TABLE `community_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`channelId` varchar(100) NOT NULL,
	`content` text NOT NULL,
	`messageType` enum('text','annotation','system') DEFAULT 'text',
	`edited` boolean DEFAULT false,
	`editedAt` datetime,
	`reactions` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `community_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ground_stations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`location` varchar(255),
	`latitude` decimal(10,6),
	`longitude` decimal(10,6),
	`status` enum('active','inactive','maintenance') DEFAULT 'active',
	`capabilities` json,
	`signalStrength` int,
	`lastContact` datetime,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ground_stations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `missions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`agency` varchar(100) NOT NULL,
	`status` enum('scheduled','active','completed','archived') NOT NULL,
	`missionType` varchar(100),
	`launchDate` datetime,
	`completionDate` datetime,
	`description` text,
	`objectives` json,
	`crewCount` int DEFAULT 0,
	`crewMembers` json,
	`destination` varchar(255),
	`missionDuration` varchar(100),
	`imageUrl` text,
	`patchUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `missions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `personnel` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`role` varchar(100),
	`missionId` int,
	`status` enum('online','offline','away','in-mission') DEFAULT 'offline',
	`avatarGradient` varchar(255),
	`clearanceLevel` varchar(100),
	`specialization` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `personnel_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `research_documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`author` varchar(255) NOT NULL,
	`category` varchar(100),
	`content` text,
	`fileUrl` text,
	`fileKey` varchar(255),
	`description` text,
	`tags` json,
	`viewCount` int DEFAULT 0,
	`downloadCount` int DEFAULT 0,
	`uploadedAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `research_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `telemetry_snapshots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`missionId` int NOT NULL,
	`timestamp` datetime NOT NULL,
	`dataType` varchar(100) NOT NULL,
	`value` decimal(10,4) NOT NULL,
	`unit` varchar(50),
	`status` enum('nominal','warning','critical') DEFAULT 'nominal',
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `telemetry_snapshots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`ipAddress` varchar(45),
	`userAgent` text,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`lastActivity` datetime,
	`expiresAt` datetime,
	CONSTRAINT `user_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `clearanceLevel` varchar(32) DEFAULT 'standard';--> statement-breakpoint
ALTER TABLE `users` ADD `profileImageUrl` text;