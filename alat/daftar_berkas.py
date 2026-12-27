# daftar_berkas.py - tulis data/berkas.json (jalur dan ukuran semua model, gambar, data, huruf) untuk halaman periksa.html. Jalankan sebelum setiap rilis.
import os, json; R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/..'); L = []
for d in ('model', 'gambar', 'data', 'font', 'js', 'lib', 'css'):
    for a, _, F in os.walk(os.path.join(R, d)):
        for f in sorted(F):
            p = os.path.relpath(os.path.join(a, f), R)
            if p != 'data/berkas.json' and not f.endswith(('.txt', '.md', '.gz')): L.append([p, os.path.getsize(os.path.join(R, p))])
json.dump(sorted(L), open(R + '/data/berkas.json', 'w'), separators=(',', ':')); print(len(L), 'berkas', sum(x[1] for x in L) // 1024, 'KB')
