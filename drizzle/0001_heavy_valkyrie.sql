CREATE TABLE `articles` (
	`key` text PRIMARY KEY NOT NULL,
	`sid` text NOT NULL,
	`data` text NOT NULL,
	`version` integer NOT NULL,
	FOREIGN KEY (`sid`) REFERENCES `sessions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `article_workspace` ON `articles` (`sid`);