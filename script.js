document.addEventListener('DOMContentLoaded', () => {
    // ============================================================
    // BƯỚC 1: DÁN ĐƯỜNG DẪN CHẠY ĐƯỢC TRONG POSTMAN VÀO ĐÂY
    // ============================================================
    // Nếu trong Postman bạn dùng link nào, hãy copy đè vào dòng dưới đây:
    const API_URL = 'https://691d3d60d58e64bf0d357042.mockapi.io/users/users'; 

    // DOM Elements
    const modal = document.getElementById('authModal');
    const btnCloseModal = document.getElementById('btnCloseModal');
    const btnOpenLogin = document.getElementById('btnOpenLogin');
    const btnOpenRegister = document.getElementById('btnOpenRegister');
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authButtons = document.getElementById('authButtons');
    const userProfile = document.getElementById('userProfile');
    const userNameDisplay = document.getElementById('userNameDisplay');
    const btnLogout = document.getElementById('btnLogout');

    // --- 1. UI: Mở/Đóng Modal ---
    function openModal(type) {
        if(!modal) return;
        modal.classList.add('show');
        if (type === 'login') {
            loginForm.classList.remove('hidden');
            registerForm.classList.add('hidden');
            tabLogin.classList.add('active');
            tabRegister.classList.remove('active');
        } else {
            loginForm.classList.add('hidden');
            registerForm.classList.remove('hidden');
            tabLogin.classList.remove('active');
            tabRegister.classList.add('active');
        }
    }

    // Gán sự kiện
    if(btnOpenLogin) btnOpenLogin.addEventListener('click', () => openModal('login'));
    if(btnOpenRegister) btnOpenRegister.addEventListener('click', () => openModal('register'));
    if(btnCloseModal) btnCloseModal.addEventListener('click', () => modal.classList.remove('show'));
    if(tabLogin) tabLogin.addEventListener('click', () => openModal('login'));
    if(tabRegister) tabRegister.addEventListener('click', () => openModal('register'));
    if(modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('show'); });


    // --- 2. XỬ LÝ ĐĂNG KÝ (Nâng cấp: Bỏ qua lỗi 404 khi check trùng) ---
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = registerForm.querySelector('button');
            const originalText = btn.textContent;
            
            const username = document.getElementById('regUsername').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const password = document.getElementById('regPassword').value.trim();

            if (!username || !password) { alert("Nhập thiếu thông tin!"); return; }

            try {
                btn.textContent = "Đang kiểm tra...";
                btn.disabled = true;

                // [QUAN TRỌNG] Kiểm tra trùng lặp
                let isDuplicate = false;
                try {
                    const checkRes = await fetch(`${API_URL}?username=${username}`);
                    
                    // Nếu API trả về 200 OK, kiểm tra danh sách
                    if (checkRes.ok) {
                        const checkData = await checkRes.json();
                        if (Array.isArray(checkData) && checkData.some(u => u.username === username)) {
                            isDuplicate = true;
                        }
                    } 
                    // Nếu API trả về 404, nghĩa là chưa có user nào -> Tốt, không trùng!
                } catch (checkErr) {
                    console.log("Không tìm thấy user (tốt):", checkErr);
                    // Lờ đi lỗi này để chạy tiếp xuống phần tạo user
                }

                if (isDuplicate) {
                    alert('Tên đăng nhập đã tồn tại!');
                    btn.textContent = originalText;
                    btn.disabled = false;
                    return;
                }

                // Tạo user mới
                btn.textContent = "Đang đăng ký...";
                const createRes = await fetch(API_URL, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ username, email, password })
                });

                if (createRes.ok) {
                    alert('Đăng ký thành công! Mời đăng nhập.');
                    registerForm.reset();
                    openModal('login');
                } else {
                    throw new Error(`Lỗi khi tạo: ${createRes.status}`);
                }

            } catch (err) {
                console.error(err);
                alert('Có lỗi xảy ra! Vui lòng kiểm tra lại đường dẫn API.');
            } finally {
                btn.textContent = originalText;
                btn.disabled = false;
            }
        });
    }

    // --- 3. XỬ LÝ ĐĂNG NHẬP ---
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('loginUsername').value.trim();
            const password = document.getElementById('loginPassword').value.trim();
            const btn = loginForm.querySelector('button');

            try {
                btn.textContent = "Đang đăng nhập...";
                // Gọi API lấy danh sách user
                const res = await fetch(`${API_URL}?username=${username}`);
                
                if (!res.ok) {
                     // Nếu tìm không thấy user (404) thì báo sai luôn
                     throw new Error("Sai tên đăng nhập hoặc mật khẩu");
                }

                const users = await res.json();
                const user = users.find(u => u.password === password);

                if (user) {
                    alert(`Xin chào ${user.username}!`);
                    sessionStorage.setItem('currentUser', JSON.stringify(user));
                    updateUI();
                    modal.classList.remove('show');
                    loginForm.reset();
                } else {
                    alert('Sai mật khẩu!');
                }
            } catch (err) {
                alert('Đăng nhập thất bại: Sai tên đăng nhập hoặc mật khẩu.');
            } finally {
                btn.textContent = "Đăng nhập";
            }
        });
    }

    // --- 4. LOGOUT & UI ---
    if(btnLogout) {
        btnLogout.addEventListener('click', () => {
            if(confirm("Bạn muốn đăng xuất?")) {
                sessionStorage.removeItem('currentUser');
                updateUI();
            }
        });
    }

    function updateUI() {
        const user = JSON.parse(sessionStorage.getItem('currentUser'));
        if (user) {
            if(authButtons) authButtons.style.display = 'none';
            if(userProfile) {
                userProfile.style.display = 'flex';
                if(userNameDisplay) userNameDisplay.textContent = user.username;
            }
        } else {
            if(authButtons) authButtons.style.display = 'flex';
            if(userProfile) userProfile.style.display = 'none';
        }
    }

    updateUI();
});
// --- XỬ LÝ ĐĂNG XUẤT (LOGOUT) ---
    const btnLogout = document.getElementById('btnLogout'); // Lấy nút logout

    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            // 1. Hỏi người dùng cho chắc
            if (confirm("Bạn có chắc chắn muốn đăng xuất?")) {
                
                // 2. Xóa thông tin user trong bộ nhớ trình duyệt
                sessionStorage.removeItem('currentUser');

                // 3. Tải lại trang web để giao diện quay về ban đầu (sạch sẽ nhất)
                window.location.reload();
            }
        });
    }
// ==========================================
    // 🔎 CHỨC NĂNG TÌM KIẾM (HERO SEARCH)
    // ==========================================
    
    const btnHeroSearch = document.getElementById('btnHeroSearch');
    const searchDest = document.getElementById('searchDest');
    const searchDate = document.getElementById('searchDate');
    const tourSection = document.getElementById('tours'); // (Hoặc 'discount' nếu bạn đặt ID ở bước trước)

    if (btnHeroSearch) {
        btnHeroSearch.addEventListener('click', () => {
            // Lấy giá trị người dùng nhập
            const destination = searchDest.value.trim();
            const date = searchDate.value;

            // Kiểm tra dữ liệu
            if (!destination) {
                alert("Bạn ơi, hãy nhập địa điểm muốn đến nhé! (Ví dụ: Japan)");
                searchDest.focus(); // Đưa con trỏ chuột vào ô nhập
                return;
            }

            // Hiệu ứng "Đang tìm kiếm..."
            btnHeroSearch.textContent = "⏳";
            
            setTimeout(() => {
                btnHeroSearch.textContent = "→"; // Trả lại icon cũ
                
                // Thông báo kết quả
                alert(`🚀 Đang tìm chuyến đi tới: ${destination}\n📅 Ngày khởi hành: ${date || 'Sớm nhất có thể'}`);

                // Tự động trượt xuống phần Tours
                // Lưu ý: Đảm bảo phần Tours trong HTML có id="discount" hoặc id="tours"
                const targetSection = document.getElementById('discount') || document.querySelector('.tours');
                if (targetSection) {
                    targetSection.scrollIntoView({ behavior: 'smooth' });
                }
            }, 500); // Giả vờ delay 0.5s cho giống thật
        });
    }
// ==========================================
    // ✈️ TẢI TOUR TỪ API (Link API Chuẩn Dự Án 6915...)
    // ==========================================
    
    // 👇 LINK NÀY LÀ LINK CHUẨN CỦA BẠN (Đừng sửa nhé)
    const TOURS_API = 'https://6915374f84e8bd126af91af5.mockapi.io/api/1/tours'; 

    // Lấy các thành phần Modal Chi tiết
    const tourModal = document.getElementById('tourModal');
    const btnCloseTourModal = document.getElementById('btnCloseTourModal');

    // Xử lý đóng Modal khi bấm nút X
    if(btnCloseTourModal) {
        btnCloseTourModal.addEventListener('click', () => {
            tourModal.classList.remove('show');
        });
    }

    // Xử lý đóng Modal khi bấm ra ngoài
    if(tourModal) {
        tourModal.addEventListener('click', (e) => {
            if(e.target === tourModal) tourModal.classList.remove('show');
        });
    }

    async function loadTours() {
        const toursGrid = document.getElementById('toursGrid');
        if (!toursGrid) return; // Nếu không có khung chứa thì dừng

        try {
            toursGrid.innerHTML = '<p style="width:100%; text-align:center;">⏳ Đang tải...</p>';
            
            const res = await fetch(TOURS_API);
            const tours = await res.json();

            toursGrid.innerHTML = ''; // Xóa chữ đang tải

            // Nếu chưa có dữ liệu thì báo
            if (tours.length === 0) {
                toursGrid.innerHTML = '<p>⚠️ Chưa có dữ liệu tour nào.</p>';
                return;
            }

            tours.forEach(tour => {
                // Xử lý ảnh (nếu lỗi thì lấy ảnh mặc định)
                const image = tour.image.includes('http') ? tour.image : 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800';
                
                // Tạo thẻ HTML
                const card = document.createElement('div');
                card.className = 'tour-card';
                card.innerHTML = `
                    <div class="tour-image" style="background-image: url('${image}'); background-size: cover;"></div>
                    <div class="tour-content">
                        <p class="tour-location">${tour.location}</p>
                        <h3 class="tour-title">${tour.name}</h3>
                        <div class="tour-footer">
                            <span class="tour-price">$${tour.price}</span>
                            <span class="stars">★★★★★</span>
                        </div>
                    </div>
                `;

                // 🔥 GẮN SỰ KIỆN CLICK (QUAN TRỌNG NHẤT) 🔥
                card.addEventListener('click', () => {
                    console.log("Đã click vào:", tour.name); // Kiểm tra console xem có nhận click không

                    if (tourModal) {
                        // Điền dữ liệu vào Modal
                        document.getElementById('modalTourImage').style.backgroundImage = `url('${image}')`;
                        document.getElementById('modalTourLocation').textContent = tour.location;
                        document.getElementById('modalTourTitle').textContent = tour.name;
                        document.getElementById('modalTourPrice').textContent = `$${tour.price}`;
                        
                        // Hiện Modal lên
                        tourModal.classList.add('show');
                    } else {
                        alert("LỖI: Bạn chưa dán HTML Modal vào file index.html (Bước 1)!");
                    }
                });

                toursGrid.appendChild(card);
            });

        } catch (error) {
            console.error(error);
            toursGrid.innerHTML = '<p style="color:red">Lỗi tải tour.</p>';
        }
    }
const sections = document.querySelectorAll('section, footer, .tour-card, .about-content, .hero-content');
    sections.forEach(sec => sec.classList.add('reveal-item'));

    // Bước 2: Tạo "con mắt" theo dõi cuộn chuột
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Khi phần tử xuất hiện trong màn hình -> Thêm class 'active' để CSS chạy
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.15 }); // Hiện 15% là bắt đầu chạy hiệu ứng

    // Bước 3: Bắt đầu theo dõi
    setTimeout(() => {
        document.querySelectorAll('.reveal-item').forEach(el => observer.observe(el));
    }, 500); // Chờ 0.5s sau khi load xong mới bắt đầu


    loadTours();
    // Gọi hàm chạy
    loadTours();