-- ============================================================
-- MedBuddy — Complete Database Schema
-- Run: mysql -u root -p < database.sql
-- ============================================================

DROP DATABASE IF EXISTS medication_reminder;
CREATE DATABASE medication_reminder CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medication_reminder;

-- ─── TABLES ───────────────────────────────────────────────────────────────

CREATE TABLE users (
    id              INT           PRIMARY KEY AUTO_INCREMENT,
    email           VARCHAR(255)  UNIQUE NOT NULL,
    password        VARCHAR(255)  NOT NULL,
    caretaker_email VARCHAR(255)  DEFAULT NULL,
    reminder_time   TIME          NOT NULL DEFAULT '20:00:00',
    created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);

CREATE TABLE medications (
    id          INT          PRIMARY KEY AUTO_INCREMENT,
    user_id     INT          NOT NULL,
    name        VARCHAR(255) NOT NULL,
    dosage      VARCHAR(100) NOT NULL,
    frequency   ENUM('daily','twice_daily','weekly') NOT NULL DEFAULT 'daily',
    time_of_day TIME         NOT NULL DEFAULT '09:00:00',
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_med (user_id, name),
    INDEX idx_user (user_id)
);

CREATE TABLE medication_logs (
    id            INT      PRIMARY KEY AUTO_INCREMENT,
    medication_id INT      NOT NULL,
    user_id       INT      NOT NULL,
    taken_date    DATE     NOT NULL,
    taken_time    TIME     DEFAULT NULL,
    status        ENUM('taken','missed','skipped') NOT NULL DEFAULT 'taken',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (medication_id) REFERENCES medications(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uq_daily_log (medication_id, taken_date),
    INDEX idx_user_date (user_id, taken_date)
);

-- Track that we only send one alert per user per day
CREATE TABLE alert_logs (
    id         INT  PRIMARY KEY AUTO_INCREMENT,
    user_id    INT  NOT NULL,
    alert_date DATE NOT NULL,
    sent_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_alert_date (user_id, alert_date)
);

-- ─── STORED PROCEDURES ────────────────────────────────────────────────────

DELIMITER //

-- ── sp_user_signup ──────────────────────────────────────────────────────
CREATE PROCEDURE sp_user_signup(
    IN  p_email          VARCHAR(255),
    IN  p_password       VARCHAR(255),
    IN  p_caretaker      VARCHAR(255),
    IN  p_reminder_time  TIME
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    IF EXISTS (SELECT 1 FROM users WHERE email = p_email) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Email already exists';
    END IF;

    INSERT INTO users (email, password, caretaker_email, reminder_time)
    VALUES (p_email, p_password, p_caretaker, IFNULL(p_reminder_time, '20:00:00'));

    SELECT
        LAST_INSERT_ID()    AS id,
        p_email             AS email,
        p_caretaker         AS caretaker_email,
        p_reminder_time     AS reminder_time,
        NOW()               AS created_at;

    COMMIT;
END //

-- ── sp_user_login ───────────────────────────────────────────────────────
CREATE PROCEDURE sp_user_login(
    IN p_email VARCHAR(255)
)
BEGIN
    SELECT id, email, password, caretaker_email, reminder_time, created_at
    FROM users
    WHERE email = p_email
    LIMIT 1;
END //

-- ── sp_add_medication ───────────────────────────────────────────────────
CREATE PROCEDURE sp_add_medication(
    IN p_user_id    INT,
    IN p_name       VARCHAR(255),
    IN p_dosage     VARCHAR(100),
    IN p_frequency  VARCHAR(20),
    IN p_time       TIME
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    IF EXISTS (SELECT 1 FROM medications WHERE user_id = p_user_id AND name = p_name) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Medication already exists';
    END IF;

    INSERT INTO medications (user_id, name, dosage, frequency, time_of_day)
    VALUES (p_user_id, p_name, p_dosage, p_frequency, p_time);

    SELECT LAST_INSERT_ID() AS id;

    COMMIT;
END //

-- ── sp_get_today_medications ─────────────────────────────────────────────
CREATE PROCEDURE sp_get_today_medications(
    IN p_user_id INT,
    IN p_date    DATE
)
BEGIN
    SELECT
        m.id,
        m.user_id,
        m.name,
        m.dosage,
        m.frequency,
        m.time_of_day,
        m.created_at,
        CASE WHEN ml.id IS NOT NULL THEN TRUE ELSE FALSE END AS is_taken,
        ml.taken_time,
        ml.status AS log_status
    FROM medications m
    LEFT JOIN medication_logs ml
        ON  m.id         = ml.medication_id
        AND ml.taken_date = p_date
    WHERE m.user_id = p_user_id
    ORDER BY m.time_of_day ASC;
END //

-- ── sp_mark_taken ────────────────────────────────────────────────────────
CREATE PROCEDURE sp_mark_taken(
    IN p_medication_id INT,
    IN p_user_id       INT,
    IN p_date          DATE,
    IN p_time          TIME
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    INSERT INTO medication_logs (medication_id, user_id, taken_date, taken_time, status)
    VALUES (p_medication_id, p_user_id, p_date, p_time, 'taken')
    ON DUPLICATE KEY UPDATE
        taken_time = p_time,
        status     = 'taken',
        created_at = CURRENT_TIMESTAMP;

    SELECT ROW_COUNT() AS affected_rows;

    COMMIT;
END //

-- ── sp_get_missed_medications ────────────────────────────────────────────
-- Returns users whose reminder_time has passed today and have un-taken meds
-- AND whose alert has NOT been sent today
CREATE PROCEDURE sp_get_missed_medications(
    IN p_check_date DATE,
    IN p_now_time   TIME
)
BEGIN
    SELECT
        u.id           AS user_id,
        u.email,
        u.caretaker_email,
        m.id           AS medication_id,
        m.name,
        m.dosage
    FROM medications m
    JOIN users u ON m.user_id = u.id
    LEFT JOIN medication_logs ml
        ON  m.id          = ml.medication_id
        AND ml.taken_date = p_check_date
    LEFT JOIN alert_logs al
        ON  al.user_id    = u.id
        AND al.alert_date = p_check_date
    WHERE
        ml.id              IS NULL              -- Not taken today
        AND u.caretaker_email IS NOT NULL       -- Has a caretaker
        AND u.reminder_time   <= p_now_time     -- Reminder time has passed
        AND al.id             IS NULL;          -- Alert not already sent today
END //

DELIMITER ;

-- ─── VERIFY ────────────────────────────────────────────────────────────────
SELECT 'DATABASE SETUP COMPLETE' AS status;

SELECT TABLE_NAME AS 'Tables Created'
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'medication_reminder'
ORDER BY TABLE_NAME;

SELECT ROUTINE_NAME AS 'Stored Procedures'
FROM INFORMATION_SCHEMA.ROUTINES
WHERE ROUTINE_SCHEMA = 'medication_reminder'
ORDER BY ROUTINE_NAME;
