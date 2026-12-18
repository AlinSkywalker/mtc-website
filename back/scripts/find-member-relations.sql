-- MySQL 8+. Выполнить целиком в базе сайта. Только чтение.
-- Одна строка на связь. Если человек исполняет две роли, видны обе.
-- pair_id — первый ID из исходной пары. related_id относится к source_table.
WITH targets (pair_id, mid) AS (
    SELECT 64, 64 UNION ALL SELECT 64, 180 UNION ALL
    SELECT 65, 65 UNION ALL SELECT 65, 181 UNION ALL
    SELECT 7, 7 UNION ALL SELECT 7, 162 UNION ALL
    SELECT 62, 62 UNION ALL SELECT 62, 179
), people AS (
    SELECT t.*, m.fio, m.user_id AS uid
    FROM targets t LEFT JOIN member m ON m.id = t.mid
), links AS (
    SELECT p.mid, 'member' AS source_table, 'id' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'fio', r.`fio`,
            'gender', r.`gender`,
            'date_birth', r.`date_birth`,
            'memb_city', r.`memb_city`,
            'tel_1', r.`tel_1`,
            'tel_2', r.`tel_2`,
            'memb_email', r.`memb_email`,
            'size_cloth', r.`size_cloth`,
            'size_shoe', r.`size_shoe`,
            'user_id', r.`user_id`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'memb', r.`memb`,
            'emergency_contact', r.`emergency_contact`,
            'about_me', r.`about_me`,
            'last_payment_date', r.`last_payment_date`,
            'photo_preview_bytes', OCTET_LENGTH(r.`photo_preview`)
        ) AS details
    FROM people p
    JOIN `member` r ON r.`id` = p.mid
    UNION ALL
    SELECT p.mid, 'user' AS source_table, 'id' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'login', r.`login`,
            'user_role', r.`user_role`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'confirmed', r.`confirmed`
        ) AS details
    FROM people p
    JOIN `user` r ON r.id = p.uid
    UNION ALL
    SELECT p.mid, 'user_token' AS source_table, 'user_id' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'user_id', r.`user_id`,
            'id', r.`id`
        ) AS details
    FROM people p
    JOIN `user_token` r ON r.user_id = p.uid
    UNION ALL
    SELECT p.mid, 'member' AS source_table, 'user_id' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'fio', r.`fio`,
            'user_id', r.`user_id`
        ) AS details
    FROM people p
    JOIN `member` r ON r.user_id = p.uid AND r.id <> p.mid
    UNION ALL
    SELECT p.mid, 'ascent' AS source_table, 'asc_memb' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'asc_event', r.`asc_event`,
            'asc_memb', r.`asc_memb`,
            'asc_route', r.`asc_route`,
            'asc_date', r.`asc_date`,
            'asc_typ', r.`asc_typ`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'asc_kolu', r.`asc_kolu`,
            'asc_ruk', r.`asc_ruk`,
            'asc_times', r.`asc_times`,
            'asc_timesf', r.`asc_timesf`
        ) AS details
    FROM people p
    JOIN `ascent` r ON r.`asc_memb` = p.mid
    UNION ALL
    SELECT p.mid, 'board_members' AS source_table, 'member_id' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'member_id', r.`member_id`,
            'position', r.`position`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`
        ) AS details
    FROM people p
    JOIN `board_members` r ON r.`member_id` = p.mid
    UNION ALL
    SELECT p.mid, 'depart' AS source_table, 'depart_inst' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'depart_event', r.`depart_event`,
            'depart_tip', r.`depart_tip`,
            'depart_name', r.`depart_name`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'depart_dates', r.`depart_dates`,
            'depart_datef', r.`depart_datef`,
            'depart_inst', r.`depart_inst`
        ) AS details
    FROM people p
    JOIN `depart` r ON r.`depart_inst` = p.mid
    UNION ALL
    SELECT p.mid, 'equip_mtc' AS source_table, 'equip_member' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'equip', r.`equip`,
            'equip_name', r.`equip_name`,
            'equip_member', r.`equip_member`,
            'equip_storage', r.`equip_storage`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'loss', r.`loss`,
            'quantity', r.`quantity`
        ) AS details
    FROM people p
    JOIN `equip_mtc` r ON r.`equip_member` = p.mid
    UNION ALL
    SELECT p.mid, 'event_application' AS source_table, 'member' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'event', r.`event`,
            'member', r.`member`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'date_start', r.`date_start`,
            'date_finish', r.`date_finish`,
            'department_type', r.`department_type`,
            'department', r.`department`,
            'accepted', r.`accepted`
        ) AS details
    FROM people p
    JOIN `event_application` r ON r.`member` = p.mid
    UNION ALL
    SELECT p.mid, 'event_management_staff' AS source_table, 'ob' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'ob', r.`ob`,
            'st', r.`st`,
            'date', r.`date`,
            'id', r.`id`,
            'event', r.`event`,
            'updated_date', r.`updated_date`,
            'doctor', r.`doctor`
        ) AS details
    FROM people p
    JOIN `event_management_staff` r ON r.`ob` = p.mid
    UNION ALL
    SELECT p.mid, 'event_management_staff' AS source_table, 'st' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'ob', r.`ob`,
            'st', r.`st`,
            'date', r.`date`,
            'id', r.`id`,
            'event', r.`event`,
            'updated_date', r.`updated_date`,
            'doctor', r.`doctor`
        ) AS details
    FROM people p
    JOIN `event_management_staff` r ON r.`st` = p.mid
    UNION ALL
    SELECT p.mid, 'event_management_staff' AS source_table, 'doctor' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'ob', r.`ob`,
            'st', r.`st`,
            'date', r.`date`,
            'id', r.`id`,
            'event', r.`event`,
            'updated_date', r.`updated_date`,
            'doctor', r.`doctor`
        ) AS details
    FROM people p
    JOIN `event_management_staff` r ON r.`doctor` = p.mid
    UNION ALL
    SELECT p.mid, 'eventalp' AS source_table, 'event_st' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'event_name', r.`event_name`,
            'event_start', r.`event_start`,
            'event_finish', r.`event_finish`,
            'event_st', r.`event_st`,
            'event_ob', r.`event_ob`,
            'event_desc', r.`event_desc`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'price', r.`price`,
            'event_organizer', r.`event_organizer`,
            'event_type', r.`event_type`,
            'event_doctor', r.`event_doctor`,
            'price_sport', r.`price_sport`,
            'price_tourist', r.`price_tourist`,
            'event_full_desc', r.`event_full_desc`,
            'price_desc', r.`price_desc`,
            'price_sport_desc', r.`price_sport_desc`,
            'price_tourist_desc', r.`price_tourist_desc`,
            'background_color', r.`background_color`,
            'sport_prepayment', r.`sport_prepayment`
        ) AS details
    FROM people p
    JOIN `eventalp` r ON r.`event_st` = p.mid
    UNION ALL
    SELECT p.mid, 'eventalp' AS source_table, 'event_ob' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'event_name', r.`event_name`,
            'event_start', r.`event_start`,
            'event_finish', r.`event_finish`,
            'event_st', r.`event_st`,
            'event_ob', r.`event_ob`,
            'event_desc', r.`event_desc`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'price', r.`price`,
            'event_organizer', r.`event_organizer`,
            'event_type', r.`event_type`,
            'event_doctor', r.`event_doctor`,
            'price_sport', r.`price_sport`,
            'price_tourist', r.`price_tourist`,
            'event_full_desc', r.`event_full_desc`,
            'price_desc', r.`price_desc`,
            'price_sport_desc', r.`price_sport_desc`,
            'price_tourist_desc', r.`price_tourist_desc`,
            'background_color', r.`background_color`,
            'sport_prepayment', r.`sport_prepayment`
        ) AS details
    FROM people p
    JOIN `eventalp` r ON r.`event_ob` = p.mid
    UNION ALL
    SELECT p.mid, 'eventalp' AS source_table, 'event_organizer' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'event_name', r.`event_name`,
            'event_start', r.`event_start`,
            'event_finish', r.`event_finish`,
            'event_st', r.`event_st`,
            'event_ob', r.`event_ob`,
            'event_desc', r.`event_desc`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'price', r.`price`,
            'event_organizer', r.`event_organizer`,
            'event_type', r.`event_type`,
            'event_doctor', r.`event_doctor`,
            'price_sport', r.`price_sport`,
            'price_tourist', r.`price_tourist`,
            'event_full_desc', r.`event_full_desc`,
            'price_desc', r.`price_desc`,
            'price_sport_desc', r.`price_sport_desc`,
            'price_tourist_desc', r.`price_tourist_desc`,
            'background_color', r.`background_color`,
            'sport_prepayment', r.`sport_prepayment`
        ) AS details
    FROM people p
    JOIN `eventalp` r ON r.`event_organizer` = p.mid
    UNION ALL
    SELECT p.mid, 'eventalp' AS source_table, 'event_doctor' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'event_name', r.`event_name`,
            'event_start', r.`event_start`,
            'event_finish', r.`event_finish`,
            'event_st', r.`event_st`,
            'event_ob', r.`event_ob`,
            'event_desc', r.`event_desc`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'price', r.`price`,
            'event_organizer', r.`event_organizer`,
            'event_type', r.`event_type`,
            'event_doctor', r.`event_doctor`,
            'price_sport', r.`price_sport`,
            'price_tourist', r.`price_tourist`,
            'event_full_desc', r.`event_full_desc`,
            'price_desc', r.`price_desc`,
            'price_sport_desc', r.`price_sport_desc`,
            'price_tourist_desc', r.`price_tourist_desc`,
            'background_color', r.`background_color`,
            'sport_prepayment', r.`sport_prepayment`
        ) AS details
    FROM people p
    JOIN `eventalp` r ON r.`event_doctor` = p.mid
    UNION ALL
    SELECT p.mid, 'eventmemb' AS source_table, 'eventmemb_memb' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'eventmemb_even', r.`eventmemb_even`,
            'eventmemb_memb', r.`eventmemb_memb`,
            'eventmemb_nstrah', r.`eventmemb_nstrah`,
            'eventmemb_nmed', r.`eventmemb_nmed`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'eventmemb_dates', r.`eventmemb_dates`,
            'eventmemb_datef', r.`eventmemb_datef`,
            'eventmemb_gen', r.`eventmemb_gen`,
            'eventmemb_pred', r.`eventmemb_pred`,
            'eventmemb_opl', r.`eventmemb_opl`,
            'eventmemb_role', r.`eventmemb_role`,
            'strah_file_path', r.`strah_file_path`,
            'med_file_path', r.`med_file_path`,
            'strah_file_name', r.`strah_file_name`,
            'med_file_name', r.`med_file_name`
        ) AS details
    FROM people p
    JOIN `eventmemb` r ON r.`eventmemb_memb` = p.mid
    UNION ALL
    SELECT p.mid, 'laba_route_ascent' AS source_table, 'ascent_member' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'ascent_type', r.`ascent_type`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'laba_route', r.`laba_route`,
            'ascent_belay', r.`ascent_belay`,
            'ascent_date', r.`ascent_date`,
            'ascent_member', r.`ascent_member`,
            'depart_plan', r.`depart_plan`
        ) AS details
    FROM people p
    JOIN `laba_route_ascent` r ON r.`ascent_member` = p.mid
    UNION ALL
    SELECT p.mid, 'membalp' AS source_table, 'id' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'alprazr', r.`alprazr`,
            'date_razr', r.`date_razr`,
            'alpzeton', r.`alpzeton`,
            'date_zeton', r.`date_zeton`,
            'alpinstr', r.`alpinstr`,
            'alpinstrnom', r.`alpinstrnom`,
            'date_instr', r.`date_instr`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'skali', r.`skali`,
            'ledu', r.`ledu`
        ) AS details
    FROM people p
    JOIN `membalp` r ON r.`id` = p.mid
    UNION ALL
    SELECT p.mid, 'membalpzach' AS source_table, 'zachmemb' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'zachmemb', r.`zachmemb`,
            'zach_name', r.`zach_name`,
            'zach_grade', r.`zach_grade`,
            'zach_e1', r.`zach_e1`,
            'zach_e2', r.`zach_e2`,
            'zach_note', r.`zach_note`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'id', r.`id`,
            'zach_date', r.`zach_date`
        ) AS details
    FROM people p
    JOIN `membalpzach` r ON r.`zachmemb` = p.mid
    UNION ALL
    SELECT p.mid, 'member_sport_category' AS source_table, 'member' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'type', r.`type`,
            'ball', r.`ball`,
            'date_pr', r.`date_pr`,
            'member', r.`member`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'nomer_prik', r.`nomer_prik`,
            'gde_pris', r.`gde_pris`,
            'date_completion', r.`date_completion`
        ) AS details
    FROM people p
    JOIN `member_sport_category` r ON r.`member` = p.mid
    UNION ALL
    SELECT p.mid, 'membership_application' AS source_table, 'member_id' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'member_id', r.`member_id`,
            'status', r.`status`,
            'voting_results', r.`voting_results`,
            'payment_confirmed', r.`payment_confirmed`
        ) AS details
    FROM people p
    JOIN `membership_application` r ON r.`member_id` = p.mid
    UNION ALL
    SELECT p.mid, 'regional_offices' AS source_table, 'director_member_id' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'director_member_id', r.`director_member_id`,
            'region', r.`region`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`
        ) AS details
    FROM people p
    JOIN `regional_offices` r ON r.`director_member_id` = p.mid
    UNION ALL
    SELECT p.mid, 'rent_stor' AS source_table, 'rent_st_memb' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'rent_st_eq', r.`rent_st_eq`,
            'rent_st_memb', r.`rent_st_memb`,
            'rent_st_dates', r.`rent_st_dates`,
            'rent_st_datef', r.`rent_st_datef`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`
        ) AS details
    FROM people p
    JOIN `rent_stor` r ON r.`rent_st_memb` = p.mid
    UNION ALL
    SELECT p.mid, 'storage' AS source_table, 'stor_user' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'stor_name', r.`stor_name`,
            'stor_desk', r.`stor_desk`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'morg', r.`morg`,
            'stor_user', r.`stor_user`
        ) AS details
    FROM people p
    JOIN `storage` r ON r.`stor_user` = p.mid
    UNION ALL
    SELECT p.mid, 'member_photo' AS source_table, 'id' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'photo_bytes', OCTET_LENGTH(r.`photo`),
            'id', r.`id`
        ) AS details
    FROM people p
    JOIN `member_photo` r ON r.`id` = p.mid
    UNION ALL
    SELECT p.mid, 'depart_plan' AS source_table, 'ascent_head' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'department', r.`department`,
            'route', r.`route`,
            'start', r.`start`,
            'ob_agreement', r.`ob_agreement`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`,
            'type', r.`type`,
            'laba', r.`laba`,
            'accepted', r.`accepted`,
            'ascent_head', r.`ascent_head`,
            'place', r.`place`,
            'prev_accepted_route', r.`prev_accepted_route`,
            'comment', r.`comment`
        ) AS details
    FROM people p
    JOIN `depart_plan` r ON r.`ascent_head` = p.mid
    UNION ALL
    SELECT p.mid, 'member_in_depart' AS source_table, 'membd_memb' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'membd_memb', r.`membd_memb`,
            'membd_date', r.`membd_date`,
            'membd_dep', r.`membd_dep`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`
        ) AS details
    FROM people p
    JOIN eventmemb em ON em.eventmemb_memb = p.mid
    JOIN `member_in_depart` r ON r.membd_memb = em.id
    UNION ALL
    SELECT p.mid, 'eventmember_in_eventroom' AS source_table, 'event_per' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'base_per', r.`base_per`,
            'event_per', r.`event_per`,
            'per_desk', r.`per_desk`,
            'created_date', r.`created_date`,
            'updated_date', r.`updated_date`
        ) AS details
    FROM people p
    JOIN eventmemb em ON em.eventmemb_memb = p.mid
    JOIN `eventmember_in_eventroom` r ON r.event_per = em.id
    UNION ALL
    SELECT p.mid, 'membership_application' AS source_table, 'voting_results' AS relation_key, r.id AS related_id,
        JSON_OBJECT(
            'id', r.`id`,
            'member_id', r.`member_id`,
            'status', r.`status`,
            'vote', JSON_EXTRACT(r.voting_results, CONCAT('$."', p.mid, '"'))
        ) AS details
    FROM people p
    JOIN `membership_application` r ON JSON_CONTAINS_PATH(r.voting_results, 'one', CONCAT('$."', p.mid, '"'))
)
SELECT p.pair_id, p.mid AS member_id, p.fio, p.uid AS user_id,
       l.source_table, l.relation_key, l.related_id,
       COUNT(l.related_id) OVER (PARTITION BY p.mid, l.source_table, l.relation_key) AS relation_count,
       l.details
FROM people p LEFT JOIN links l ON l.mid = p.mid
ORDER BY p.pair_id, p.mid, l.source_table <> 'member', l.source_table, l.relation_key, l.related_id;
