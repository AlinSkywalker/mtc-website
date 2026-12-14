-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TABLE `ascent` (
	`id` int AUTO_INCREMENT NOT NULL,
	`asc_event` int,
	`asc_memb` int NOT NULL,
	`asc_route` int NOT NULL,
	`asc_date` date NOT NULL,
	`asc_typ` enum('Участник','Инструктор','Руководитель','Стажёр') NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`asc_kolu` int,
	`asc_ruk` varchar(120),
	`asc_times` datetime,
	`asc_timesf` datetime,
	CONSTRAINT `ascent_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `base` (
	`id` int AUTO_INCREMENT NOT NULL,
	`base_rai` int NOT NULL,
	`base_name` varchar(100) NOT NULL,
	`base_adres` varchar(250),
	`base_desc` text,
	`base_sait` varchar(250),
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `base_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `base_house` (
	`id` int AUTO_INCREMENT NOT NULL,
	`basefd_base` int NOT NULL,
	`basefd_name` varchar(100) NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`basefd_stol` tinyint(1) NOT NULL DEFAULT 0,
	`basefd_kuh` tinyint(1) NOT NULL DEFAULT 0,
	CONSTRAINT `base_house_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `base_house_room` (
	`id` int AUTO_INCREMENT NOT NULL,
	`basenom_fd` int NOT NULL,
	`basenom_mest` int NOT NULL DEFAULT 2,
	`basenom_ud` enum('В номере','На этаже','На улице') NOT NULL,
	`basenom_bal` tinyint(1) NOT NULL DEFAULT 0,
	`basenom_sem` tinyint(1) NOT NULL DEFAULT 0,
	`basenom_pod` tinyint(1) NOT NULL DEFAULT 0,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`basenom_prais` int NOT NULL DEFAULT 1000,
	`basenom_akt` date NOT NULL DEFAULT (curdate()),
	`basenom_name` varchar(100) NOT NULL,
	`basenom_koi` tinyint(1) NOT NULL DEFAULT 0,
	CONSTRAINT `base_house_room_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `base_in_eventalp` (
	`id` int AUTO_INCREMENT NOT NULL,
	`base_m` int,
	`event_m` int,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `base_in_eventalp_id` PRIMARY KEY(`id`),
	CONSTRAINT `base_eventalp_unique` UNIQUE(`base_m`,`event_m`)
);
--> statement-breakpoint
CREATE TABLE `baseroom_in_event` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event` int NOT NULL,
	`basefd` int NOT NULL,
	`date_st` date NOT NULL,
	`date_f` date NOT NULL,
	`fpay` tinyint(1) NOT NULL DEFAULT 0,
	`ppay` int NOT NULL DEFAULT 0,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `baseroom_in_event_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `board_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`member_id` int NOT NULL,
	`position` varchar(256),
	`created_date` datetime DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `board_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `city` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name_city` varchar(100) NOT NULL,
	`desc_city` text,
	`pred_city` varchar(250),
	`tel_city` varchar(20),
	`email` varchar(100),
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`city_sub` int,
	CONSTRAINT `city_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `company_data` (
	`id` int AUTO_INCREMENT NOT NULL,
	`company_charter` longtext,
	`legal_address` varchar(512),
	`phone` varchar(20),
	`email` varchar(100),
	`company_charter_file_path` varchar(200),
	CONSTRAINT `company_data_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `contr_in_base` (
	`base_base` int NOT NULL,
	`base_contr` int NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `contr_in_base_base_base_base_contr` PRIMARY KEY(`base_base`,`base_contr`)
);
--> statement-breakpoint
CREATE TABLE `contractor` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cont_fio` varchar(100) NOT NULL,
	`cont_tel1` varchar(15),
	`cont_tel2` varchar(15),
	`cont_tel3` varchar(15),
	`cont_email` varchar(100),
	`cont_desc` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`cont_zan` enum('Администратор','Водитель','Повар') NOT NULL,
	CONSTRAINT `contractor_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `country` (
	`id` int AUTO_INCREMENT NOT NULL,
	`count_name` varchar(100) NOT NULL,
	`count_desk` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `country_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `depart` (
	`id` int AUTO_INCREMENT NOT NULL,
	`depart_event` int NOT NULL,
	`depart_tip` enum('СО','НП','УТ','СС','СМ','ХЗ') DEFAULT 'НП',
	`depart_name` varchar(100) NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`depart_dates` date NOT NULL,
	`depart_datef` date NOT NULL,
	`depart_inst` int,
	CONSTRAINT `depart_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `depart_plan` (
	`id` int AUTO_INCREMENT NOT NULL,
	`department` int NOT NULL,
	`route` int,
	`start` date NOT NULL,
	`ob_agreement` tinyint(1) NOT NULL DEFAULT 0,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`type` enum('Заезд','Подход/отход','Восхождение','Занятие','Отдых','Отъезд','Лекция','Практика') NOT NULL,
	`laba` int,
	`accepted` enum('','Зачтено','Не зачтено'),
	`ascent_head` int,
	`place` varchar(100),
	`prev_accepted_route` int,
	`comment` text,
	CONSTRAINT `depart_plan_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `depart_plan_journal` (
	`id` int AUTO_INCREMENT NOT NULL,
	`plan` int NOT NULL,
	`comm_time` datetime NOT NULL,
	`place_plan` varchar(250),
	`direction` enum('Подъем','Спуск','Бивуак','Пропуск'),
	`place_fact` varchar(250),
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `depart_plan_journal_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `equip` (
	`id` int AUTO_INCREMENT NOT NULL,
	`equip_name` varchar(100) NOT NULL,
	`equip_desc` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`equip_type` enum('Альп','Скалы','Лед','Бивуак','Шмотки') NOT NULL DEFAULT 'Альп',
	`equip_price` int NOT NULL DEFAULT 0,
	`equip_loss_price` int NOT NULL DEFAULT 0,
	CONSTRAINT `equip_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `equip_mtc` (
	`id` int AUTO_INCREMENT NOT NULL,
	`equip` int NOT NULL,
	`equip_name` varchar(100) NOT NULL,
	`equip_member` int NOT NULL,
	`equip_storage` int,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`loss` tinyint NOT NULL DEFAULT 0,
	`quantity` int DEFAULT 1,
	CONSTRAINT `equip_mtc_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `equipment_template` (
	`id` int AUTO_INCREMENT NOT NULL,
	`template_name` varchar(100) NOT NULL,
	`template_desc` text,
	CONSTRAINT `equipment_template_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_application` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event` int NOT NULL,
	`member` int NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`date_start` date NOT NULL,
	`date_finish` date NOT NULL,
	`department_type` enum('СО','НП','УТ','СС','СМ') NOT NULL,
	`department` int,
	`accepted` tinyint(1) DEFAULT 0,
	CONSTRAINT `event_application_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_contractor_service` (
	`event` int NOT NULL,
	`contractor` int NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`tarif` int NOT NULL DEFAULT 0,
	`count` int NOT NULL DEFAULT 1,
	`transfer` int NOT NULL DEFAULT 0,
	`residence` int NOT NULL DEFAULT 0,
	`id` int AUTO_INCREMENT NOT NULL,
	`date_start` datetime,
	`date_end` datetime,
	`service_type` varchar(100) NOT NULL,
	CONSTRAINT `event_contractor_service_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_equipment` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int,
	`template_id` int,
	`equip_id` int,
	`quantity` int NOT NULL DEFAULT 1,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`type` enum('Личное','Групповое') DEFAULT 'Личное',
	CONSTRAINT `event_equipment_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_files` (
	`id` int AUTO_INCREMENT NOT NULL,
	`file_name` varchar(100) NOT NULL,
	`file_path` varchar(100) NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`event` int NOT NULL,
	`file_desc` longtext,
	CONSTRAINT `event_files_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_instruction_log` (
	`date` date,
	`id` int AUTO_INCREMENT NOT NULL,
	`event` int NOT NULL,
	`updated_date` datetime DEFAULT (CURRENT_TIMESTAMP),
	`instruction` longtext,
	`manual` tinyint(1) DEFAULT 0,
	`instruction_order` int DEFAULT 0,
	CONSTRAINT `event_instruction_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_management_staff` (
	`ob` int,
	`st` int,
	`date` date,
	`id` int AUTO_INCREMENT NOT NULL,
	`event` int NOT NULL,
	`updated_date` datetime DEFAULT (CURRENT_TIMESTAMP),
	`doctor` int,
	CONSTRAINT `event_management_staff_id` PRIMARY KEY(`id`),
	CONSTRAINT `event_management_staff_unique` UNIQUE(`date`,`event`)
);
--> statement-breakpoint
CREATE TABLE `event_warnings` (
	`event` int NOT NULL,
	`id` int AUTO_INCREMENT NOT NULL,
	`type` varchar(100) NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`is_actual` tinyint(1) NOT NULL DEFAULT 0,
	CONSTRAINT `event_warnings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `eventalp` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_name` varchar(100) NOT NULL,
	`event_start` date NOT NULL,
	`event_finish` date NOT NULL,
	`event_st` int NOT NULL,
	`event_ob` int NOT NULL,
	`event_desc` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`price` int,
	`event_organizer` int,
	`event_type` enum('Восхождения','ТрИТОнн','Скалы','Лёд','Спасработы','Лавинка','ОФП'),
	`event_doctor` int,
	`price_sport` int DEFAULT 0,
	`price_tourist` int DEFAULT 0,
	`event_full_desc` text,
	`price_desc` text,
	`price_sport_desc` text,
	`price_tourist_desc` text,
	`background_color` varchar(100),
	`sport_prepayment` int,
	CONSTRAINT `eventalp_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `eventalp_in_raion` (
	`id` int AUTO_INCREMENT NOT NULL,
	`raion_m` int,
	`event_m` int,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `eventalp_in_raion_id` PRIMARY KEY(`id`),
	CONSTRAINT `base_eventalp_unique` UNIQUE(`raion_m`,`event_m`)
);
--> statement-breakpoint
CREATE TABLE `eventmemb` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventmemb_even` int NOT NULL,
	`eventmemb_memb` int NOT NULL,
	`eventmemb_nstrah` tinyint(1) NOT NULL DEFAULT 0,
	`eventmemb_nmed` tinyint(1) NOT NULL DEFAULT 0,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`eventmemb_dates` date NOT NULL,
	`eventmemb_datef` date NOT NULL,
	`eventmemb_gen` tinyint(1) NOT NULL DEFAULT 0,
	`eventmemb_pred` int,
	`eventmemb_opl` tinyint(1) NOT NULL DEFAULT 0,
	`eventmemb_role` enum('Участник','Инструктор','Стажёр','Спортсмен','Турист') NOT NULL DEFAULT 'Участник',
	`strah_file_path` varchar(300),
	`med_file_path` varchar(300),
	`strah_file_name` varchar(300),
	`med_file_name` varchar(300),
	CONSTRAINT `eventmemb_id` PRIMARY KEY(`id`),
	CONSTRAINT `eventmemb_unique_1` UNIQUE(`eventmemb_even`,`eventmemb_memb`,`eventmemb_dates`,`eventmemb_datef`)
);
--> statement-breakpoint
CREATE TABLE `eventmember_in_eventroom` (
	`id` int AUTO_INCREMENT NOT NULL,
	`base_per` int NOT NULL,
	`event_per` int NOT NULL,
	`per_desk` varchar(100),
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `eventmember_in_eventroom_id` PRIMARY KEY(`id`),
	CONSTRAINT `base_ev_per_unique` UNIQUE(`base_per`,`event_per`)
);
--> statement-breakpoint
CREATE TABLE `laba` (
	`id` int AUTO_INCREMENT NOT NULL,
	`laba_rai` int NOT NULL,
	`laba_name` varchar(250) NOT NULL,
	`laba_desk` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`laba_typ` enum('Скалы','Лёд','Ночевки'),
	CONSTRAINT `laba_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `laba_route_ascent` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ascent_type` enum('Онсайт','Флеш','Редпоинт') NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`laba_route` int NOT NULL,
	`ascent_belay` varchar(100) NOT NULL,
	`ascent_date` datetime NOT NULL,
	`ascent_member` int NOT NULL,
	`depart_plan` int,
	CONSTRAINT `laba_route_ascent_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `laba_tr` (
	`id` int AUTO_INCREMENT NOT NULL,
	`labatr_name` varchar(100) NOT NULL,
	`labatr_typ` enum('Скала','Лед','Микст','Драйтул','ИТО','Теория','Практика') NOT NULL,
	`labatr_sl` varchar(5) NOT NULL DEFAULT '0',
	`labatr_dl` int NOT NULL DEFAULT 0,
	`labatr_kolb` int NOT NULL DEFAULT 0,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`labatr_lab` int NOT NULL,
	`labatr_desk` text,
	CONSTRAINT `laba_tr_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `membalp` (
	`id` int NOT NULL,
	`alprazr` enum('3','2','1','КМС','МС','МСМК','ЗМС'),
	`date_razr` date,
	`alpzeton` int,
	`date_zeton` date,
	`alpinstr` enum('3','2','1'),
	`alpinstrnom` int,
	`date_instr` date,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`skali` enum('5a','5b','5c','6a','6b','6c','7a','7b','7c','8a','8b','8c','9a') DEFAULT '5a',
	`ledu` enum('WI2','WI3','WI4','WI5','WI6','WI7') DEFAULT 'WI2',
	CONSTRAINT `membalp_unique` UNIQUE(`id`)
);
--> statement-breakpoint
CREATE TABLE `membalpzach` (
	`zachmemb` int NOT NULL,
	`zach_name` enum('Оказание доврачебной помощи','Транспортировка подручными средствами','Нормативные документы ФАР','Cпасработы на сложном рельефе в двойке','Cпасработы на сложном рельефе в группе') NOT NULL,
	`zach_grade` enum('3','4','5') NOT NULL,
	`zach_e1` varchar(100),
	`zach_e2` varchar(100),
	`zach_note` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`id` int AUTO_INCREMENT NOT NULL,
	`zach_date` date,
	CONSTRAINT `membalpzach_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `member` (
	`id` int AUTO_INCREMENT NOT NULL,
	`fio` varchar(100) NOT NULL,
	`gender` enum('М','Ж') NOT NULL DEFAULT 'М',
	`date_birth` date,
	`memb_city` int,
	`tel_1` varchar(15),
	`tel_2` varchar(15),
	`memb_email` varchar(100),
	`size_cloth` enum('40','42','44','46','48','50','52','54','56','58','60','62','?') DEFAULT '?',
	`size_shoe` enum('32','33','34','35','36','37','38','39','40','41','42','43','44','45','46','47','48','49','50','?') DEFAULT '?',
	`user_id` int,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`memb` tinyint DEFAULT 0,
	`emergency_contact` varchar(100),
	`about_me` text,
	`last_payment_date` date,
	`photo_preview` mediumblob,
	CONSTRAINT `member_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `member_in_depart` (
	`id` int AUTO_INCREMENT NOT NULL,
	`membd_memb` int NOT NULL,
	`membd_date` date NOT NULL,
	`membd_dep` int NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `member_in_depart_id` PRIMARY KEY(`id`),
	CONSTRAINT `membdepart_unique` UNIQUE(`membd_date`,`membd_memb`)
);
--> statement-breakpoint
CREATE TABLE `member_photo` (
	`photo` mediumblob,
	`id` int NOT NULL,
	CONSTRAINT `member_photo_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `member_sport_category` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` enum('Разряд','Судья','Инструктор'),
	`ball` varchar(10),
	`date_pr` date,
	`member` int,
	`created_date` datetime DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`nomer_prik` varchar(100),
	`gde_pris` varchar(100),
	`date_completion` date,
	CONSTRAINT `member_sport_category_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `membership_application` (
	`id` int AUTO_INCREMENT NOT NULL,
	`created_date` datetime DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime DEFAULT (CURRENT_TIMESTAMP),
	`member_id` int,
	`status` enum('Новая','Принято','Отклонено') DEFAULT 'Новая',
	`voting_results` json,
	`payment_confirmed` tinyint(1) DEFAULT 0,
	CONSTRAINT `membership_application_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `minutes_of_meetings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`created_date` datetime DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime DEFAULT (CURRENT_TIMESTAMP),
	`file_path` varchar(256),
	`file_name` varchar(256),
	`file_title` varchar(512),
	`file_date` date,
	CONSTRAINT `minutes_of_meetings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mount` (
	`id` int AUTO_INCREMENT NOT NULL,
	`mount_rai` int NOT NULL,
	`mount_name` varchar(250) NOT NULL,
	`mount_height` int,
	`mount_desc` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `mount_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `okrug` (
	`id` int AUTO_INCREMENT NOT NULL,
	`okr_name` varchar(100) NOT NULL,
	`okr_desk` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`okr_count` int,
	CONSTRAINT `okrug_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `progr_pod` (
	`id` int NOT NULL,
	`prog_razd` varchar(50),
	`prog_tem` varchar(250),
	`prog_desk` text,
	`tnp1` double,
	`pnp1` double,
	`tnp2` double,
	`pnp2` double,
	`tsp1` double,
	`psp1` double,
	`tsp2` double,
	`psp2` double,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`prog_raz` int,
	CONSTRAINT `progr_pod_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `progr_pod_razd` (
	`id` int AUTO_INCREMENT NOT NULL,
	`prog_razd` varchar(50),
	`prog_desk` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `progr_pod_razd_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `progrp_in_depart_plan` (
	`id` int AUTO_INCREMENT NOT NULL,
	`progr_p` int,
	`depart_plan` int,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `progrp_in_depart_plan_id` PRIMARY KEY(`id`),
	CONSTRAINT `base_eventalp_unique` UNIQUE(`progr_p`,`depart_plan`)
);
--> statement-breakpoint
CREATE TABLE `raion` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rai_reg` int NOT NULL,
	`rai_num` varchar(10) NOT NULL,
	`rai_name` varchar(250) NOT NULL,
	`rai_desc` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `raion_id` PRIMARY KEY(`id`),
	CONSTRAINT `raion_unique` UNIQUE(`rai_num`)
);
--> statement-breakpoint
CREATE TABLE `region` (
	`id` int AUTO_INCREMENT NOT NULL,
	`region_name` varchar(100) NOT NULL,
	`region_desk` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `region_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `regional_offices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`director_member_id` int,
	`region` int,
	`created_date` datetime DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `regional_offices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rent_stor` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rent_st_eq` int NOT NULL,
	`rent_st_memb` int NOT NULL,
	`rent_st_dates` date NOT NULL,
	`rent_st_datef` date NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `rent_stor_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rental` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rental_equip` int NOT NULL,
	`rental_stor` int NOT NULL,
	`rental_morg` tinyint(1) NOT NULL DEFAULT 0,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `rental_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `route` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rout_mount` int NOT NULL,
	`rout_name` varchar(250) NOT NULL,
	`rout_comp` enum('','1Б','2А','2Б','3А','3Б','4А','4Б','5А','5Б','6А','6Б') NOT NULL,
	`rout_tip` enum('ск','к','лс') NOT NULL,
	`rout_sup` varchar(100),
	`rout_per` int,
	`rout_desc` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`rout_winter` tinyint(1) NOT NULL DEFAULT 0,
	CONSTRAINT `route_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `storage` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stor_name` varchar(100) NOT NULL,
	`stor_desk` varchar(100) NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`morg` tinyint(1) NOT NULL DEFAULT 0,
	`stor_user` int,
	CONSTRAINT `storage_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subekt` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sub_name` varchar(100) NOT NULL,
	`sub_desk` text,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`sub_okr` int,
	CONSTRAINT `subekt_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` int AUTO_INCREMENT NOT NULL,
	`login` varchar(100) NOT NULL,
	`password` varchar(100) NOT NULL,
	`user_role` varchar(100) NOT NULL DEFAULT 'USER_ROLE',
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`confirmed` tinyint(1) DEFAULT 0,
	`password_bckp` varchar(100),
	`password_reset_token` varchar(300),
	`password_reset_date` datetime,
	CONSTRAINT `user_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_unique` UNIQUE(`login`)
);
--> statement-breakpoint
CREATE TABLE `user_token` (
	`user_id` int NOT NULL,
	`id` int AUTO_INCREMENT NOT NULL,
	`token` longtext NOT NULL,
	CONSTRAINT `user_token_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vopros` (
	`vopros` text,
	`resolved` tinyint(1) DEFAULT 0,
	`id` int AUTO_INCREMENT NOT NULL,
	CONSTRAINT `vopros_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `zachet_el` (
	`id` int AUTO_INCREMENT NOT NULL,
	`zachet_name` int NOT NULL,
	`el_name` varchar(100) NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`opis` text,
	`np` int,
	`sp` int,
	`ss` int,
	`sm` int,
	`koment` varchar(100),
	CONSTRAINT `zachet_el_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `zacheti` (
	`z_name` varchar(100) NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`id` int AUTO_INCREMENT NOT NULL,
	`srok` int NOT NULL DEFAULT 1,
	CONSTRAINT `zacheti_unique` UNIQUE(`id`)
);
--> statement-breakpoint
CREATE TABLE `zzz_delete_event_equip` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`equip_id` int NOT NULL,
	`quant` int NOT NULL,
	`created_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_date` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`event_typ` enum('Все','НП','СП') NOT NULL,
	CONSTRAINT `zzz_delete_event_equip_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `ascent` ADD CONSTRAINT `ascent_eventalp_FK` FOREIGN KEY (`asc_event`) REFERENCES `eventalp`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ascent` ADD CONSTRAINT `ascent_member_FK` FOREIGN KEY (`asc_memb`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ascent` ADD CONSTRAINT `ascent_route_FK` FOREIGN KEY (`asc_route`) REFERENCES `route`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `base` ADD CONSTRAINT `base_raion_FK` FOREIGN KEY (`base_rai`) REFERENCES `raion`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `base_house` ADD CONSTRAINT `base_fonddom_base_FK` FOREIGN KEY (`basefd_base`) REFERENCES `base`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `base_house_room` ADD CONSTRAINT `base_house_room_base_house_FK` FOREIGN KEY (`basenom_fd`) REFERENCES `base_house`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `base_in_eventalp` ADD CONSTRAINT `base_eventalp_base_FK` FOREIGN KEY (`base_m`) REFERENCES `base`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `base_in_eventalp` ADD CONSTRAINT `base_eventalp_eventalp_FK` FOREIGN KEY (`event_m`) REFERENCES `eventalp`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `baseroom_in_event` ADD CONSTRAINT `base_event_basefd_nom_FK` FOREIGN KEY (`basefd`) REFERENCES `base_house_room`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `baseroom_in_event` ADD CONSTRAINT `base_event_eventalp_FK` FOREIGN KEY (`event`) REFERENCES `eventalp`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `board_members` ADD CONSTRAINT `fk_member` FOREIGN KEY (`member_id`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `city` ADD CONSTRAINT `city_subekt_FK` FOREIGN KEY (`city_sub`) REFERENCES `subekt`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `contr_in_base` ADD CONSTRAINT `base_cont_base_FK` FOREIGN KEY (`base_base`) REFERENCES `base`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `contr_in_base` ADD CONSTRAINT `base_cont_contractor_FK` FOREIGN KEY (`base_contr`) REFERENCES `contractor`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `depart` ADD CONSTRAINT `depart_eventalp_FK` FOREIGN KEY (`depart_event`) REFERENCES `eventalp`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `depart` ADD CONSTRAINT `depart_member_FK` FOREIGN KEY (`depart_inst`) REFERENCES `member`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `depart_plan` ADD CONSTRAINT `ascent_plan_depart_FK_copy` FOREIGN KEY (`department`) REFERENCES `depart`(`id`) ON DELETE cascade ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE `depart_plan` ADD CONSTRAINT `ascent_plan_route_FK_copy` FOREIGN KEY (`route`) REFERENCES `route`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `depart_plan` ADD CONSTRAINT `depart_plan_laba_FK` FOREIGN KEY (`laba`) REFERENCES `laba`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `depart_plan_journal` ADD CONSTRAINT `depart_plan_journal_depart_plan_FK` FOREIGN KEY (`plan`) REFERENCES `depart_plan`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `equip_mtc` ADD CONSTRAINT `equip_mtc_equip_FK` FOREIGN KEY (`equip`) REFERENCES `equip`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `equip_mtc` ADD CONSTRAINT `equip_mtc_member_FK` FOREIGN KEY (`equip_member`) REFERENCES `member`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `equip_mtc` ADD CONSTRAINT `equip_mtc_storage_FK` FOREIGN KEY (`equip_storage`) REFERENCES `storage`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `event_application` ADD CONSTRAINT `eventinst_eventalp_FK_copy_copy` FOREIGN KEY (`event`) REFERENCES `eventalp`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_application` ADD CONSTRAINT `eventinst_member_FK_copy_copy` FOREIGN KEY (`member`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_application` ADD CONSTRAINT `event_application_depart_FK` FOREIGN KEY (`department`) REFERENCES `depart`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_contractor_service` ADD CONSTRAINT `contr_in_event_contractor_FK` FOREIGN KEY (`contractor`) REFERENCES `contractor`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_contractor_service` ADD CONSTRAINT `contr_in_event_eventalp_FK` FOREIGN KEY (`event`) REFERENCES `eventalp`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_equipment` ADD CONSTRAINT `event_equipment_equipment_template_FK` FOREIGN KEY (`template_id`) REFERENCES `equipment_template`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `event_equipment` ADD CONSTRAINT `event_equipment_equip_FK` FOREIGN KEY (`equip_id`) REFERENCES `equip`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `event_equipment` ADD CONSTRAINT `event_equipment_eventalp_FK` FOREIGN KEY (`event_id`) REFERENCES `eventalp`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `event_files` ADD CONSTRAINT `event_files_eventalp_FK` FOREIGN KEY (`event`) REFERENCES `eventalp`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_instruction_log` ADD CONSTRAINT `event_management_staff_eventalp_FK_copy` FOREIGN KEY (`event`) REFERENCES `eventalp`(`id`) ON DELETE cascade ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE `event_management_staff` ADD CONSTRAINT `event_management_staff_eventalp_FK` FOREIGN KEY (`event`) REFERENCES `eventalp`(`id`) ON DELETE cascade ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE `event_management_staff` ADD CONSTRAINT `event_management_staff_member_FK` FOREIGN KEY (`ob`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_management_staff` ADD CONSTRAINT `event_management_staff_member_FK_1` FOREIGN KEY (`st`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_management_staff` ADD CONSTRAINT `event_management_staff_member_FK_2` FOREIGN KEY (`doctor`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_warnings` ADD CONSTRAINT `event_warnings_eventalp_FK` FOREIGN KEY (`event`) REFERENCES `eventalp`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `eventalp` ADD CONSTRAINT `eventalp_member_FK` FOREIGN KEY (`event_st`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `eventalp` ADD CONSTRAINT `eventalp_member_FK_1` FOREIGN KEY (`event_ob`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `eventalp` ADD CONSTRAINT `eventalp_member_FK_2` FOREIGN KEY (`event_organizer`) REFERENCES `member`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `eventalp` ADD CONSTRAINT `eventalp_member_FK_3` FOREIGN KEY (`event_doctor`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `eventalp_in_raion` ADD CONSTRAINT `base_eventalp_eventalp_FK_copy` FOREIGN KEY (`event_m`) REFERENCES `eventalp`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `eventalp_in_raion` ADD CONSTRAINT `eventalp_in_raion_raion_FK` FOREIGN KEY (`raion_m`) REFERENCES `raion`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `eventmemb` ADD CONSTRAINT `eventinst_eventalp_FK_copy` FOREIGN KEY (`eventmemb_even`) REFERENCES `eventalp`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `eventmemb` ADD CONSTRAINT `eventinst_member_FK_copy` FOREIGN KEY (`eventmemb_memb`) REFERENCES `member`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `eventmember_in_eventroom` ADD CONSTRAINT `base_ev_per_base_event_FK` FOREIGN KEY (`base_per`) REFERENCES `baseroom_in_event`(`id`) ON DELETE cascade ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE `eventmember_in_eventroom` ADD CONSTRAINT `eventmember_in_eventroom_eventmemb_FK` FOREIGN KEY (`event_per`) REFERENCES `eventmemb`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `laba` ADD CONSTRAINT `laba_raion_FK` FOREIGN KEY (`laba_rai`) REFERENCES `raion`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `laba_route_ascent` ADD CONSTRAINT `laba_route_ascent_depart_plan_FK` FOREIGN KEY (`depart_plan`) REFERENCES `depart_plan`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `laba_route_ascent` ADD CONSTRAINT `laba_route_ascent_laba_tr_FK` FOREIGN KEY (`laba_route`) REFERENCES `laba_tr`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `laba_route_ascent` ADD CONSTRAINT `laba_route_ascent_member_FK` FOREIGN KEY (`ascent_member`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `laba_tr` ADD CONSTRAINT `laba_tr_laba_FK` FOREIGN KEY (`labatr_lab`) REFERENCES `laba`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `membalp` ADD CONSTRAINT `membalp_member_FK` FOREIGN KEY (`id`) REFERENCES `member`(`id`) ON DELETE cascade ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE `membalpzach` ADD CONSTRAINT `membalpzach_member_FK` FOREIGN KEY (`zachmemb`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `member` ADD CONSTRAINT `member_city_FK` FOREIGN KEY (`memb_city`) REFERENCES `city`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `member` ADD CONSTRAINT `member_user_FK` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `member_in_depart` ADD CONSTRAINT `membdepart_depart_FK` FOREIGN KEY (`membd_dep`) REFERENCES `depart`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `member_in_depart` ADD CONSTRAINT `membdepart_eventmemb_FK` FOREIGN KEY (`membd_memb`) REFERENCES `eventmemb`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `member_sport_category` ADD CONSTRAINT `member_sport_category_member_FK` FOREIGN KEY (`member`) REFERENCES `member`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `membership_application` ADD CONSTRAINT `membership_application_ibfk_1` FOREIGN KEY (`member_id`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mount` ADD CONSTRAINT `mount_raion_FK` FOREIGN KEY (`mount_rai`) REFERENCES `raion`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `okrug` ADD CONSTRAINT `okrug_country_FK` FOREIGN KEY (`okr_count`) REFERENCES `country`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `progr_pod` ADD CONSTRAINT `progr_pod_progr_pod_razd_FK` FOREIGN KEY (`prog_raz`) REFERENCES `progr_pod_razd`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `progrp_in_depart_plan` ADD CONSTRAINT `progrp_in_depart_plan_depart_plan_FK` FOREIGN KEY (`depart_plan`) REFERENCES `depart_plan`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `progrp_in_depart_plan` ADD CONSTRAINT `progrp_in_depart_plan_progr_pod_razd_FK` FOREIGN KEY (`progr_p`) REFERENCES `progr_pod_razd`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `raion` ADD CONSTRAINT `raion_region_FK` FOREIGN KEY (`rai_reg`) REFERENCES `region`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `regional_offices` ADD CONSTRAINT `regional_offices_ibfk_1` FOREIGN KEY (`director_member_id`) REFERENCES `member`(`id`) ON DELETE set null ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE `regional_offices` ADD CONSTRAINT `regional_offices_subekt_FK` FOREIGN KEY (`region`) REFERENCES `subekt`(`id`) ON DELETE set null ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE `rent_stor` ADD CONSTRAINT `rent_stor_member_FK` FOREIGN KEY (`rent_st_memb`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `rent_stor` ADD CONSTRAINT `rent_stor_rental_FK` FOREIGN KEY (`rent_st_eq`) REFERENCES `rental`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `rental` ADD CONSTRAINT `rental_equip_FK` FOREIGN KEY (`rental_equip`) REFERENCES `equip`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `rental` ADD CONSTRAINT `rental_storage_FK` FOREIGN KEY (`rental_stor`) REFERENCES `storage`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `route` ADD CONSTRAINT `route_mount_FK` FOREIGN KEY (`rout_mount`) REFERENCES `mount`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `storage` ADD CONSTRAINT `storage_member_FK` FOREIGN KEY (`stor_user`) REFERENCES `member`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `subekt` ADD CONSTRAINT `subekt_okrug_FK` FOREIGN KEY (`sub_okr`) REFERENCES `okrug`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `zachet_el` ADD CONSTRAINT `zachet_el_zacheti_FK` FOREIGN KEY (`zachet_name`) REFERENCES `zacheti`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `zzz_delete_event_equip` ADD CONSTRAINT `event_equip_equip_FK` FOREIGN KEY (`equip_id`) REFERENCES `equip`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `zzz_delete_event_equip` ADD CONSTRAINT `event_equip_eventalp_FK` FOREIGN KEY (`event_id`) REFERENCES `eventalp`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `ascent_plan_depart_FK` ON `depart_plan` (`department`);--> statement-breakpoint
CREATE INDEX `ascent_plan_route_FK` ON `depart_plan` (`route`);--> statement-breakpoint
CREATE INDEX `ascplan_zur_ascent_plan_FK` ON `depart_plan_journal` (`plan`);--> statement-breakpoint
CREATE INDEX `eventinst_eventalp_FK` ON `event_application` (`event`);--> statement-breakpoint
CREATE INDEX `eventinst_member_FK` ON `event_application` (`member`);--> statement-breakpoint
CREATE INDEX `event_management_staff_eventalp_FK` ON `event_instruction_log` (`event`);--> statement-breakpoint
CREATE INDEX `event_instruction_log_eventalp_FK` ON `event_instruction_log` (`event`);--> statement-breakpoint
CREATE INDEX `base_eventalp_eventalp_FK` ON `eventalp_in_raion` (`event_m`);--> statement-breakpoint
CREATE INDEX `eventinst_eventalp_FK` ON `eventmemb` (`eventmemb_even`);--> statement-breakpoint
CREATE INDEX `eventinst_member_FK` ON `eventmemb` (`eventmemb_memb`);--> statement-breakpoint
CREATE INDEX `laba_tr_laba_FK` ON `laba_route_ascent` (`laba_route`);--> statement-breakpoint
CREATE INDEX `membalpzach_member_FK_1` ON `membalpzach` (`zach_e1`);--> statement-breakpoint
CREATE INDEX `membalpzach_member_FK_2` ON `membalpzach` (`zach_e2`);--> statement-breakpoint
CREATE INDEX `member` ON `membership_application` (`member_id`);--> statement-breakpoint
CREATE INDEX `base_eventalp_eventalp_FK` ON `progrp_in_depart_plan` (`depart_plan`);
*/