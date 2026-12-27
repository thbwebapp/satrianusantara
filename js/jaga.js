// jaga.js - bila kode game sendiri gagal diunduh (sinyal putus saat membuka), coba lagi sendiri
(function () {
  var K = 'sn_ulang', sudah = false;
  function hitung() { try { return +sessionStorage.getItem(K) || 0; } catch (e) { return 9; } }
  function gagal() {
    if (sudah) return; sudah = true; var n = hitung(), p = document.getElementById('pesan'), t = document.getElementById('pilih'), j = document.getElementById('judul');
    if (n < 4) { try { sessionStorage.setItem(K, n + 1); } catch (e) {} if (p) p.textContent = 'Internet terputus. Mencoba lagi…'; setTimeout(function () { location.reload(); }, 1500 * (n + 1)); return; }
    if (p) p.textContent = 'Game belum berhasil dimuat. Periksa internetmu.'; if (j) j.classList.add('siap', 'galat'); if (t) { var b = document.createElement('button'); b.type = 'button'; b.className = 'utama'; b.textContent = 'Coba lagi'; b.addEventListener('click', function () { try { sessionStorage.removeItem(K); } catch (e) {} location.reload(); }); t.replaceChildren(b); }
  }
  addEventListener('error', function (e) {
    var t = e.target; if (!t || !t.tagName) return; if (t.tagName === 'SCRIPT') gagal();
    if (t.tagName === 'LINK' && t.rel === 'stylesheet') { var n = (t._n || 0) + 1; if (n > 6) return; setTimeout(function () { var l = document.createElement('link'); l.rel = 'stylesheet'; l._n = n; l.href = t.getAttribute('href').split('?')[0] + '?u=' + n; t.replaceWith(l); }, 700 * n); }
  }, true);
})();
