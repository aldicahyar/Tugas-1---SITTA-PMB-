// script utama SITTA
// fungsi-fungsi: utility, auth, dashboard, tracking, stok

// === FUNGSI HELPER ===

// nampilin notifikasi toast di pojok kanan atas
function showToast(message, type) {
  type = type || 'info';
  var container = document.getElementById('toastContainer');
  if (!container) return;
  var toast = document.createElement('div');
  toast.className = 'toast toast-' + type;
  toast.innerHTML = message;
  container.appendChild(toast);
  setTimeout(function() {
    toast.classList.add('hide');
    setTimeout(function() { toast.remove(); }, 300);
  }, 3000);
}

// cek format email bener apa nggak
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ubah format tanggal biar gampang dibaca
function formatDate(dateStr) {
  var months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var d = new Date(dateStr);
  return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
}

// format tanggal + jam
function formatDateTime(datetimeStr) {
  var parts = datetimeStr.split(' ');
  var date = formatDate(parts[0]);
  var time = parts[1] || '';
  return date + ', ' + time.substring(0, 5);
}

// greeting otomatis berdasarkan jam
function getGreeting() {
  var hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

// ambil tanggal hari ini
function getCurrentDateTime() {
  var days = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  var now = new Date();
  return days[now.getDay()] + ', ' + formatDate(now.toISOString().split('T')[0]);
}

// badge warna stok (hijau/kuning/merah)
function getStokBadge(stok) {
  if (stok >= 400) return '<span class="badge badge-success">' + stok + ' unit</span>';
  if (stok >= 200) return '<span class="badge badge-warning">' + stok + ' unit</span>';
  return '<span class="badge badge-danger">' + stok + ' unit</span>';
}

// badge status pengiriman
function getStatusBadge(status) {
  if (status === 'Dikirim' || status === 'Selesai') return '<span class="badge badge-success">' + status + '</span>';
  if (status === 'Dalam Perjalanan') return '<span class="badge badge-warning">' + status + '</span>';
  return '<span class="badge badge-info">' + status + '</span>';
}


// === AUTH & SESSION ===

// simpan user yg login ke session
function saveSession(user) {
  sessionStorage.setItem('currentUser', JSON.stringify(user));
}

// ambil data user yg lagi login
function getCurrentUser() {
  var data = sessionStorage.getItem('currentUser');
  return data ? JSON.parse(data) : null;
}

// tampilkan modal konfirmasi logout
function logout() {
  var modal = document.getElementById('logoutModal');
  if (modal) modal.classList.add('show');
}

// proses logout beneran
function confirmLogout() {
  sessionStorage.removeItem('currentUser');
  window.location.href = 'login.html';
}

// batal logout, tutup modal
function cancelLogout() {
  var modal = document.getElementById('logoutModal');
  if (modal) modal.classList.remove('show');
}

// cek udah login belum, kalau belum tendang ke login
function checkAuth() {
  if (!getCurrentUser()) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// isi info user di sidebar
function populateSidebar() {
  var user = getCurrentUser();
  if (!user) return;
  var nameEl = document.getElementById('sidebarUserName');
  var roleEl = document.getElementById('sidebarUserRole');
  var avatarEl = document.getElementById('userAvatar');
  if (nameEl) nameEl.textContent = user.nama;
  if (roleEl) roleEl.textContent = user.role + ' — ' + user.lokasi;
  if (avatarEl) avatarEl.textContent = user.nama.charAt(0).toUpperCase();
}

// toggle sidebar buat HP
function setupSidebarToggle() {
  var toggle = document.getElementById('menuToggle');
  var sidebar = document.getElementById('sidebar');
  if (toggle && sidebar) {
    toggle.addEventListener('click', function() {
      sidebar.classList.toggle('open');
    });
  }
}

// setup tombol logout + modal konfirmasi
function setupLogout() {
  var link = document.getElementById('logoutLink');
  if (link) {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      logout();
    });
  }
  // Setup modal buttons
  var confirmBtn = document.getElementById('confirmLogoutBtn');
  var cancelBtn = document.getElementById('cancelLogoutBtn');
  var modal = document.getElementById('logoutModal');
  if (confirmBtn) confirmBtn.addEventListener('click', confirmLogout);
  if (cancelBtn) cancelBtn.addEventListener('click', cancelLogout);
  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === modal) cancelLogout();
    });
  }
}

// klik gambar buat zoom
function setupImageZoom() {
  var overlay = document.getElementById('zoomOverlay');
  if (!overlay) return;
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('cover-thumb')) {
      var img = overlay.querySelector('img');
      img.src = e.target.src;
      img.alt = e.target.alt;
      overlay.classList.add('show');
    }
  });
  overlay.addEventListener('click', function() {
    overlay.classList.remove('show');
  });
}

// atur akses menu berdasarkan role user (RBAC)
function applyRoleAccess() {
  var user = getCurrentUser();
  if (!user) return;
  
  var navTracking = document.getElementById('navTracking');
  var navStok = document.getElementById('navStok');
  
  // admin & puslaba = semua menu
  // upbjj = dashboard + tracking aja
  // fakultas = dashboard + stok aja
  
  var path = window.location.pathname.toLowerCase();

  if (user.role === 'UPBJJ-UT') {
    if (navStok) navStok.style.display = 'none'; // Sembunyikan menu stok
    // Proteksi URL langsung (mendukung format clean URL misal: /stok atau /stok.html)
    if (path.indexOf('/stok') !== -1) {
      window.location.href = 'dashboard.html';
    }
  } else if (user.role === 'Fakultas') {
    if (navTracking) navTracking.style.display = 'none'; // Sembunyikan menu tracking
    // Proteksi URL langsung
    if (path.indexOf('/tracking') !== -1) {
      window.location.href = 'dashboard.html';
    }
  }
}

// init umum buat halaman yang pake sidebar
function initSidebarPage() {
  if (!checkAuth()) return false;
  populateSidebar();
  setupSidebarToggle();
  setupLogout();
  setupImageZoom();
  applyRoleAccess();
  return true;
}


// === HALAMAN LOGIN ===

function initLoginPage() {
  // If already logged in, redirect to dashboard
  if (getCurrentUser()) {
    window.location.href = 'dashboard.html';
    return;
  }

  var form = document.getElementById('loginForm');
  var emailInput = document.getElementById('email');
  var passwordInput = document.getElementById('password');
  var emailError = document.getElementById('emailError');
  var passwordError = document.getElementById('passwordError');
  var toggleBtn = document.getElementById('togglePassword');
  var strengthBar = document.getElementById('strengthBar');
  var forgotLink = document.getElementById('forgotPasswordLink');
  var forgotModal = document.getElementById('forgotModal');
  var closeModalBtn = document.getElementById('closeModal');
  var sendResetBtn = document.getElementById('sendResetBtn');
  var resetEmailInput = document.getElementById('resetEmail');
  var resetEmailError = document.getElementById('resetEmailError');

  // --- tampil/hilangkan error form ---
  function showError(input, errorEl, msg) {
    input.classList.add('error');
    errorEl.textContent = msg;
    errorEl.classList.add('show');
  }
  function clearError(input, errorEl) {
    input.classList.remove('error');
    errorEl.classList.remove('show');
  }

  // --- validasi email realtime ---
  emailInput.addEventListener('input', function() {
    clearError(emailInput, emailError);
  });

  // --- toggle liat password ---
  toggleBtn.addEventListener('click', function() {
    var isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    toggleBtn.textContent = isPassword ? '🙈' : '👁';
  });

  // --- indikator kekuatan password ---
  passwordInput.addEventListener('input', function() {
    clearError(passwordInput, passwordError);
    var val = passwordInput.value;
    var strength = 0;
    if (val.length >= 4) strength++;
    if (val.length >= 6) strength++;
    if (/[A-Z]/.test(val)) strength++;
    if (/[0-9]/.test(val)) strength++;
    var widths = ['0%','25%','50%','75%','100%'];
    var colors = ['transparent','var(--danger)','var(--warning)','var(--info)','var(--success)'];
    strengthBar.style.width = widths[strength];
    strengthBar.style.background = colors[strength];
  });

  // --- proses submit login ---
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var valid = true;
    var email = emailInput.value.trim();
    var password = passwordInput.value;

    // Validate email
    if (!email) {
      showError(emailInput, emailError, 'Email wajib diisi');
      valid = false;
    } else if (!validateEmail(email)) {
      showError(emailInput, emailError, 'Format email tidak valid');
      valid = false;
    }

    // Validate password
    if (!password) {
      showError(passwordInput, passwordError, 'Password wajib diisi');
      valid = false;
    } else if (password.length < 6) {
      showError(passwordInput, passwordError, 'Password minimal 6 karakter');
      valid = false;
    }

    if (!valid) {
      document.querySelector('.login-card').classList.add('shake');
      setTimeout(function() {
        document.querySelector('.login-card').classList.remove('shake');
      }, 400);
      return;
    }

    // Match credentials
    var user = null;
    for (var i = 0; i < dataPengguna.length; i++) {
      if (dataPengguna[i].email === email && dataPengguna[i].password === password) {
        user = dataPengguna[i];
        break;
      }
    }

    if (!user) {
      showError(emailInput, emailError, 'Email atau password salah');
      showError(passwordInput, passwordError, 'Email atau password salah');
      document.querySelector('.login-card').classList.add('shake');
      setTimeout(function() {
        document.querySelector('.login-card').classList.remove('shake');
      }, 400);
      showToast('❌ Login gagal. Periksa kembali email dan password Anda.', 'error');
      return;
    }

    // Login success
    saveSession(user);
    showToast('✅ Login berhasil! Mengarahkan ke dashboard...', 'success');
    setTimeout(function() {
      window.location.href = 'dashboard.html';
    }, 800);
  });

  // --- modal lupa password ---
  forgotLink.addEventListener('click', function(e) {
    e.preventDefault();
    forgotModal.classList.add('show');
  });
  closeModalBtn.addEventListener('click', function() {
    forgotModal.classList.remove('show');
  });
  forgotModal.addEventListener('click', function(e) {
    if (e.target === forgotModal) forgotModal.classList.remove('show');
  });
  sendResetBtn.addEventListener('click', function() {
    var resetEmail = resetEmailInput.value.trim();
    if (!resetEmail || !validateEmail(resetEmail)) {
      resetEmailError.textContent = 'Masukkan email yang valid';
      resetEmailError.classList.add('show');
      return;
    }
    var found = false;
    for (var i = 0; i < dataPengguna.length; i++) {
      if (dataPengguna[i].email === resetEmail) { found = true; break; }
    }
    forgotModal.classList.remove('show');
    if (found) {
      showToast('📧 Link reset password telah dikirim ke ' + resetEmail, 'success');
    } else {
      showToast('⚠️ Email tidak terdaftar dalam sistem.', 'warning');
    }
    resetEmailInput.value = '';
    resetEmailError.classList.remove('show');
  });

  // --- modal daftar akun baru ---
  var registerLink = document.getElementById('registerLink');
  var registerModal = document.getElementById('registerModal');
  var closeRegisterBtn = document.getElementById('closeRegisterModal');
  var submitRegisterBtn = document.getElementById('submitRegisterBtn');

  registerLink.addEventListener('click', function(e) {
    e.preventDefault();
    registerModal.classList.add('show');
  });
  closeRegisterBtn.addEventListener('click', function() {
    registerModal.classList.remove('show');
    clearRegisterForm();
  });
  registerModal.addEventListener('click', function(e) {
    if (e.target === registerModal) {
      registerModal.classList.remove('show');
      clearRegisterForm();
    }
  });

  function clearRegisterForm() {
    document.getElementById('regNama').value = '';
    document.getElementById('regEmail').value = '';
    document.getElementById('regPassword').value = '';
    document.getElementById('regPasswordConfirm').value = '';
    var errEls = registerModal.querySelectorAll('.form-error');
    for (var i = 0; i < errEls.length; i++) errEls[i].classList.remove('show');
    var inputs = registerModal.querySelectorAll('.form-control');
    for (var j = 0; j < inputs.length; j++) inputs[j].classList.remove('error');
  }

  submitRegisterBtn.addEventListener('click', function() {
    var nama = document.getElementById('regNama').value.trim();
    var email = document.getElementById('regEmail').value.trim();
    var pw = document.getElementById('regPassword').value;
    var pwConfirm = document.getElementById('regPasswordConfirm').value;
    var valid = true;

    // validasi nama
    if (!nama) {
      showError(document.getElementById('regNama'), document.getElementById('regNamaError'), 'Nama wajib diisi');
      valid = false;
    } else { clearError(document.getElementById('regNama'), document.getElementById('regNamaError')); }

    // validasi email
    if (!email) {
      showError(document.getElementById('regEmail'), document.getElementById('regEmailError'), 'Email wajib diisi');
      valid = false;
    } else if (!validateEmail(email)) {
      showError(document.getElementById('regEmail'), document.getElementById('regEmailError'), 'Format email tidak valid');
      valid = false;
    } else {
      // cek email udah terdaftar belum
      var exists = false;
      for (var i = 0; i < dataPengguna.length; i++) {
        if (dataPengguna[i].email === email) { exists = true; break; }
      }
      if (exists) {
        showError(document.getElementById('regEmail'), document.getElementById('regEmailError'), 'Email sudah terdaftar');
        valid = false;
      } else { clearError(document.getElementById('regEmail'), document.getElementById('regEmailError')); }
    }

    // validasi password
    if (!pw) {
      showError(document.getElementById('regPassword'), document.getElementById('regPasswordError'), 'Password wajib diisi');
      valid = false;
    } else if (pw.length < 6) {
      showError(document.getElementById('regPassword'), document.getElementById('regPasswordError'), 'Password minimal 6 karakter');
      valid = false;
    } else { clearError(document.getElementById('regPassword'), document.getElementById('regPasswordError')); }

    // validasi konfirmasi password
    if (!pwConfirm) {
      showError(document.getElementById('regPasswordConfirm'), document.getElementById('regPasswordConfirmError'), 'Konfirmasi password wajib diisi');
      valid = false;
    } else if (pw !== pwConfirm) {
      showError(document.getElementById('regPasswordConfirm'), document.getElementById('regPasswordConfirmError'), 'Password tidak cocok');
      valid = false;
    } else { clearError(document.getElementById('regPasswordConfirm'), document.getElementById('regPasswordConfirmError')); }

    if (!valid) return;

    // simulasi pendaftaran berhasil
    var newUser = {
      id: dataPengguna.length + 1,
      nama: nama,
      email: email,
      password: pw,
      role: 'UPBJJ-UT',
      lokasi: 'UPBJJ Baru'
    };
    dataPengguna.push(newUser);
    registerModal.classList.remove('show');
    clearRegisterForm();
    showToast('✅ Pendaftaran berhasil! Silakan login dengan akun baru Anda.', 'success');
  });
}


// === HALAMAN DASHBOARD ===
// TODO: nanti tambahin fitur export data ke Excel

function initDashboardPage() {
  if (!initSidebarPage()) return;

  var user = getCurrentUser();
  var greetingEl = document.getElementById('greetingText');
  var dateTimeEl = document.getElementById('dateTimeText');

  // greeting
  greetingEl.textContent = getGreeting() + ', ' + user.nama + '!';
  dateTimeEl.textContent = getCurrentDateTime();

  // hitung statistik dari data
  document.getElementById('statTotalBA').textContent = dataBahanAjar.length;
  var totalStok = 0;
  for (var i = 0; i < dataBahanAjar.length; i++) totalStok += dataBahanAjar[i].stok;
  document.getElementById('statTotalStok').textContent = totalStok.toLocaleString('id-ID');

  var lokasiSet = {};
  for (var j = 0; j < dataBahanAjar.length; j++) lokasiSet[dataBahanAjar[j].kodeLokasi] = true;
  document.getElementById('statLokasi').textContent = Object.keys(lokasiSet).length;

  document.getElementById('statPengiriman').textContent = Object.keys(dataTracking).length;

  // render kartu bahan ajar
  renderBahanAjarCards(dataBahanAjar);

  // fitur search/filter
  var searchInput = document.getElementById('searchBA');
  searchInput.addEventListener('input', function() {
    var query = searchInput.value.toLowerCase().trim();
    var filtered = dataBahanAjar.filter(function(item) {
      return item.namaBarang.toLowerCase().indexOf(query) !== -1 ||
             item.kodeBarang.toLowerCase().indexOf(query) !== -1 ||
             item.kodeLokasi.toLowerCase().indexOf(query) !== -1;
    });
    renderBahanAjarCards(filtered);
    document.getElementById('emptyBA').style.display = filtered.length === 0 ? 'block' : 'none';
  });
}

// render kartu bahan ajar ke grid
function renderBahanAjarCards(items) {
  var grid = document.getElementById('bahanAjarGrid');
  grid.innerHTML = '';
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var card = document.createElement('div');
    card.className = 'card fade-in-up';
    card.style.animationDelay = (i * 0.08) + 's';
    card.innerHTML =
      '<div class="card-img"><img src="' + item.cover + '" alt="Cover ' + item.namaBarang + '" loading="lazy"></div>' +
      '<div class="card-title">' + item.namaBarang + '</div>' +
      '<div class="card-subtitle">' + item.kodeBarang + ' — Edisi ' + item.edisi + '</div>' +
      '<div class="card-meta">' +
        getStokBadge(item.stok) +
        '<span class="badge badge-primary">' + item.jenisBarang + '</span>' +
      '</div>';
    grid.appendChild(card);
  }
}


// === HALAMAN TRACKING ===

function initTrackingPage() {
  if (!initSidebarPage()) return;

  var form = document.getElementById('trackingForm');
  var input = document.getElementById('nomorDO');
  var errorEl = document.getElementById('trackingError');
  var resultEl = document.getElementById('trackingResult');
  var emptyEl = document.getElementById('trackingEmpty');

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var nomor = input.value.trim();
    errorEl.classList.remove('show');

    if (!nomor) {
      errorEl.textContent = 'Masukkan nomor DO/Billing';
      errorEl.classList.add('show');
      return;
    }

    var data = dataTracking[nomor];
    if (!data) {
      errorEl.textContent = 'Data pengiriman dengan nomor "' + nomor + '" tidak ditemukan.';
      errorEl.classList.add('show');
      resultEl.style.display = 'none';
      emptyEl.style.display = 'block';
      emptyEl.querySelector('h3').textContent = 'Tidak Ditemukan';
      emptyEl.querySelector('p').textContent = 'Nomor DO/Billing "' + nomor + '" tidak ada dalam sistem.';
      showToast('❌ Data tidak ditemukan', 'error');
      return;
    }

    // Show result
    emptyEl.style.display = 'none';
    resultEl.style.display = 'block';
    renderTrackingDetail(data);
    renderTimeline(data.perjalanan);
    showToast('✅ Data pengiriman ditemukan', 'success');
  });

  // shortcut enter buat cari
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      form.dispatchEvent(new Event('submit'));
    }
  });
}

// render detail info tracking
function renderTrackingDetail(data) {
  // Replace status badge (use container to avoid outerHTML re-ID issue)
  var badgeContainer = document.getElementById('statusBadgeContainer');
  if (badgeContainer) badgeContainer.innerHTML = getStatusBadge(data.status);

  var grid = document.getElementById('detailGrid');
  var items = [
    { label: 'Nomor DO', value: data.nomorDO },
    { label: 'Nama Penerima', value: data.nama },
    { label: 'Ekspedisi', value: data.ekspedisi },
    { label: 'Tanggal Kirim', value: formatDate(data.tanggalKirim) },
    { label: 'Kode Paket', value: data.paket },
    { label: 'Total Pembayaran', value: data.total }
  ];

  grid.innerHTML = '';
  for (var i = 0; i < items.length; i++) {
    var div = document.createElement('div');
    div.className = 'detail-item';
    div.innerHTML = '<div class="label">' + items[i].label + '</div><div class="value">' + items[i].value + '</div>';
    grid.appendChild(div);
  }
}

// render timeline perjalanan paket
function renderTimeline(perjalanan) {
  var timeline = document.getElementById('timeline');
  timeline.innerHTML = '';
  for (var i = 0; i < perjalanan.length; i++) {
    var item = document.createElement('div');
    item.className = 'timeline-item';
    if (i < perjalanan.length - 1) item.classList.add('completed');
    item.style.animationDelay = (i * 0.12) + 's';
    item.innerHTML =
      '<div class="timeline-dot"></div>' +
      '<div class="timeline-time">' + formatDateTime(perjalanan[i].waktu) + '</div>' +
      '<div class="timeline-desc">' + perjalanan[i].keterangan + '</div>';
    timeline.appendChild(item);
  }
}


// === HALAMAN STOK ===

var stokSortState = { column: null, asc: true };

function initStokPage() {
  if (!initSidebarPage()) return;

  // muat data stok tambahan dari session (biar nggak hilang pas pindah halaman)
  loadSavedStok();

  // render tabel awal
  renderStokTable(dataBahanAjar);

  // search/filter stok
  var searchInput = document.getElementById('searchStok');
  searchInput.addEventListener('input', function() {
    var query = searchInput.value.toLowerCase().trim();
    var filtered = dataBahanAjar.filter(function(item) {
      return item.namaBarang.toLowerCase().indexOf(query) !== -1 ||
             item.kodeBarang.toLowerCase().indexOf(query) !== -1 ||
             item.kodeLokasi.toLowerCase().indexOf(query) !== -1 ||
             item.jenisBarang.toLowerCase().indexOf(query) !== -1;
    });
    renderStokTable(filtered);
    document.getElementById('stokEmpty').style.display = filtered.length === 0 ? 'block' : 'none';
    document.querySelector('.table-wrapper').style.display = filtered.length === 0 ? 'none' : '';
  });

  // klik header kolom buat sorting
  var headers = document.querySelectorAll('#stokTable th[data-sort]');
  for (var i = 0; i < headers.length; i++) {
    headers[i].addEventListener('click', handleColumnSort);
  }

  // tombol cetak
  var printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', function() {
      window.print();
    });
  }

  // --- modal tambah stok baru ---
  var addStokBtn = document.getElementById('addStokBtn');
  var addStokModal = document.getElementById('addStokModal');
  var cancelAddStok = document.getElementById('cancelAddStok');
  var submitAddStok = document.getElementById('submitAddStok');

  function showFieldError(inputId, errorId, msg) {
    var input = document.getElementById(inputId);
    var err = document.getElementById(errorId);
    input.classList.add('error');
    err.textContent = msg;
    err.classList.add('show');
  }
  function clearFieldError(inputId, errorId) {
    var input = document.getElementById(inputId);
    var err = document.getElementById(errorId);
    input.classList.remove('error');
    err.classList.remove('show');
  }
  function clearAddStokForm() {
    var ids = ['inputKodeLokasi','inputKodeBarang','inputNamaBarang','inputEdisi','inputStok'];
    for (var i = 0; i < ids.length; i++) document.getElementById(ids[i]).value = '';
    document.getElementById('inputJenisBarang').selectedIndex = 0;
    var errEls = addStokModal.querySelectorAll('.form-error');
    for (var j = 0; j < errEls.length; j++) errEls[j].classList.remove('show');
    var inputs = addStokModal.querySelectorAll('.form-control');
    for (var k = 0; k < inputs.length; k++) inputs[k].classList.remove('error');
  }

  addStokBtn.addEventListener('click', function() {
    addStokModal.classList.add('show');
  });
  cancelAddStok.addEventListener('click', function() {
    addStokModal.classList.remove('show');
    clearAddStokForm();
  });
  addStokModal.addEventListener('click', function(e) {
    if (e.target === addStokModal) {
      addStokModal.classList.remove('show');
      clearAddStokForm();
    }
  });

  submitAddStok.addEventListener('click', function() {
    var kodeLokasi = document.getElementById('inputKodeLokasi').value.trim();
    var kodeBarang = document.getElementById('inputKodeBarang').value.trim();
    var namaBarang = document.getElementById('inputNamaBarang').value.trim();
    var jenisBarang = document.getElementById('inputJenisBarang').value;
    var edisi = document.getElementById('inputEdisi').value.trim();
    var stok = document.getElementById('inputStok').value.trim();
    var valid = true;

    // validasi semua field
    if (!kodeLokasi) { showFieldError('inputKodeLokasi','errKodeLokasi','Kode lokasi wajib diisi'); valid = false; }
    else { clearFieldError('inputKodeLokasi','errKodeLokasi'); }

    if (!kodeBarang) { showFieldError('inputKodeBarang','errKodeBarang','Kode barang wajib diisi'); valid = false; }
    else { clearFieldError('inputKodeBarang','errKodeBarang'); }

    if (!namaBarang) { showFieldError('inputNamaBarang','errNamaBarang','Nama barang wajib diisi'); valid = false; }
    else { clearFieldError('inputNamaBarang','errNamaBarang'); }

    if (!edisi || parseInt(edisi) < 1) { showFieldError('inputEdisi','errEdisi','Edisi wajib diisi'); valid = false; }
    else { clearFieldError('inputEdisi','errEdisi'); }

    if (!stok || parseInt(stok) < 0) { showFieldError('inputStok','errStok','Stok wajib diisi'); valid = false; }
    else { clearFieldError('inputStok','errStok'); }

    if (!valid) return;

    // tambahin data baru ke array
    var newItem = {
      kodeLokasi: kodeLokasi,
      kodeBarang: kodeBarang,
      namaBarang: namaBarang,
      jenisBarang: jenisBarang,
      edisi: edisi,
      stok: parseInt(stok),
      cover: '',
      _isNew: true
    };
    dataBahanAjar.push(newItem);

    // simpan ke session biar nggak hilang pas pindah halaman
    saveStokToSession(newItem);

    // render ulang tabel
    renderStokTable(dataBahanAjar);

    // tutup modal dan reset form
    addStokModal.classList.remove('show');
    clearAddStokForm();
    showToast('✅ Bahan ajar "' + namaBarang + '" berhasil ditambahkan!', 'success');
  });
}

// simpan stok baru ke sessionStorage
function saveStokToSession(item) {
  var saved = sessionStorage.getItem('addedStok');
  var list = saved ? JSON.parse(saved) : [];
  list.push(item);
  sessionStorage.setItem('addedStok', JSON.stringify(list));
}

// muat stok yang udah pernah ditambahkan dari session
function loadSavedStok() {
  var saved = sessionStorage.getItem('addedStok');
  if (!saved) return;
  var list = JSON.parse(saved);
  for (var i = 0; i < list.length; i++) {
    // cek supaya nggak duplikat kalau udah ada
    var exists = false;
    for (var j = 0; j < dataBahanAjar.length; j++) {
      if (dataBahanAjar[j].kodeBarang === list[i].kodeBarang && dataBahanAjar[j].kodeLokasi === list[i].kodeLokasi) {
        exists = true;
        break;
      }
    }
    if (!exists) {
      list[i]._isNew = true;
      dataBahanAjar.push(list[i]);
    }
  }
}

// handle klik sorting kolom
function handleColumnSort(e) {
  var th = e.currentTarget;
  var column = th.getAttribute('data-sort');
  if (column === 'no') return;

  if (stokSortState.column === column) {
    stokSortState.asc = !stokSortState.asc;
  } else {
    stokSortState.column = column;
    stokSortState.asc = true;
  }

  // update tampilan header yg aktif
  var allTh = document.querySelectorAll('#stokTable th');
  for (var i = 0; i < allTh.length; i++) {
    allTh[i].classList.remove('sorted');
    var icon = allTh[i].querySelector('.sort-icon');
    if (icon) icon.textContent = '▲';
  }
  th.classList.add('sorted');
  var sortIcon = th.querySelector('.sort-icon');
  if (sortIcon) sortIcon.textContent = stokSortState.asc ? '▲' : '▼';

  // urutkan data
  var sorted = dataBahanAjar.slice().sort(function(a, b) {
    var valA = a[column];
    var valB = b[column];
    if (typeof valA === 'number') {
      return stokSortState.asc ? valA - valB : valB - valA;
    }
    valA = String(valA).toLowerCase();
    valB = String(valB).toLowerCase();
    if (valA < valB) return stokSortState.asc ? -1 : 1;
    if (valA > valB) return stokSortState.asc ? 1 : -1;
    return 0;
  });

  // kalau lagi ada search, filter juga
  var searchVal = document.getElementById('searchStok').value.toLowerCase().trim();
  if (searchVal) {
    sorted = sorted.filter(function(item) {
      return item.namaBarang.toLowerCase().indexOf(searchVal) !== -1 ||
             item.kodeBarang.toLowerCase().indexOf(searchVal) !== -1 ||
             item.kodeLokasi.toLowerCase().indexOf(searchVal) !== -1 ||
             item.jenisBarang.toLowerCase().indexOf(searchVal) !== -1;
    });
  }

  renderStokTable(sorted);
}

// render isi tabel stok
function renderStokTable(items) {
  var tbody = document.getElementById('stokTableBody');
  var countEl = document.getElementById('rowCount');
  tbody.innerHTML = '';
  countEl.textContent = items.length;

  // cek apakah ada item baru biar tau perlu kolom aksi apa nggak
  var hasNewItems = false;
  for (var k = 0; k < items.length; k++) {
    if (items[k]._isNew) { hasNewItems = true; break; }
  }

  // tampilkan/sembunyikan header Aksi
  var aksiHeader = document.getElementById('aksiHeader');
  if (aksiHeader) aksiHeader.style.display = hasNewItems ? '' : 'none';

  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var tr = document.createElement('tr');
    var aksiTd = '';
    if (hasNewItems) {
      if (item._isNew) {
        aksiTd = '<td><button class="btn-delete" data-kode="' + item.kodeBarang + '" data-lokasi="' + item.kodeLokasi + '" title="Hapus">🗑</button></td>';
      } else {
        aksiTd = '<td></td>';
      }
    }
    tr.innerHTML =
      '<td>' + (i + 1) + '</td>' +
      '<td><code>' + item.kodeLokasi + '</code></td>' +
      '<td><code>' + item.kodeBarang + '</code></td>' +
      '<td><strong>' + item.namaBarang + '</strong></td>' +
      '<td><span class="badge badge-primary">' + item.jenisBarang + '</span></td>' +
      '<td>Edisi ' + item.edisi + '</td>' +
      '<td>' + getStokBadge(item.stok) + '</td>' +
      '<td>' + (item.cover ? '<img class="cover-thumb" src="' + item.cover + '" alt="' + item.namaBarang + '" loading="lazy">' : '<span class="text-muted">—</span>') + '</td>' +
      aksiTd;
    tbody.appendChild(tr);
  }

  // pasang event listener buat tombol hapus
  var deleteButtons = tbody.querySelectorAll('.btn-delete');
  for (var j = 0; j < deleteButtons.length; j++) {
    deleteButtons[j].addEventListener('click', handleDeleteStok);
  }
}

// handle hapus item stok
function handleDeleteStok(e) {
  var btn = e.currentTarget;
  var kode = btn.getAttribute('data-kode');
  var lokasi = btn.getAttribute('data-lokasi');

  // cari nama barang buat konfirmasi
  var namaBarang = '';
  for (var i = 0; i < dataBahanAjar.length; i++) {
    if (dataBahanAjar[i].kodeBarang === kode && dataBahanAjar[i].kodeLokasi === lokasi) {
      namaBarang = dataBahanAjar[i].namaBarang;
      break;
    }
  }

  if (!confirm('Hapus bahan ajar "' + namaBarang + '" dari daftar?')) return;

  // hapus dari array dataBahanAjar
  for (var j = dataBahanAjar.length - 1; j >= 0; j--) {
    if (dataBahanAjar[j].kodeBarang === kode && dataBahanAjar[j].kodeLokasi === lokasi && dataBahanAjar[j]._isNew) {
      dataBahanAjar.splice(j, 1);
      break;
    }
  }

  // hapus dari sessionStorage
  var saved = sessionStorage.getItem('addedStok');
  if (saved) {
    var list = JSON.parse(saved);
    for (var k = list.length - 1; k >= 0; k--) {
      if (list[k].kodeBarang === kode && list[k].kodeLokasi === lokasi) {
        list.splice(k, 1);
        break;
      }
    }
    if (list.length > 0) {
      sessionStorage.setItem('addedStok', JSON.stringify(list));
    } else {
      sessionStorage.removeItem('addedStok');
    }
  }

  // render ulang tabel
  renderStokTable(dataBahanAjar);
  showToast('🗑 Bahan ajar "' + namaBarang + '" berhasil dihapus.', 'warning');
}
