document.addEventListener('DOMContentLoaded', function() {
    // ========== 主导航系统 ========== //
    const config = {
        defaultPage: 'home-page',
        navLinksSelector: '.nav-links a',
        pagesSelector: '.page',
        activeClass: 'active',
        animationName: 'qBounceUp',
        animationDuration: '0.7s',
        animationTiming: 'cubic-bezier(0.25, 0.1, 0.25, 1.5)',
        pageMap: {
            '主页': 'home-page',
            '归档': 'archive-page',
            '合集': 'collection-page',
            '日记': 'diary-page',
            '留言': 'message-page',
            '关于': 'about-page'
        }
    };

    const navLinks = document.querySelectorAll('.nav-links a');
    const pages = document.querySelectorAll(config.pagesSelector);

    function showDefaultPage() {
        document.getElementById(config.defaultPage).style.display = 'block';
        const defaultLink = Array.from(navLinks).find(link => 
            config.pageMap[link.textContent.trim()] === config.defaultPage
        );
        if (defaultLink) defaultLink.classList.add(config.activeClass);
    }

    function switchPage(targetPageId) {
        pages.forEach(page => {
            page.style.display = 'none';
            resetAnimation(page);
        });
        const targetPage = document.getElementById(targetPageId);
        if (targetPage) {
            targetPage.style.display = 'block';
            resetAnimation(targetPage);
        }
    }

    function resetAnimation(element) {
        element.style.animation = 'none';
        void element.offsetWidth;
        element.style.animation = `${config.animationName} ${config.animationDuration} ${config.animationTiming} forwards`;
    }

    // ========== 桌面导航点击 ========== //
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const linkText = this.textContent.trim();
            const targetPageId = config.pageMap[linkText] || config.defaultPage;
            
            navLinks.forEach(navLink => navLink.classList.remove(config.activeClass));
            this.classList.add(config.activeClass);
            switchPage(targetPageId);
        });
    });

    // ========== 汉堡菜单交互 ========== //
    const hamburgerMenu = document.querySelector('.hamburger-menu');
    const mobileNav = document.querySelector('.mobile-nav');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav a');

    hamburgerMenu.addEventListener('click', function() {
        this.classList.toggle('active');
        mobileNav.classList.toggle('active');
    });

    mobileNavLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const linkText = this.textContent.trim();
            const targetPageId = config.pageMap[linkText] || config.defaultPage;
            
            switchPage(targetPageId);
            hamburgerMenu.classList.remove('active');
            mobileNav.classList.remove('active');
            
            navLinks.forEach(navLink => navLink.classList.remove(config.activeClass));
            document.querySelector(`.nav-links a[data-page="${targetPageId}"]`).classList.add(config.activeClass);
        });
    });

    // ========== 日记筛选 ========== //
    const diaryItems = document.querySelectorAll('.diary-item');
    const yearSet = new Set([...diaryItems].map(item => item.dataset.year));
    const filtersContainer = document.querySelector('.diary-filters');

    Array.from(yearSet).sort((a, b) => b - a).forEach(year => {
        const btn = document.createElement('button');
        btn.className = 'filter-btn';
        btn.dataset.filter = year;
        btn.textContent = `${year}年`;
        filtersContainer.appendChild(btn);
    });

    filtersContainer.addEventListener('click', function(e) {
        if (e.target.classList.contains('filter-btn')) {
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            const filterValue = e.target.dataset.filter;
            diaryItems.forEach(item => {
                item.style.display = (filterValue === 'all' || item.dataset.year === filterValue) ? 'block' : 'none';
            });
        }
    });

    // ========== 留言板 ========== //
    const messageForm = document.getElementById('messageForm');
    const messageList = document.getElementById('messageList');
    const prevPageBtn = document.getElementById('prevPage');
    const nextPageBtn = document.getElementById('nextPage');
    const pageInfo = document.getElementById('pageInfo');
    
    let currentPage = 1;
    const messagesPerPage = 5;
    let allMessages = JSON.parse(localStorage.getItem('messages')) || [
        { id: 1, name: '访客1', content: '第一条测试留言', date: '2023-11-01' },
        { id: 2, name: '访客2', content: '这个留言板很棒！', date: '2023-11-05' },
        { id: 3, name: '张三', content: '今天天气真好', date: '2023-11-10' },
        { id: 4, name: '李四', content: '有人吗？', date: '2023-11-15' },
        { id: 5, name: '王五', content: '测试分页功能', date: '2023-11-20' },
        { id: 6, name: '赵六', content: '第六条留言', date: '2023-11-25' }
    ];

    function renderPagination() {
        const startIndex = (currentPage - 1) * messagesPerPage;
        const currentMessages = allMessages.slice(startIndex, startIndex + messagesPerPage);
        
        messageList.innerHTML = currentMessages.length ? 
            currentMessages.map(msg => `
                <div class="message-item">
                    <div class="message-item-header">
                        <span class="message-author">${msg.name}</span>
                        <span class="message-date">${msg.date}</span>
                    </div>
                    <div class="message-content">${msg.content}</div>
                </div>
            `).join('') : '<div class="no-messages">暂无留言</div>';

        const totalPages = Math.ceil(allMessages.length / messagesPerPage);
        pageInfo.textContent = `${currentPage}/${totalPages}`;
        prevPageBtn.disabled = currentPage <= 1;
        nextPageBtn.disabled = currentPage >= totalPages;
    }

    messageForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('userName').value.trim();
        const content = document.getElementById('messageContent').value.trim();
        
        if (name && content) {
            allMessages.unshift({
                id: Date.now(),
                name,
                content,
                date: new Date().toISOString().split('T')[0]
            });
            localStorage.setItem('messages', JSON.stringify(allMessages));
            messageForm.reset();
            currentPage = 1;
            renderPagination();
        }
    });

    prevPageBtn.addEventListener('click', () => currentPage > 1 && (currentPage--, renderPagination()));
    nextPageBtn.addEventListener('click', () => {
        if (currentPage < Math.ceil(allMessages.length / messagesPerPage)) {
            currentPage++;
            renderPagination();
        }
    });
    let lastScrollY = window.scrollY;
    const header = document.querySelector('header'); // 或其他选择器

    function handleScroll() {
        const currentScrollY = window.scrollY;
        const scrollDelta = currentScrollY - lastScrollY;
        
        header.classList.remove('toubu-show', 'toubu-hidden');
        
        if (scrollDelta < 0) {
            header.classList.add('toubu-show');
        }
        else if (scrollDelta > 0) {
            header.classList.add('toubu-hidden');
        }
        
        lastScrollY = currentScrollY;
    }

    // 添加节流
    window.addEventListener('scroll', throttle(handleScroll, 100));

    // 简单的节流函数
    function throttle(func, limit) {
        let lastFunc;
        let lastRan;
        return function() {
            const context = this;
            const args = arguments;
            if (!lastRan) {
                func.apply(context, args);
                lastRan = Date.now();
            } else {
                clearTimeout(lastFunc);
                lastFunc = setTimeout(function() {
                    if ((Date.now() - lastRan) >= limit) {
                        func.apply(context, args);
                        lastRan = Date.now();
                    }
                }, limit - (Date.now() - lastRan));
            }
        }
    }
    // ========== 初始化 ========== //
    showDefaultPage();
    renderPagination();
    
});
document.addEventListener('DOMContentLoaded', () => {
  const thumbBoxes = document.querySelectorAll('.thumb-box');
  const detailP = document.querySelector('.detail-p');
  const bigImg = document.querySelector('.three-b-p');
  const explainText = document.querySelector('.explain');
  const closeBtn = document.querySelector('.close-btn');

  // 点击缩略图显示大图
  thumbBoxes.forEach(box => {
    box.addEventListener('click', () => {
      const fullImgUrl = box.getAttribute('data-fullimg');
      const desc = box.getAttribute('data-desc');
      
      bigImg.src = fullImgUrl;
      explainText.textContent = desc;
      detailP.style.display = 'flex'; // 显示大图容器
    });
  });

  // 点击关闭按钮隐藏大图
  closeBtn.addEventListener('click', () => {
    detailP.style.display = 'none';
  });

  // 点击大图背景（非图片区域）也关闭
  detailP.addEventListener('click', (e) => {
    if (e.target === detailP) {
      detailP.style.display = 'none';
    }
  });
});


