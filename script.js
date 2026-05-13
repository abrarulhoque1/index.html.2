window.addEventListener('DOMContentLoaded', () => {
  const orderForm = document.getElementById('orderForm');
  const orderStatus = document.getElementById('orderStatus');
  const orderTableBody = document.getElementById('orderTableBody');
  const emptyOrders = document.getElementById('emptyOrders');
  const paymentPills = document.querySelectorAll('.payment-pill');
  const referralCodeInput = document.getElementById('referralCode');
  const displayReferralCode = document.getElementById('displayReferralCode');
  const copyReferralBtn = document.getElementById('copyReferralBtn');
  const reviewForm = document.getElementById('reviewForm');
  const reviewStatus = document.getElementById('reviewStatus');
  const reviewList = document.getElementById('reviewList');

  const selectedOrder = {
    method: 'bKash',
  };

  const ordersKey = 'gametopbd-orders';
  const reviewsKey = 'gametopbd-reviews';

  const createReferralCode = () => `GT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const getBaseUrl = () => {
    if (window.location.protocol === 'file:') {
      return window.location.href.split('?')[0];
    }
    return `${window.location.origin}${window.location.pathname}`;
  };

  const copyReferral = () => {
    const shareLink = `${getBaseUrl()}?ref=${displayReferralCode.textContent}`;
    navigator.clipboard.writeText(shareLink).then(() => {
      copyReferralBtn.textContent = 'Copied!';
      setTimeout(() => { copyReferralBtn.textContent = 'Copy Link'; }, 1800);
    });
  };

  const loadReferral = () => {
    const saved = localStorage.getItem('gametopbd-referral');
    const code = saved || createReferralCode();
    displayReferralCode.textContent = code;
    referralCodeInput.value = code;
    localStorage.setItem('gametopbd-referral', code);
  };

  const loadOrders = () => {
    const raw = localStorage.getItem(ordersKey);
    return raw ? JSON.parse(raw) : [];
  };

  const saveOrders = (orders) => {
    localStorage.setItem(ordersKey, JSON.stringify(orders));
  };

  const renderOrders = () => {
    const orders = loadOrders();
    orderTableBody.innerHTML = '';
    if (!orders.length) {
      emptyOrders.style.display = 'block';
      return;
    }
    emptyOrders.style.display = 'none';

    orders.slice().reverse().forEach((order) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${order.id}</td>
        <td>${order.game}</td>
        <td>${order.uid}</td>
        <td>৳ ${order.amount}</td>
        <td><span class="order-status-badge order-status-${order.status.toLowerCase()}">${order.status}</span></td>
        <td>${order.proofName}</td>
      `;
      orderTableBody.appendChild(row);
    });
  };

  const getFileDisplay = (fileInput) => {
    const file = fileInput.files[0];
    return file ? file.name : 'No file selected';
  };

  const handleOrderSubmit = (event) => {
    event.preventDefault();
    const game = document.getElementById('gameName').value.trim();
    const uid = document.getElementById('userUid').value.trim();
    const amount = Number(document.getElementById('orderAmount').value);
    const txnRef = document.getElementById('txnRef').value.trim();
    const proofFile = document.getElementById('proofFile');
    const beforeFile = document.getElementById('beforeFile');
    const afterFile = document.getElementById('afterFile');
    const referral = referralCodeInput.value;

    if (!game || !uid || !amount || !txnRef || !proofFile.files.length) {
      orderStatus.textContent = 'সব ফিল্ড সঠিকভাবে পূরণ করুন এবং প্রুফ আপলোড করুন।';
      orderStatus.style.color = '#ff7c75';
      return;
    }

    const newOrder = {
      id: `GT-${Date.now().toString().slice(-6)}`,
      game,
      uid,
      amount,
      method: selectedOrder.method,
      txnRef,
      proofName: getFileDisplay(proofFile),
      beforeName: getFileDisplay(beforeFile),
      afterName: getFileDisplay(afterFile),
      referral,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    const orders = loadOrders();
    orders.push(newOrder);
    saveOrders(orders);
    renderOrders();

    orderStatus.textContent = `অর্ডার জমা হয়েছে। Order ID: ${newOrder.id}. আমরা WhatsApp/Messenger এ যোগাযোগ করবো।`;
    orderStatus.style.color = '#9df2b1';
    orderForm.reset();
    const activePill = document.querySelector('.payment-pill.active');
    if (activePill) activePill.classList.remove('active');
    const defaultPill = document.querySelector('.payment-pill[data-method="bKash"]');
    if (defaultPill) defaultPill.classList.add('active');
    selectedOrder.method = 'bKash';
    referralCodeInput.value = displayReferralCode.textContent;
  };

  const loadReviews = () => {
    const raw = localStorage.getItem(reviewsKey);
    return raw ? JSON.parse(raw) : [];
  };

  const saveReviews = (reviews) => {
    localStorage.setItem(reviewsKey, JSON.stringify(reviews));
  };

  const renderReviews = () => {
    const reviews = loadReviews();
    reviewList.innerHTML = '';
    const defaultReviews = [
      { text: 'Proof upload করে দিলাম, manual top-up দ্রুত হয়েছে।', author: 'Hasan, Dhaka' },
      { text: 'Referral commission পেয়েছি, খুব trustable।', author: 'Riya, Chittagong' },
    ];

    [...reviews.reverse(), ...defaultReviews].forEach((review) => {
      const card = document.createElement('article');
      card.className = 'review-card';
      card.innerHTML = `<p>"${review.text}"</p><footer>— ${review.author}</footer>`;
      reviewList.appendChild(card);
    });
  };

  const handleReviewSubmit = (event) => {
    event.preventDefault();
    const name = document.getElementById('reviewName').value.trim();
    const text = document.getElementById('reviewText').value.trim();

    if (!name || !text) {
      reviewStatus.textContent = 'Please add your name and a review message.';
      reviewStatus.style.color = '#ff7c75';
      return;
    }

    const reviews = loadReviews();
    reviews.push({ author: name, text });
    saveReviews(reviews);
    renderReviews();

    reviewStatus.textContent = 'Review submitted — thank you!';
    reviewStatus.style.color = '#9df2b1';
    reviewForm.reset();
  };

  paymentPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      paymentPills.forEach((item) => item.classList.remove('active'));
      pill.classList.add('active');
      selectedOrder.method = pill.dataset.method;
    });
  });

  copyReferralBtn.addEventListener('click', copyReferral);
  orderForm.addEventListener('submit', handleOrderSubmit);
  reviewForm.addEventListener('submit', handleReviewSubmit);

  const initAnimations = () => {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach((element) => {
      gsap.fromTo(element, { opacity: 0, y: 40 }, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: element,
          start: 'top 92%',
        },
      });
    });
    gsap.to('.scene-orb', {
      y: 16,
      x: -14,
      ease: 'sine.inOut',
      duration: 3.8,
      repeat: -1,
      yoyo: true,
    });
  };

  loadReferral();
  renderOrders();
  renderReviews();
  initAnimations();
});
