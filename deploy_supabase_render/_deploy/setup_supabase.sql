-- Setup Supabase: jalankan seluruh file ini di Supabase -> SQL Editor -> New query.
-- Diambil dari dump PostgreSQL lokal (Fase 3/4) tanpa setelan versi-spesifik.

--
-- PostgreSQL database dump
--


-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', 'public', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';


--
-- Name: anggota; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.anggota (
    id_anggota character(10) NOT NULL,
    nama character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    no_hp character varying(20),
    tanggal_bergabung date NOT NULL
);


--
-- Name: anggota_tetap; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.anggota_tetap (
    id_anggota character(10) NOT NULL,
    jabatan_functional character varying(100) NOT NULL,
    tingkat_keahlian character varying(50) NOT NULL
);


--
-- Name: deliverable; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.deliverable (
    id_proyek character(10) NOT NULL,
    id_deliverable integer NOT NULL,
    nama_tugas character varying(200) NOT NULL,
    tenggat_waktu date,
    status_tugas character(20) NOT NULL,
    CONSTRAINT deliverable_status_tugas_check CHECK ((status_tugas = ANY (ARRAY['To Do'::bpchar, 'In Progress'::bpchar, 'Completed'::bpchar])))
);


--
-- Name: evaluasi_kinerja; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.evaluasi_kinerja (
    id_evaluasi integer NOT NULL,
    skor_kinerja integer NOT NULL,
    catatan_review text,
    tanggal_evaluasi date NOT NULL,
    id_anggota character(10) NOT NULL,
    id_proyek character(10) NOT NULL,
    CONSTRAINT evaluasi_kinerja_skor_kinerja_check CHECK (((skor_kinerja >= 0) AND (skor_kinerja <= 100)))
);


--
-- Name: evaluasi_kinerja_id_evaluasi_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.evaluasi_kinerja ALTER COLUMN id_evaluasi ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.evaluasi_kinerja_id_evaluasi_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: klien; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.klien (
    id_klien character(10) NOT NULL,
    nama_organisasi character varying(100) NOT NULL,
    jenis_organisasi character varying(50) NOT NULL,
    kontak_person character varying(100),
    email character varying(150),
    alamat character varying(200),
    CONSTRAINT klien_jenis_organisasi_check CHECK (((jenis_organisasi)::text = ANY ((ARRAY['NPO'::character varying, 'Social Enterprise'::character varying, 'UMKM'::character varying])::text[])))
);


--
-- Name: penugasan_anggota; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.penugasan_anggota (
    id_anggota character(10) NOT NULL,
    id_proyek character(10) NOT NULL,
    peran character varying(50) NOT NULL,
    CONSTRAINT penugasan_anggota_peran_check CHECK (((peran)::text = ANY ((ARRAY['Project Leader'::character varying, 'Consultant'::character varying])::text[])))
);


--
-- Name: probies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.probies (
    id_anggota character(10) NOT NULL,
    batch_probation character varying(20) NOT NULL,
    status_lulus character(1) NOT NULL,
    id_mentor character(10),
    CONSTRAINT probies_status_lulus_check CHECK ((status_lulus = ANY (ARRAY['Y'::bpchar, 'N'::bpchar])))
);


--
-- Name: proyek; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.proyek (
    id_proyek character(10) NOT NULL,
    nama_proyek character varying(200) NOT NULL,
    tanggal_mulai date NOT NULL,
    tanggal_selesai date,
    status_proyek character(20) NOT NULL,
    id_klien character(10) NOT NULL,
    CONSTRAINT proyek_check CHECK (
CASE
    WHEN (tanggal_selesai IS NULL) THEN true
    ELSE (tanggal_selesai >= tanggal_mulai)
END),
    CONSTRAINT proyek_status_proyek_check CHECK ((status_proyek = ANY (ARRAY['Proposed'::bpchar, 'Active'::bpchar, 'Under Review'::bpchar, 'Completed'::bpchar])))
);


--
-- Data for Name: anggota; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.anggota (id_anggota, nama, email, no_hp, tanggal_bergabung) FROM stdin;
A001      	Nizar Adi Saputra	nizar@visceralll.com	+62 812 3456 7890	2026-11-16
A002      	Kanaya Mutia Rasya	kanaya@ipb.ac.id	+62 813 9876 5432	2026-11-16
A003      	Muhammad Dhimas Yudistira	dhimas@techward.id	+62 815 1111 2222	2026-11-16
A004      	Dina Putri	dina@akademik.sinau.id	+62 817 3333 4444	2026-11-16
A005      	Ardi Pratama	ardi@startup.cc	+62 819 5555 6666	2026-11-16
A006      	Rani Puspita	rani@ipb.ac.id	+62 811 1000 0006	2026-11-16
A007      	Fajar Nugraha	fajar@ipb.ac.id	+62 811 1000 0007	2026-11-16
A008      	Salsa Putri	salsa@ipb.ac.id	+62 811 1000 0008	2026-11-16
A009      	Rizal Akbar	rizal@ipb.ac.id	+62 811 1000 0009	2026-11-16
A010      	Nadia Permata	nadia@ipb.ac.id	+62 811 1000 0010	2026-11-16
A011      	Raka Firmansyah	raka@ipb.ac.id	+62 811 1000 0011	2026-11-16
A012      	Maya Safitri	maya@ipb.ac.id	+62 811 1000 0012	2026-11-16
A013      	Ilham Prakoso	ilham@ipb.ac.id	+62 811 1000 0013	2026-11-16
A014      	Alya Rahma	alya@ipb.ac.id	+62 811 1000 0014	2026-11-16
A015      	Bagas Wijaya	bagas@ipb.ac.id	+62 811 1000 0015	2026-11-16
\.


--
-- Data for Name: anggota_tetap; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.anggota_tetap (id_anggota, jabatan_functional, tingkat_keahlian) FROM stdin;
A001      	Senior Consultant	Expert
A002      	Project Leader	Senior
A003      	Director	Lead
A004      	Consultant	Mid
A005      	Consultant	Mid
A006      	Consultant	Junior
A007      	Consultant	Junior
\.


--
-- Data for Name: deliverable; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.deliverable (id_proyek, id_deliverable, nama_tugas, tenggat_waktu, status_tugas) FROM stdin;
PRJ001    	1	Riset Kompetitor	2026-10-10	Completed           
PRJ001    	2	Survei Konsumen	2026-10-20	In Progress         
PRJ001    	3	Template Laporan	2026-10-25	To Do               
PRJ002    	1	Audit Media Sosial	2026-10-12	Completed           
PRJ002    	2	Q&A Draft	2026-10-22	To Do               
PRJ001    	4	Analisis Harga	2026-10-28	In Progress         
PRJ002    	3	Strategi Konten	2026-10-30	To Do               
PRJ003    	1	Peta Arsitektur Cloud	2026-11-01	To Do               
PRJ003    	2	Rencana Migrasi	2026-11-10	To Do               
\.


--
-- Data for Name: evaluasi_kinerja; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.evaluasi_kinerja (id_evaluasi, skor_kinerja, catatan_review, tanggal_evaluasi, id_anggota, id_proyek) FROM stdin;
1	85	Perkembangan konsisten, perlu lebih agresif dalam komunikasi dengan klien	2026-10-15	A001      	PRJ001    
2	92	Kinerja sangat solid, sangat direkomendasikan menjadi Consultant tetap	2026-10-16	A002      	PRJ001    
3	90	Hasil laporan rapi, ide lain bagus	2026-10-13	A003      	PRJ002    
4	88	Bisnis case mudah, delivery bagus, sedikit belum matang di presentasi	2026-10-18	A004      	PRJ001    
5	87	Analisis kebutuhan klien jelas dan terstruktur	2026-10-20	A005      	PRJ002    
\.


--
-- Data for Name: klien; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.klien (id_klien, nama_organisasi, jenis_organisasi, kontak_person, email, alamat) FROM stdin;
KLN01     	PT Kopi Riset	UMKM	Rizky (Project Manager)	rizky@kopiriset.co.id	Jl. Sudirman No. 45, Jakarta
KLN02     	Yayasan IPB Care	NPO	Siti (Program Director)	siti@ipbcare.org.id	Kampus IPB, Bogor
KLN03     	PT Digital Strategi	Social Enterprise	Budi (CTO)	budi@digitalstrat.id	Eastlink Building, SCBD
KLN04     	CV Maju Mundur Berdagang	UMKM	\N	admin@maju-mundur.id	Kawasan Industri Blekutu, Bekasi
KLN05     	Yayasan Ramah Lingkungan	NPO	Dewi (Co-Founder)	dewi@ramahlingkungan.org	Perumahan Cibubur, Jakarta
\.


--
-- Data for Name: penugasan_anggota; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.penugasan_anggota (id_anggota, id_proyek, peran) FROM stdin;
A001      	PRJ001    	Project Leader
A002      	PRJ001    	Consultant
A003      	PRJ001    	Consultant
A004      	PRJ001    	Consultant
A005      	PRJ001    	Consultant
A003      	PRJ002    	Project Leader
A004      	PRJ002    	Consultant
A005      	PRJ002    	Consultant
A001      	PRJ003    	Project Leader
A006      	PRJ003    	Consultant
A002      	PRJ004    	Project Leader
A003      	PRJ004    	Consultant
A004      	PRJ005    	Consultant
\.


--
-- Data for Name: probies; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.probies (id_anggota, batch_probation, status_lulus, id_mentor) FROM stdin;
A006      	Batch-1-2026	N	A001      
A007      	Batch-1-2026	N	A002      
A008      	Batch-2-2026	Y	A003      
A009      	Batch-2-2026	N	A003      
A010      	Batch-3-2026	N	A004      
A011      	Batch-3-2026	N	A005      
A012      	Batch-3-2026	Y	A006      
A013      	Batch-3-2026	N	A007      
\.


--
-- Data for Name: proyek; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.proyek (id_proyek, nama_proyek, tanggal_mulai, tanggal_selesai, status_proyek, id_klien) FROM stdin;
PRJ001    	Kopi Riset - Market Research	2026-10-01	2026-10-31	Active              	KLN01     
PRJ002    	Strategy IPB Care - Sustainability	2026-10-05	\N	Active              	KLN02     
PRJ003    	Digital Strategi - Cloud Migration	2026-09-01	2026-11-15	Under Review        	KLN03     
PRJ004    	Maju Mundur - Logistics System	2026-11-01	2026-12-15	Proposed            	KLN04     
PRJ005    	Ramah Lingkungan - P4S Training	2026-09-20	2026-10-10	Completed           	KLN05     
\.


--
-- Name: evaluasi_kinerja_id_evaluasi_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.evaluasi_kinerja_id_evaluasi_seq', 5, true);


--
-- Name: anggota anggota_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.anggota
    ADD CONSTRAINT anggota_email_key UNIQUE (email);


--
-- Name: anggota anggota_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.anggota
    ADD CONSTRAINT anggota_pkey PRIMARY KEY (id_anggota);


--
-- Name: anggota_tetap anggota_tetap_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.anggota_tetap
    ADD CONSTRAINT anggota_tetap_pkey PRIMARY KEY (id_anggota);


--
-- Name: deliverable deliverable_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.deliverable
    ADD CONSTRAINT deliverable_pkey PRIMARY KEY (id_proyek, id_deliverable);


--
-- Name: evaluasi_kinerja evaluasi_kinerja_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evaluasi_kinerja
    ADD CONSTRAINT evaluasi_kinerja_pkey PRIMARY KEY (id_evaluasi);


--
-- Name: klien klien_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.klien
    ADD CONSTRAINT klien_pkey PRIMARY KEY (id_klien);


--
-- Name: penugasan_anggota penugasan_anggota_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.penugasan_anggota
    ADD CONSTRAINT penugasan_anggota_pkey PRIMARY KEY (id_anggota, id_proyek);


--
-- Name: probies probies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.probies
    ADD CONSTRAINT probies_pkey PRIMARY KEY (id_anggota);


--
-- Name: proyek proyek_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proyek
    ADD CONSTRAINT proyek_pkey PRIMARY KEY (id_proyek);


--
-- Name: anggota_tetap anggota_tetap_id_anggota_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.anggota_tetap
    ADD CONSTRAINT anggota_tetap_id_anggota_fkey FOREIGN KEY (id_anggota) REFERENCES public.anggota(id_anggota) ON DELETE CASCADE;


--
-- Name: deliverable deliverable_id_proyek_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.deliverable
    ADD CONSTRAINT deliverable_id_proyek_fkey FOREIGN KEY (id_proyek) REFERENCES public.proyek(id_proyek) ON DELETE CASCADE;


--
-- Name: evaluasi_kinerja evaluasi_kinerja_id_anggota_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evaluasi_kinerja
    ADD CONSTRAINT evaluasi_kinerja_id_anggota_fkey FOREIGN KEY (id_anggota) REFERENCES public.anggota(id_anggota) ON DELETE CASCADE;


--
-- Name: evaluasi_kinerja evaluasi_kinerja_id_proyek_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evaluasi_kinerja
    ADD CONSTRAINT evaluasi_kinerja_id_proyek_fkey FOREIGN KEY (id_proyek) REFERENCES public.proyek(id_proyek) ON DELETE CASCADE;


--
-- Name: penugasan_anggota penugasan_anggota_id_anggota_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.penugasan_anggota
    ADD CONSTRAINT penugasan_anggota_id_anggota_fkey FOREIGN KEY (id_anggota) REFERENCES public.anggota(id_anggota) ON DELETE CASCADE;


--
-- Name: penugasan_anggota penugasan_anggota_id_proyek_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.penugasan_anggota
    ADD CONSTRAINT penugasan_anggota_id_proyek_fkey FOREIGN KEY (id_proyek) REFERENCES public.proyek(id_proyek) ON DELETE CASCADE;


--
-- Name: probies probies_id_anggota_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.probies
    ADD CONSTRAINT probies_id_anggota_fkey FOREIGN KEY (id_anggota) REFERENCES public.anggota(id_anggota) ON DELETE CASCADE;


--
-- Name: probies probies_id_mentor_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.probies
    ADD CONSTRAINT probies_id_mentor_fkey FOREIGN KEY (id_mentor) REFERENCES public.anggota_tetap(id_anggota) ON DELETE SET NULL;


--
-- Name: proyek proyek_id_klien_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proyek
    ADD CONSTRAINT proyek_id_klien_fkey FOREIGN KEY (id_klien) REFERENCES public.klien(id_klien) ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--



