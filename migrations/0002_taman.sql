-- Salinan umum untuk Taman bersama. NULL berarti pemiliknya tidak menampilkan kebunnya.
ALTER TABLE kebun ADD COLUMN petak TEXT;
-- Diisi 1 oleh pengelola untuk menyembunyikan kebun yang tidak pantas, lihat tech.md.
ALTER TABLE kebun ADD COLUMN sembunyi INTEGER NOT NULL DEFAULT 0;
CREATE INDEX kebun_taman ON kebun (diubah DESC, id) WHERE petak IS NOT NULL AND sembunyi = 0;
