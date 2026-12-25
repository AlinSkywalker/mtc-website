CREATE TABLE `event_communication_time` (
	`event` int NOT NULL,
	`comm_time` datetime NOT NULL,
	CONSTRAINT `event_communication_time_event_comm_time_pk` PRIMARY KEY(`event`,`comm_time`)
);
--> statement-breakpoint
ALTER TABLE `depart_plan_journal` ADD `location_type` varchar(30);--> statement-breakpoint
ALTER TABLE `depart_plan_journal` ADD `route_section` tinyint;--> statement-breakpoint
ALTER TABLE `depart_plan_journal` ADD `no_contact` tinyint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `depart_plan_journal` ADD `comment` text;--> statement-breakpoint
ALTER TABLE `depart_plan_journal` ADD `updated_by` int;--> statement-breakpoint
ALTER TABLE `depart_plan_journal` ADD `revision` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `eventalp` ADD `timezone` varchar(64) DEFAULT 'Europe/Moscow' NOT NULL;--> statement-breakpoint
ALTER TABLE `event_communication_time` ADD CONSTRAINT `event_communication_time_event_eventalp_id_fk` FOREIGN KEY (`event`) REFERENCES `eventalp`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint

INSERT INTO event_communication_time (event, comm_time)
SELECT DISTINCT d.depart_event, DATE_FORMAT(j.comm_time, '%Y-%m-%d %H:%i:00')
FROM depart_plan_journal j
JOIN depart_plan p ON p.id = j.plan
JOIN depart d ON d.id = p.department
WHERE DATE_FORMAT(j.comm_time, '%H:%i') NOT IN ('09:00','12:00','15:00','18:00');
