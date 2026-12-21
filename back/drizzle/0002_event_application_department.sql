ALTER TABLE `event_application`
  DROP FOREIGN KEY `event_application_depart_FK`,
  ADD CONSTRAINT `event_application_department_id_fk` FOREIGN KEY (`department`) REFERENCES `depart` (`id`) ON DELETE SET NULL;
