// script.js - Kalkulator promo distributor dengan fitur KERANJANG (bisa campur AQUA + VIT + MIZONE)

document.addEventListener('DOMContentLoaded', () => {
  // DOM elements
  const outletInput = document.getElementById('outletName');
  const qtyInput = document.getElementById('qtyBox');
  const hitungBtn = document.getElementById('hitungBtn');
  const resultRowContainer = document.getElementById('resultRow');
  const warningDiv = document.getElementById('warningMessage');
  const selectedPromoHidden = document.getElementById('selectedPromo');
  
  // Elemen keranjang
  const cartListContainer = document.getElementById('cartListContainer');
  const cartTotalElement = document.getElementById('cartTotal');
  const btnTambahKeranjang = document.getElementById('btnTambahKeranjang');
  const btnResetKeranjang = document.getElementById('btnResetKeranjang');
  const emptyCartMsg = document.getElementById('emptyCartMsg');
  
  // Data keranjang (array of items)
  let cartItems = [];
  
  // Ambil semua card promo
  const promoCards = document.querySelectorAll('.promo-card');
  let currentPromo = 'aqua';   // default
  
  // --- Fungsi untuk mengupdate aktif card ---
  function setActivePromo(promoValue) {
    currentPromo = promoValue;
    selectedPromoHidden.value = promoValue;
    promoCards.forEach(card => {
      const cardValue = card.getAttribute('data-promo');
      if (cardValue === promoValue) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });
  }
  
  // event listener untuk card
  promoCards.forEach(card => {
    card.addEventListener('click', () => {
      const promoVal = card.getAttribute('data-promo');
      setActivePromo(promoVal);
    });
  });
  
  // Fungsi format Rupiah
  function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(angka);
  }
  
  // Fungsi menghitung diskon berdasarkan promo dan jumlah box (tanpa modifikasi qty asli, tapi return info over limit)
  function hitungDiskon(promo, qty) {
    let diskonPerBox = 0;
    let maxBox = Infinity;
    let isOverLimit = false;
    let actualQty = qty;
    let warningMsg = '';
    
    if (isNaN(qty) || qty < 0) {
      return { diskonPerBox: 0, total: 0, valid: false, warning: 'Jumlah box tidak valid', qtyUsed: 0 };
    }
    if (qty === 0) {
      return { diskonPerBox: 0, total: 0, valid: true, warning: '', qtyUsed: 0 };
    }
    
    switch(promo) {
      case 'aqua':
        maxBox = 500;
        if (qty > maxBox) {
          isOverLimit = true;
          warningMsg = `⚠️ AQUA MIX maksimal 500 box/outlet. Kelebihan ${qty - maxBox} box tidak dihitung.`;
          actualQty = maxBox;
        }
        if (actualQty >= 2 && actualQty <= 5) {
          diskonPerBox = 1000;
        } else if (actualQty >= 6) {
          diskonPerBox = 2000;
        } else if (actualQty < 2 && actualQty > 0) {
          diskonPerBox = 0;
          if (!warningMsg) warningMsg = `⚠️ AQUA MIX minimal 2 box untuk diskon. (${actualQty} box = Rp0)`;
        }
        break;
      case 'vit':
        maxBox = 80;
        if (qty > maxBox) {
          isOverLimit = true;
          warningMsg = `⚠️ VIT maksimal 80 box/outlet. Kelebihan ${qty - maxBox} box tidak dihitung.`;
          actualQty = maxBox;
        }
        if (actualQty >= 1) {
          diskonPerBox = 1500;
        }
        break;
      case 'mizone':
        maxBox = 10;
        if (qty > maxBox) {
          isOverLimit = true;
          warningMsg = `⚠️ MIZONE maksimal 10 box/outlet. Kelebihan ${qty - maxBox} box tidak dihitung.`;
          actualQty = maxBox;
        }
        if (actualQty >= 2 && actualQty <= 3) {
          diskonPerBox = 1500;
        } else if (actualQty >= 4 && actualQty <= 10) {
          diskonPerBox = 2800;
        } else if (actualQty === 1) {
          diskonPerBox = 0;
          if (!warningMsg) warningMsg = `⚠️ MIZONE minimal 2 box untuk diskon. (1 box = Rp0)`;
        }
        break;
      default: diskonPerBox = 0;
    }
    
    const totalDiskon = diskonPerBox * actualQty;
    return { 
      diskonPerBox, 
      total: totalDiskon, 
      valid: true, 
      warning: warningMsg, 
      qtyUsed: actualQty,
      originalQty: qty,
      isOverLimit
    };
  }
  
  // Mendapatkan nama program dan class highlight
  function getProgramInfo(promo) {
    switch(promo) {
      case 'aqua': return { name: "AQUA MIX (600ml & 1500ml)", class: "aqua-item" };
      case 'vit': return { name: "VIT 550ml / 1500ml", class: "vit-item" };
      case 'mizone': return { name: "MIZONE All Variant", class: "mizone-item" };
      default: return { name: "-", class: "" };
    }
  }
  
  // Preview perhitungan (tampilan bawah selector)
  function calculateAndDisplayPreview() {
    let rawQty = parseInt(qtyInput.value, 10);
    if (isNaN(rawQty)) rawQty = 0;
    let qty = rawQty;
    const promo = currentPromo;
    const result = hitungDiskon(promo, qty);
    let diskonPerBox = result.diskonPerBox;
    let totalDiskon = result.total;
    let warningText = result.warning;
    let qtyUsed = result.qtyUsed;
    
    const programInfo = getProgramInfo(promo);
    
    resultRowContainer.innerHTML = '';
    const colProgramDiv = document.createElement('div'); colProgramDiv.className = 'col-program'; colProgramDiv.innerText = programInfo.name;
    const colQtyDiv = document.createElement('div'); colQtyDiv.className = 'col-qty'; colQtyDiv.innerText = qtyUsed;
    const colDiscDiv = document.createElement('div'); colDiscDiv.className = 'col-disc'; colDiscDiv.innerText = formatRupiah(diskonPerBox);
    const colTotalDiv = document.createElement('div'); colTotalDiv.className = 'col-total'; colTotalDiv.innerText = formatRupiah(totalDiskon);
    resultRowContainer.appendChild(colProgramDiv);
    resultRowContainer.appendChild(colQtyDiv);
    resultRowContainer.appendChild(colDiscDiv);
    resultRowContainer.appendChild(colTotalDiv);
    
    resultRowContainer.classList.remove('aqua-highlight', 'vit-highlight', 'mizone-highlight');
    if (promo === 'aqua') resultRowContainer.classList.add('aqua-highlight');
    else if (promo === 'vit') resultRowContainer.classList.add('vit-highlight');
    else if (promo === 'mizone') resultRowContainer.classList.add('mizone-highlight');
    
    if (warningText && warningText.length > 0 && qty > 0) {
      warningDiv.innerText = warningText;
      warningDiv.classList.add('show');
    } else {
      warningDiv.innerText = '';
      warningDiv.classList.remove('show');
    }
  }
  
  // Render ulang keranjang
  function renderCart() {
    if (!cartListContainer) return;
    
    if (cartItems.length === 0) {
      if (emptyCartMsg) emptyCartMsg.style.display = 'block';
      cartListContainer.innerHTML = '';
      if (cartTotalElement) cartTotalElement.innerText = formatRupiah(0);
      return;
    }
    
    if (emptyCartMsg) emptyCartMsg.style.display = 'none';
    cartListContainer.innerHTML = '';
    let grandTotal = 0;
    
    cartItems.forEach((item, index) => {
      const programInfo = getProgramInfo(item.promo);
      const itemTotal = item.totalDiskon;
      grandTotal += itemTotal;
      
      const itemDiv = document.createElement('div');
      itemDiv.className = `cart-item ${programInfo.class}`;
      itemDiv.innerHTML = `
        <div><strong>${programInfo.name}</strong></div>
        <div>${item.qty} box</div>
        <div>${formatRupiah(item.diskonPerBox)}/box</div>
        <div>${formatRupiah(itemTotal)}</div>
        <div><button class="btn-hapus-item" data-index="${index}">✖ Hapus</button></div>
      `;
      cartListContainer.appendChild(itemDiv);
    });
    
    if (cartTotalElement) cartTotalElement.innerText = formatRupiah(grandTotal);
    
    // Pasang event listener untuk tombol hapus
    document.querySelectorAll('.btn-hapus-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(btn.getAttribute('data-index'), 10);
        if (!isNaN(idx)) {
          cartItems.splice(idx, 1);
          renderCart();
          // Simpan ke localStorage jika ingin
        }
      });
    });
  }
  
  // Tambah item ke keranjang dari input saat ini
  function addCurrentToCart() {
    let rawQty = parseInt(qtyInput.value, 10);
    if (isNaN(rawQty)) rawQty = 0;
    if (rawQty <= 0) {
      alert('Masukkan jumlah box minimal 1 untuk ditambahkan ke keranjang');
      return;
    }
    
    const promo = currentPromo;
    const result = hitungDiskon(promo, rawQty);
    const qtyUsed = result.qtyUsed;
    const diskonPerBox = result.diskonPerBox;
    const totalDiskon = result.total;
    
    if (qtyUsed === 0 && rawQty > 0) {
      alert(`Tidak dapat menambahkan: ${result.warning || 'Promo tidak memenuhi syarat diskon'}`);
      return;
    }
    
    // Tambahkan ke keranjang
    cartItems.push({
      promo: promo,
      qty: qtyUsed,
      originalQty: rawQty,
      diskonPerBox: diskonPerBox,
      totalDiskon: totalDiskon,
      warning: result.warning
    });
    
    renderCart();
    
    // Optional: tampilkan notifikasi
    const programInfo = getProgramInfo(promo);
    alert(`✓ Ditambahkan: ${programInfo.name} - ${qtyUsed} box = ${formatRupiah(totalDiskon)}`);
    
    // Reset input qty ke 0 agar mudah input baru
    qtyInput.value = 0;
    calculateAndDisplayPreview();
  }
  
  // Reset keranjang
  function resetCart() {
    if (confirm('Hapus semua item dalam keranjang?')) {
      cartItems = [];
      renderCart();
    }
  }
  
  // Event listener
  if (hitungBtn) {
    hitungBtn.addEventListener('click', (e) => {
      e.preventDefault();
      calculateAndDisplayPreview();
    });
  }
  
  if (btnTambahKeranjang) {
    btnTambahKeranjang.addEventListener('click', addCurrentToCart);
  }
  
  if (btnResetKeranjang) {
    btnResetKeranjang.addEventListener('click', resetCart);
  }
  
  qtyInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') calculateAndDisplayPreview();
  });
  
  // Inisialisasi
  setActivePromo('aqua');
  calculateAndDisplayPreview();
  renderCart();
  
  console.log("Kalkulator Promo Retail Modern dengan KERANJANG siap | BISA CAMPUR AQUA + VIT + MIZONE");
});