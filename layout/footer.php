    </div><!-- /content -->
    <footer style="padding:14px 24px;color:#94a3b8;font-size:12px;border-top:1px solid var(--border);background:#fff">
      180 Degrees Consulting IPB &middot; Sistem Informasi Operasional &middot; Proyek KOM2206 Basis Data
    </footer>
  </div>
</div>
<script>
(function () {
  var sb = document.getElementById('sidebar');
  var bd = document.getElementById('sidebar-backdrop');
  var btn = document.getElementById('btn-menu');
  function mobile() { return window.innerWidth <= 900; }
  function sync() { if (btn) btn.style.display = mobile() ? 'inline-flex' : 'none'; }
  sync(); window.addEventListener('resize', sync);
  if (btn) btn.addEventListener('click', function () { sb.classList.add('open'); bd.classList.add('open'); });
  if (bd) bd.addEventListener('click', function () { sb.classList.remove('open'); bd.classList.remove('open'); });
  document.querySelectorAll('[data-confirm]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      if (!confirm(el.getAttribute('data-confirm'))) e.preventDefault();
    });
  });
})();
</script>
</body>
</html>
