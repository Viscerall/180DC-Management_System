"""Bangun Dokumentasi_Fase4.pdf (dokumentasi singkat Fase 4, KOM2206).

Jalankan: python tools/make_docs_pdf.py
Output  : Fase4_Submission/Dokumentasi_Fase4.pdf (3 halaman)
"""
import os
from PIL import Image as PILImage
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (Image, KeepTogether, PageBreak, Paragraph,
                                SimpleDocTemplate, Spacer, Table, TableStyle)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "screenshots")
PDF = os.path.join(ROOT, "Dokumentasi_Fase4.pdf")

for path, name in [(r"C:/Windows/Fonts/arial.ttf", "DocFont"),
                   (r"C:/Windows/Fonts/arialbd.ttf", "DocFont-Bold")]:
    if os.path.exists(path):
        pdfmetrics.registerFont(TTFont(name, path))
FONT = "DocFont" if "DocFont" in pdfmetrics.getRegisteredFontNames() else "Helvetica"
FONT_B = "DocFont" if "DocFont-Bold" in pdfmetrics.getRegisteredFontNames() else "Helvetica"

ss = getSampleStyleSheet()
S = {
    "title": ParagraphStyle("t", parent=ss["Title"], fontName=FONT_B, fontSize=22, leading=26,
                            textColor=colors.HexColor("#153a54"), spaceAfter=4, alignment=0),
    "sub": ParagraphStyle("s", parent=ss["Normal"], fontName=FONT, fontSize=10.5, leading=15,
                          textColor=colors.HexColor("#4a6373")),
    "h1": ParagraphStyle("h1", parent=ss["Heading1"], fontName=FONT_B, fontSize=13.5, leading=17,
                         textColor=colors.HexColor("#123a55"), spaceBefore=7, spaceAfter=5),
    "body": ParagraphStyle("b", parent=ss["BodyText"], fontName=FONT, fontSize=9, leading=12.6,
                           spaceAfter=4, textColor=colors.HexColor("#263746")),
    "small": ParagraphStyle("sm", parent=ss["BodyText"], fontName=FONT, fontSize=8, leading=11,
                            textColor=colors.HexColor("#4b5b64")),
    "note": ParagraphStyle("n", parent=ss["BodyText"], fontName=FONT, fontSize=8.8, leading=12.4,
                           backColor=colors.HexColor("#e9f4f3"), borderColor=colors.HexColor("#c6e2df"),
                           borderWidth=0.5, borderPadding=6, spaceBefore=4, spaceAfter=4),
}


def P(text, style="body"):
    return Paragraph(text, S[style])


GRID = colors.HexColor("#d5e0e4")


def tabel(data, widths, head=True):
    t = Table([[P(c, "small") for c in row] for row in data], colWidths=widths, repeatRows=1 if head else 0)
    style = [("GRID", (0, 0), (-1, -1), 0.35, GRID), ("VALIGN", (0, 0), (-1, -1), "TOP"),
             ("LEFTPADDING", (0, 0), (-1, -1), 6), ("RIGHTPADDING", (0, 0), (-1, -1), 6),
             ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]
    if head:
        style += [("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#153a54")),
                  ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                  ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f5f8f9")])]
    else:
        style += [("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#eef4f6"))]
    t.setStyle(TableStyle(style))
    return t


def gambar(nama, lebar_mm, tinggi_mm, caption):
    path = os.path.join(ASSETS, nama)
    if not os.path.exists(path):
        return []
    iw, ih = PILImage.open(path).size
    skala = min(lebar_mm * mm / iw, tinggi_mm * mm / ih)
    return [Image(path, width=iw * skala, height=ih * skala), Spacer(1, 1.5 * mm), P(caption, "small")]


def gambar_dua(a, b, caption, tinggi_mm=48):
    """Dua screenshot berdampingan dengan satu caption."""
    pa, pb = os.path.join(ASSETS, a), os.path.join(ASSETS, b)
    if not (os.path.exists(pa) and os.path.exists(pb)):
        return []
    sel = []
    for pth in (pa, pb):
        iw, ih = PILImage.open(pth).size
        skala = min((84 * mm) / iw, (tinggi_mm * mm) / ih)
        sel.append(Image(pth, width=iw * skala, height=ih * skala))
    t = Table([sel], colWidths=[87 * mm, 87 * mm], hAlign="LEFT")
    t.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                           ("LEFTPADDING", (0, 0), (-1, -1), 0),
                           ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                           ("TOPPADDING", (0, 0), (-1, -1), 0),
                           ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]))
    return [t, Spacer(1, 1.5 * mm), P(caption, "small")]


def kaki(canvas, doc):
    canvas.saveState()
    w, h = A4
    canvas.setStrokeColor(colors.HexColor("#d9e3e7"))
    canvas.line(18 * mm, 14 * mm, w - 18 * mm, 14 * mm)
    canvas.setFont(FONT, 7.5)
    canvas.setFillColor(colors.HexColor("#667780"))
    canvas.drawString(18 * mm, 9 * mm, "KOM2206 Basis Data | Sistem Informasi Operasional 180DC IPB")
    canvas.drawRightString(w - 18 * mm, 9 * mm, str(doc.page))
    canvas.restoreState()


story = [P("DOKUMENTASI APLIKASI", "title"),
         P("Sistem Informasi Operasional<br/>180 Degrees Consulting IPB", "sub"),
         Spacer(1, 3.5 * mm)]
story.append(tabel([["Mata kuliah", "KOM2206 Basis Data"],
                    ["Kelompok", "5"],
                    ["Anggota", "Nizar Adi Saputra &#183; Kanaya Mutia Rasya &#183; Muhammad Dhimas Yudistira"],
                    ["Tahap", "Fase 4 &#8212; Aplikasi web CRUD"]],
                   [30 * mm, 142 * mm], head=False))
story += [Spacer(1, 3.5 * mm)]
story += gambar("dashboard.png", 174, 74, "Gambar 1. Dashboard aplikasi: indikator operasional dan navigasi modul.")
story += [P("1. Ringkasan", "h1"),
          P("Aplikasi ini membantu 180 Degrees Consulting IPB mengelola data operasional konsultasi melalui satu "
            "antarmuka web. Sistem menghubungkan klien, proyek, anggota konsultan, penugasan tim, tugas proyek "
            "(deliverable), evaluasi kinerja, dan laporan. Aplikasi dibangun dengan PHP dan PostgreSQL serta "
            "antarmuka responsif berbasis HTML/CSS.", "body"),
          P("Tujuan utamanya adalah menjaga keterhubungan data antarentitas, menyediakan operasi CRUD pada seluruh "
            "modul, dan menegakkan aturan penugasan hasil analisis serta perancangan pada fase sebelumnya.", "body")]

story += [Spacer(1, 1.0 * mm)]
story += gambar_dua("proyek_list.png", "anggota_list.png",
                    "Gambar 2. Modul proyek (kiri) dan anggota (kanan) beserta status serta kategorinya.")

story += [PageBreak(), P("2. Modul dan fungsi utama", "h1")]
story.append(tabel([["Modul", "Fungsi"],
                    ["Dashboard", "Ringkasan indikator operasional dan navigasi ke setiap modul."],
                    ["Klien", "Melihat, menambah, mengubah, dan menghapus data klien."],
                    ["Proyek", "Mengelola proyek, melihat detail, memperbarui informasi dan status proyek."],
                    ["Anggota", "CRUD data konsultan, termasuk kategori anggota tetap dan probies."],
                    ["Penugasan", "Menghubungkan anggota dengan proyek dan mengelola peran dalam tim."],
                    ["Deliverable", "Mengelola tugas proyek, status pengerjaan, tenggat, dan keterangan."],
                    ["Evaluasi", "Mencatat dan mengelola penilaian kinerja anggota pada proyek."],
                    ["Laporan", "Rekapitulasi beberapa entitas dan ekspor data ke CSV."]],
                   [30 * mm, 142 * mm]))
story += [P("3. Aturan bisnis dan relasi data", "h1"),
          P("Aturan penting yang divalidasi aplikasi:", "body"),
          P("&#8226; Penugasan baru hanya dapat dibuat untuk proyek berstatus <b>Active</b>.<br/>"
            "&#8226; Seorang konsultan tidak boleh memiliki lebih dari <b>dua proyek Active</b> sekaligus.<br/>"
            "&#8226; Penugasan duplikat ditolak; pasangan anggota&#8211;proyek bersifat unik.<br/>"
            "&#8226; Peran dalam tim dibatasi pada <b>Project Leader</b> atau <b>Consultant</b>.<br/>"
            "&#8226; Deliverable mengikuti status proyek; evaluasi hanya untuk pasangan anggota&#8211;proyek yang valid.",
            "body"),
          P("Struktur data inti mencakup tabel klien, proyek, anggota beserta subtipe anggota tetap/probies, tabel "
            "penghubung penugasan_anggota, deliverable, dan evaluasi_kinerja. Kunci utama serta relasi antartabel "
            "menjaga integritas data. Deliverable melekat pada proyek; skema basis data tidak menyimpan id anggota "
            "pada tabel deliverable.", "body")]
story += [PageBreak(), P("4. Alur penggunaan", "h1")]
story.append(tabel([["1", "Buka dashboard dan pilih modul yang diperlukan dari navigasi."],
                    ["2", "Tambahkan atau perbarui data klien, proyek, dan anggota."],
                    ["3", "Aktifkan proyek sebelum membuat penugasan anggota atau deliverable."],
                    ["4", "Daftarkan anggota pada proyek dan tentukan perannya; sistem memvalidasi batas proyek aktif."],
                    ["5", "Perbarui status dan tenggat deliverable lalu catat evaluasi kinerja proyek."],
                    ["6", "Buka halaman Laporan untuk meninjau rekap dan mengunduh CSV bila diperlukan."]],
                   [9 * mm, 163 * mm], head=False))
story += [Spacer(1, 2.5 * mm)]
story += gambar("penugasan_list.png", 170, 62, "Gambar 3. Modul penugasan: daftar anggota beserta peran pada setiap proyek.")
story += [P("5. Teknologi dan struktur aplikasi", "h1"),
          P("<b>Backend:</b> PHP 8.x. <b>Basis data:</b> PostgreSQL. <b>Antarmuka:</b> HTML, CSS, dan JavaScript "
            "ringan. Kode disusun per modul (klien/, proyek/, anggota/, penugasan/, deliverable/, evaluasi/, "
            "laporan/), dengan konfigurasi bersama di config/ dan komponen tampilan di layout/. Koneksi basis data "
            "berada di config/db.php, helper serta validasi bisnis di config/helpers.php dan config/rules.php, dan "
            "gaya visual terpusat di assets/style.css. Kredensial database hanya disediakan melalui variabel "
            "environment server, tidak disimpan di dalam source code maupun dokumen ini.", "body"),
          P("6. Cara menjalankan aplikasi", "h1"),
          P("1. Pasang XAMPP (PHP dan Apache) serta PostgreSQL.<br/>"
            "2. Buat database PostgreSQL, lalu jalankan <font name='Courier'>database_SistemInformasi180DC.sql</font> "
            "untuk menyiapkan skema dan data.<br/>"
            "3. Atur koneksi pada <font name='Courier'>config/db.php</font> melalui variabel environment DB_HOST, "
            "DB_PORT, DB_NAME, DB_USER, dan DB_PASS.<br/>"
            "4. Letakkan folder <font name='Courier'>source</font> pada direktori web server, misalnya "
            "<font name='Courier'>htdocs/180dc</font>.<br/>"
            "5. Jalankan Apache, lalu buka <font name='Courier'>http://localhost/180dc/</font>.", "body"),
          P("7. Pengujian dan catatan", "h1"),
          P("Seluruh berkas PHP telah diverifikasi dengan <font name='Courier'>php -l</font> (72 berkas lolos "
            "pemeriksaan sintaks) dan halaman modul diuji pada salinan skema produksi tanpa galat. Pemeriksaan aturan "
            "bisnis tersedia di <font name='Courier'>tests/smoke_rules.php</font>. Komentar pada source code telah "
            "dibersihkan agar kode yang dikumpulkan hanya berisi pernyataan program.", "body"),
          P("Berkas yang disertakan pada pengumpulan: source code (folder source/), dump basis data "
            "(database_SistemInformasi180DC.sql), tangkapan layar (folder screenshots/), dan dokumen ini.", "note")]

doc = SimpleDocTemplate(PDF, pagesize=A4, rightMargin=18 * mm, leftMargin=18 * mm,
                        topMargin=15 * mm, bottomMargin=20 * mm,
                        title="Dokumentasi Aplikasi - Sistem Informasi Operasional 180DC IPB",
                        author="Kelompok 5 - KOM2206 Basis Data")
doc.build(story, onFirstPage=kaki, onLaterPages=kaki)
print("PDF:", PDF, os.path.getsize(PDF), "bytes")