-- ============================================================
-- Basis data UJI untuk pengujian aturan bisnis (rule test)
-- Dibuat terpisah dari SistemInformasi180DC agar tidak mengganggu data proyek.
-- ============================================================
DROP DATABASE IF EXISTS proyek180dc_test;

CREATE DATABASE proyek180dc_test ENCODING 'UTF8' TEMPLATE = template0;

\c proyek180dc_test

CREATE TABLE KLIEN (
    ID_Klien         CHAR(10)     PRIMARY KEY,
    Nama_Organisasi  VARCHAR(100) NOT NULL,
    Jenis_Organisasi VARCHAR(50)  NOT NULL,
    Kontak_Person    VARCHAR(100)
);

CREATE TABLE ANGGOTA (
    ID_Anggota        CHAR(10)     PRIMARY KEY,
    Nama              VARCHAR(100) NOT NULL,
    Email             VARCHAR(150) NOT NULL
);

CREATE TABLE PROYEK (
    ID_Proyek     CHAR(10)     PRIMARY KEY,
    Nama_Proyek   VARCHAR(200) NOT NULL,
    Status_Proyek CHAR(20)     NOT NULL CHECK (Status_Proyek IN ('Proposed','Active','Under Review','Completed')),
    ID_Klien      CHAR(10)     NOT NULL REFERENCES KLIEN(ID_Klien)
);

CREATE TABLE PENUGASAN_ANGGOTA (
    ID_Anggota CHAR(10)    NOT NULL REFERENCES ANGGOTA(ID_Anggota) ON DELETE CASCADE,
    ID_Proyek  CHAR(10)    NOT NULL REFERENCES PROYEK(ID_Proyek) ON DELETE CASCADE,
    Peran      VARCHAR(50) NOT NULL CHECK (Peran IN ('Project Leader','Consultant')),
    PRIMARY KEY (ID_Anggota, ID_Proyek)
);

INSERT INTO KLIEN VALUES ('KLN01','Klien Uji','UMKM','Test');
INSERT INTO ANGGOTA VALUES
    ('A001','Anggota Dua Proyek','a001@test.id'),
    ('A002','Anggota Satu Proyek','a002@test.id'),
    ('A003','Anggota Bebas','a003@test.id');
INSERT INTO PROYEK VALUES
    ('PRJ1','Proyek Satu','Active','KLN01'),
    ('PRJ2','Proyek Dua','Active','KLN01'),
    ('PRJ3','Proyek Tiga','Active','KLN01'),
    ('PRJ4','Proyek Selesai','Completed','KLN01');
INSERT INTO PENUGASAN_ANGGOTA VALUES
    ('A001','PRJ1','Project Leader'),   -- A001: 2 proyek Active (limit)
    ('A001','PRJ2','Consultant'),
    ('A002','PRJ1','Consultant'),       -- A002: 1 proyek Active
    ('A001','PRJ4','Consultant');       -- proyek Completed -> tidak dihitung
