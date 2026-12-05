-- Seed data for local development (supabase db reset)
-- Run after migrations: `supabase db reset` will apply this

-- Clear existing data (in correct FK order)
TRUNCATE TABLE public.evaluasi_kinerja RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.deliverable RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.penugasan_anggota RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.probies RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.anggota_tetap RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.anggota RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.proyek RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.klien RESTART IDENTITY CASCADE;

-- Reset sequences
SELECT setval('public.evaluasi_kinerja_id_evaluasi_seq', 1, false);
SELECT setval('public.anggota_id_seq', 1, false);
SELECT setval('public.proyek_id_seq', 1, false);
SELECT setval('public.klien_id_seq', 1, false);

-- Insert Klien
INSERT INTO public.klien (id_klien, nama_organisasi, jenis_organisasi, kontak_person, email, alamat) VALUES
('KLN01', 'PT Kopi Riset', 'UMKM', 'Rizky (Project Manager)', 'rizky@kopiriset.co.id', 'Jl. Sudirman No. 45, Jakarta'),
('KLN02', 'Yayasan IPB Care', 'NPO', 'Siti (Program Director)', 'siti@ipbcare.org.id', 'Kampus IPB, Bogor'),
('KLN03', 'PT Digital Strategi', 'Social Enterprise', 'Budi (CTO)', 'budi@digitalstrat.id', 'Eastlink Building, SCBD'),
('KLN04', 'CV Maju Mundur Berdagang', 'UMKM', NULL, 'admin@maju-mundur.id', 'Kawasan Industri Blekutu, Bekasi'),
('KLN05', 'Yayasan Ramah Lingkungan', 'NPO', 'Dewi (Co-Founder)', 'dewi@ramahlingkungan.org', 'Perumahan Cibubur, Jakarta');

-- Insert Anggota
INSERT INTO public.anggota (id_anggota, nama, email, no_hp, tanggal_bergabung) VALUES
('A001', 'Nizar Adi Saputra', 'nizar@visceralll.com', '+62 812 3456 7890', '2026-11-16'),
('A002', 'Kanaya Mutia Rasya', 'kanaya@ipb.ac.id', '+62 813 9876 5432', '2026-11-16'),
('A003', 'Muhammad Dhimas Yudistira', 'dhimas@techward.id', '+62 815 1111 2222', '2026-11-16'),
('A004', 'Dina Putri', 'dina@akademik.sinau.id', '+62 817 3333 4444', '2026-11-16'),
('A005', 'Ardi Pratama', 'ardi@startup.cc', '+62 819 5555 6666', '2026-11-16'),
('A006', 'Rani Puspita', 'rani@ipb.ac.id', '+62 811 1000 0006', '2026-11-16'),
('A007', 'Fajar Nugraha', 'fajar@ipb.ac.id', '+62 811 1000 0007', '2026-11-16'),
('A008', 'Salsa Putri', 'salsa@ipb.ac.id', '+62 811 1000 0008', '2026-11-16'),
('A009', 'Rizal Akbar', 'rizal@ipb.ac.id', '+62 811 1000 0009', '2026-11-16'),
('A010', 'Nadia Permata', 'nadia@ipb.ac.id', '+62 811 1000 0010', '2026-11-16'),
('A011', 'Raka Firmansyah', 'raka@ipb.ac.id', '+62 811 1000 0011', '2026-11-16'),
('A012', 'Maya Safitri', 'maya@ipb.ac.id', '+62 811 1000 0012', '2026-11-16'),
('A013', 'Ilham Prakoso', 'ilham@ipb.ac.id', '+62 811 1000 0013', '2026-11-16'),
('A014', 'Alya Rahma', 'alya@ipb.ac.id', '+62 811 1000 0014', '2026-11-16'),
('A015', 'Bagas Wijaya', 'bagas@ipb.ac.id', '+62 811 1000 0015', '2026-11-16');

-- Insert Anggota Tetap
INSERT INTO public.anggota_tetap (id_anggota, jabatan_functional, tingkat_keahlian) VALUES
('A001', 'Senior Consultant', 'Expert'),
('A002', 'Project Leader', 'Senior'),
('A003', 'Director', 'Lead'),
('A004', 'Consultant', 'Mid'),
('A005', 'Consultant', 'Mid'),
('A006', 'Consultant', 'Junior'),
('A007', 'Consultant', 'Junior');

-- Insert Probies
INSERT INTO public.probies (id_anggota, batch_probation, status_lulus, id_mentor) VALUES
('A006', 'Batch-1-2026', 'N', 'A001'),
('A007', 'Batch-1-2026', 'N', 'A002'),
('A008', 'Batch-2-2026', 'Y', 'A003'),
('A009', 'Batch-2-2026', 'N', 'A003'),
('A010', 'Batch-3-2026', 'N', 'A004'),
('A011', 'Batch-3-2026', 'N', 'A005'),
('A012', 'Batch-3-2026', 'Y', 'A006'),
('A013', 'Batch-3-2026', 'N', 'A007');

-- Insert Proyek
INSERT INTO public.proyek (id_proyek, nama_proyek, tanggal_mulai, tanggal_selesai, status_proyek, id_klien) VALUES
('PRJ001', 'Kopi Riset - Market Research', '2026-10-01', '2026-10-31', 'Active', 'KLN01'),
('PRJ002', 'Strategy IPB Care - Sustainability', '2026-10-05', NULL, 'Active', 'KLN02'),
('PRJ003', 'Digital Strategi - Cloud Migration', '2026-09-01', '2026-11-15', 'Under Review', 'KLN03'),
('PRJ004', 'Maju Mundur - Logistics System', '2026-11-01', '2026-12-15', 'Proposed', 'KLN04'),
('PRJ005', 'Ramah Lingkungan - P4S Training', '2026-09-20', '2026-10-10', 'Completed', 'KLN05');

-- Insert Deliverable
INSERT INTO public.deliverable (id_proyek, id_deliverable, nama_tugas, tenggat_waktu, status_tugas) VALUES
('PRJ001', 1, 'Riset Kompetitor', '2026-10-10', 'Completed'),
('PRJ001', 2, 'Survei Konsumen', '2026-10-20', 'In Progress'),
('PRJ001', 3, 'Template Laporan', '2026-10-25', 'To Do'),
('PRJ002', 1, 'Audit Media Sosial', '2026-10-12', 'Completed'),
('PRJ002', 2, 'Q&A Draft', '2026-10-22', 'To Do'),
('PRJ001', 4, 'Analisis Harga', '2026-10-28', 'In Progress'),
('PRJ002', 3, 'Strategi Konten', '2026-10-30', 'To Do'),
('PRJ003', 1, 'Peta Arsitektur Cloud', '2026-11-01', 'To Do'),
('PRJ003', 2, 'Rencana Migrasi', '2026-11-10', 'To Do');

-- Insert Penugasan Anggota
INSERT INTO public.penugasan_anggota (id_anggota, id_proyek, peran) VALUES
('A001', 'PRJ001', 'Project Leader'),
('A002', 'PRJ001', 'Consultant'),
('A003', 'PRJ001', 'Consultant'),
('A004', 'PRJ001', 'Consultant'),
('A005', 'PRJ001', 'Consultant'),
('A003', 'PRJ002', 'Project Leader'),
('A004', 'PRJ002', 'Consultant'),
('A005', 'PRJ002', 'Consultant'),
('A001', 'PRJ003', 'Project Leader'),
('A006', 'PRJ003', 'Consultant'),
('A002', 'PRJ004', 'Project Leader'),
('A003', 'PRJ004', 'Consultant'),
('A004', 'PRJ005', 'Consultant');

-- Insert Evaluasi Kinerja
INSERT INTO public.evaluasi_kinerja (id_evaluasi, skor_kinerja, catatan_review, tanggal_evaluasi, id_anggota, id_proyek) VALUES
(1, 85, 'Perkembangan konsisten, perlu lebih agresif dalam komunikasi dengan klien', '2026-10-15', 'A001', 'PRJ001'),
(2, 92, 'Kinerja sangat solid, sangat direkomendasikan menjadi Consultant tetap', '2026-10-16', 'A002', 'PRJ001'),
(3, 90, 'Hasil laporan rapi, ide lain bagus', '2026-10-13', 'A003', 'PRJ002'),
(4, 88, 'Bisnis case mudah, delivery bagus, sedikit belum matang di presentasi', '2026-10-18', 'A004', 'PRJ001'),
(5, 87, 'Analisis kebutuhan klien jelas dan terstruktur', '2026-10-20', 'A005', 'PRJ002');