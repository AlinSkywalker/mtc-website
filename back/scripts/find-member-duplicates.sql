-- MySQL 8. Только чтение. Одна строка на каждого участника группы.
-- Сравнение ФИО использует ту же сортировку и обработку пробелов, что /register.
-- Совпадения без даты рождения или ФИО требуют отдельной проверки.
WITH normalized AS (
    SELECT id, fio, date_birth, user_id, memb_city, memb_email, tel_1, created_date,
           TRIM(REGEXP_REPLACE(fio, '[[:space:]]+', ' ')) AS normalized_fio
    FROM member
),
grouped AS (
    SELECT normalized.*,
           MIN(id) OVER matches AS group_id,
           COUNT(*) OVER matches AS member_count,
           COUNT(user_id) OVER matches AS linked_count
    FROM normalized
    WINDOW matches AS (PARTITION BY normalized_fio, date_birth)
)
SELECT group_id, member_count, linked_count,
       CASE
           WHEN normalized_fio = '' OR date_birth IS NULL THEN 'Недостаточно данных'
           WHEN linked_count > 1 THEN 'Несколько записей с user_id'
           WHEN linked_count = 1 THEN 'Одна запись с user_id'
           ELSE 'Нет привязок'
       END AS group_status,
       id, user_id, CONCAT('[', fio, ']') AS original_fio, normalized_fio,
       date_birth, memb_city, memb_email, tel_1, created_date
FROM grouped
WHERE member_count > 1
ORDER BY group_id, id;
