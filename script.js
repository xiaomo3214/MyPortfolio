document.addEventListener("DOMContentLoaded", () => {

    const portfolioList = document.getElementById("portfolio-list");
    const filterList = document.getElementById("filter-list");
    const modal = document.getElementById("portfolio-modal");
    const modalClose = document.getElementById("modal-close");

    const modalTitle = document.getElementById("modal-title");
    const modalCategory = document.getElementById("modal-category");
    const modalDescription = document.getElementById("modal-description");

    const modalVideoContainer = document.getElementById("modal-video-container");
    const modalYoutube = document.getElementById("modal-youtube");

    const modalImageContainer = document.getElementById("modal-image-container");
    const modalImage = document.getElementById("modal-image");

    // 網站作品連結
    const modalLinkContainer = document.getElementById("modal-link-container");
    const modalProjectLink = document.getElementById("modal-project-link");

    const modalTechnologies = document.getElementById("modal-technologies");
    const modalDetails = document.getElementById("modal-details");

    const emptyMessage = document.getElementById("empty-message");

    let projects = [];
    let previousFocusedElement = null;


    // =========================
    // 讀取 JSON
    // =========================

    async function loadWebsiteData() {

        try {

            const response = await fetch("./data.json", {
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            const data = await response.json();

            initializeWebsite(data);

        } catch (error) {

            console.error("讀取 data.json 失敗：", error);

            portfolioList.textContent =
                "網站資料載入失敗，請確認 data.json 路徑及伺服器設定。";

        }

    }


    // =========================
    // 初始化網站
    // =========================

    function initializeWebsite(data) {

        projects = Array.isArray(data.projects) ? data.projects : [];

        renderProfile(data.profile);
        renderSkills(data.skills);
        renderCategories(data.categories);
        renderProjects(projects);
        renderContact(data.contact);
        renderFooter(data.footer);

        initializeNavigation();

    }


    // =========================
    // Hero / About
    // =========================

    function renderProfile(profile = {}) {

        setText("hero-eyebrow", profile.eyebrow);
        setText("hero-title", profile.heroTitle);
        setText("hero-description", profile.heroDescription);

        setText("hero-side-text", profile.heroSideText);

        setText("about-title", profile.aboutTitle);
        setText("about-description", profile.aboutDescription);
        setText("workExperience-text", profile.workExperience)
        setText("education-text", profile.education);

    }


    function renderSkills(skills = []) {

        const container = document.getElementById("skills-list");

        container.replaceChildren();

        skills.forEach(skill => {

            const tag = document.createElement("span");

            tag.className = "skill-tag";
            tag.textContent = skill;

            container.appendChild(tag);

        });

    }


    // =========================
    // 分類按鈕
    // =========================

    function renderCategories(categories = []) {

        filterList.replaceChildren();

        categories.forEach((category, index) => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "filter-button";

            if (index === 0) {
                button.classList.add("active");
            }

            button.textContent = category.label;
            button.dataset.category = category.id;

            button.addEventListener("click", () => {

                filterList
                    .querySelectorAll(".filter-button")
                    .forEach(item => item.classList.remove("active"));

                button.classList.add("active");

                filterProjects(category.id);

            });

            filterList.appendChild(button);

        });

    }


    // =========================
    // 作品卡片
    // =========================

    function renderProjects(projectData = []) {

        portfolioList.replaceChildren();

        // 依照 ID 由大到小排序
        const sortedProjects = [...projectData].sort((a, b) => {
            return Number(b.id) - Number(a.id);
        });

        sortedProjects.forEach(project => {

            const card = document.createElement("button");

            card.type = "button";
            card.className = "project-card";

            card.setAttribute(
                "aria-label",
                `查看作品：${project.title || "未命名作品"}`
            );

            // 圖片區域
            const imageWrapper = document.createElement("div");
            imageWrapper.className = "card-image";

            const image = document.createElement("img");

            image.src = project.image || "";
            image.alt = project.imageAlt || project.title || "作品圖片";
            image.loading = "lazy";

            imageWrapper.appendChild(image);

            const overlay = document.createElement("div");
            overlay.className = "card-overlay";

            const overlayText = document.createElement("span");
            overlayText.textContent = "VIEW PROJECT ↗";

            overlay.appendChild(overlayText);
            imageWrapper.appendChild(overlay);


            // 文字資訊
            const info = document.createElement("div");
            info.className = "card-info";

            const meta = document.createElement("div");
            meta.className = "card-meta";

            const category = document.createElement("span");
            category.textContent = project.tag || "";

            const year = document.createElement("span");
            year.textContent = project.year || "";

            meta.append(category, year);

            const title = document.createElement("h3");
            title.className = "card-title";
            title.textContent = project.title || "";

            const description = document.createElement("p");
            description.className = "card-description";
            description.textContent = project.description || "";

            info.append(meta, title, description);

            card.append(imageWrapper, info);

            card.addEventListener("click", () => {
                openModal(project, card);
            });

            portfolioList.appendChild(card);

        });

        emptyMessage.hidden = projectData.length > 0;

    }


    // =========================
    // 分類篩選
    // =========================

    function filterProjects(categoryId) {

        if (categoryId === "all") {

            renderProjects(projects);

            return;

        }

        const filteredProjects = projects.filter(project => {
            return project.category === categoryId;
        });

        renderProjects(filteredProjects);

    }

    // =========================
    // YouTube 網址轉換
    // =========================

    function getYouTubeEmbedUrl(videoUrl) {

        if (!videoUrl || typeof videoUrl !== "string") {
            return null;
        }

        try {

            const url = new URL(videoUrl.trim());

            const hostname = url.hostname.toLowerCase();

            let videoId = "";

            if (hostname === "youtu.be") {

                videoId = url.pathname.split("/").filter(Boolean)[0] || "";

            } else if (
                hostname === "youtube.com" ||
                hostname === "www.youtube.com" ||
                hostname === "m.youtube.com" ||
                hostname === "youtube-nocookie.com" ||
                hostname === "www.youtube-nocookie.com"
            ) {

                if (url.pathname === "/watch") {

                    videoId = url.searchParams.get("v") || "";

                } else if (
                    url.pathname.startsWith("/embed/") ||
                    url.pathname.startsWith("/shorts/")
                ) {

                    videoId = url.pathname.split("/")[2] || "";

                }

            } else {

                return null;

            }

            if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
                console.error("無效的 YouTube 影片 ID：", videoId);
                return null;
            }

            return `https://www.youtube.com/embed/${videoId}`;

        } catch (error) {

            console.error("YouTube 網址解析失敗：", error);
            return null;

        }

    }

    // =========================
    // 開啟 Modal
    // =========================
        
    function openModal(project, triggerElement) {

        previousFocusedElement = triggerElement;

        // 設定作品基本資訊
        modalTitle.textContent = project.title || "";
        modalCategory.textContent = project.tag || "";
        modalDescription.textContent = project.projectSubtitle || "";

        // 清空前一次作品的技術標籤
        modalTechnologies.replaceChildren();

        const technologies = Array.isArray(project.technologies)
            ? project.technologies
            : [];

        technologies.forEach(technology => {

            const tag = document.createElement("span");

            tag.className = "tech-tag";
            tag.textContent = technology;

            modalTechnologies.appendChild(tag);

        });


        // 清空前一次作品的詳細內容
        modalDetails.replaceChildren();

        const details = Array.isArray(project.details)
            ? project.details
            : [];

        details.forEach(detail => {

            const item = document.createElement("div");
            item.className = "detail-item";

            const heading = document.createElement("h3");
            heading.textContent = detail.heading || "";

            const content = document.createElement("p");
            content.textContent = detail.content || "";

            item.append(heading, content);

            modalDetails.appendChild(item);

        });


        // =========================
        // 作品展示內容
        // =========================

        // 清除前一次影片
        modalYoutube.removeAttribute("src");

        // 隱藏所有展示區域
        modalVideoContainer.hidden = true;
        modalImageContainer.hidden = true;
        modalLinkContainer.hidden = true;

        // 判斷 YouTube 影片網址
        const embedUrl = getYouTubeEmbedUrl(project.videoUrl);

        // 1. 優先顯示 YouTube 影片
        if (embedUrl) {

            modalYoutube.src = embedUrl;
            modalVideoContainer.hidden = false;

        }

        // 2. 沒有影片時，顯示網站連結
        else if (project.projectUrl) {

            modalProjectLink.href = project.projectUrl;
            modalLinkContainer.hidden = false;

        }

        // 3. 沒有影片及網站連結時，顯示作品圖片
        else if (project.image) {

            modalImage.src = project.image;
            modalImage.alt = project.imageAlt || project.title || "作品圖片";

            modalImageContainer.hidden = false;

        }


        // =========================
        // 開啟 Modal
        // =========================

        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");

        document.body.classList.add("modal-open");

        modalClose.focus();

    }

    // =========================
    // 關閉 Modal
    // =========================

    function closeModal() {

        if (!modal.classList.contains("active")) {
            return;
        }

        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");

        document.body.classList.remove("modal-open");

        // 清除 YouTube iframe 來源，停止影片播放
        modalYoutube.removeAttribute("src");

        modalVideoContainer.hidden = true;
        modalImageContainer.hidden = true;
        modalLinkContainer.hidden = true;

        // 關閉後恢復原本焦點
        if (previousFocusedElement) {
            previousFocusedElement.focus();
            previousFocusedElement = null;
        }

    }


    // =========================
    // Modal 事件
    // =========================

    modalClose.addEventListener("click", closeModal);

    // 點擊背景遮罩關閉
    modal.addEventListener("click", event => {

        if (event.target === modal) {
            closeModal();
        }

    });

    // ESC 關閉
    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeModal();
        }

    });


    // =========================
    // 聯絡資訊
    // =========================
        
    
    async function renderContact(contact = {}) {

        const title = document.getElementById("contact-title");
        const description = document.getElementById("contact-description");
        const container = document.getElementById("contact-links");

        // 清除舊資料
        title.textContent = contact.title || "";
        description.textContent = "";
        container.replaceChildren();

        // 檢查 JSON 是否有連結資料
        const links = Array.isArray(contact.links)
            ? contact.links
            : [];

        if (links.length === 0) {
            return;
        }

        // 逐一檢查連結有效性
        const validLinks = [];

        for (const item of links) {

            if (!item || !item.url || !item.type) {
                continue;
            }

            // Email 格式檢查
            if (item.type === "email") {

                const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                if (!emailPattern.test(item.url)) {
                    continue;
                }

            }

            // Resume 檔案存在性檢查
            else if (item.type === "download") {

                try {

                    const response = await fetch(item.url, {
                        method: "HEAD",
                        cache: "no-store"
                    });

                    if (!response.ok) {
                        continue;
                    }

                } catch (error) {

                    console.warn("檔案不存在或無法讀取：", item.url);
                    continue;

                }

            }

            validLinks.push(item);
        }

        // 沒有任何有效連結，只顯示標題
        if (validLinks.length === 0) {
            return;
        }

        // 有有效連結才顯示描述
        description.textContent = contact.description || "";

        // 建立有效連結
        validLinks.forEach(item => {

            const link = document.createElement("a");

            link.textContent = item.label || item.name || "Link";

            // Email
            if (item.type === "email") {
                link.href = `mailto:${item.url}`;
            }

            // Resume Download
            else if (item.type === "download") {
                link.href = item.url;
                link.download = "";
            }

            // External Link
            else {
                link.href = item.url;
            }

            if (item.external) {
                link.target = "_blank";
                link.rel = "noopener noreferrer";
            }

            container.appendChild(link);

        });

    }




    // =========================
    // Footer
    // =========================

    function renderFooter(footer = {}) {

        setText("footer-text", footer.text);

    }


    // =========================
    // 共用文字設定
    // =========================

    function setText(elementId, value) {

        const element = document.getElementById(elementId);

        if (element && value !== undefined && value !== null) {
            element.textContent = value;
        }

    }


    // =========================
    // 手機版導覽列
    // =========================

    function initializeNavigation() {

        const menuToggle = document.getElementById("menu-toggle");
        const navLinks = document.getElementById("nav-links");

        menuToggle.addEventListener("click", () => {

            const isOpen = navLinks.classList.toggle("open");

            menuToggle.setAttribute("aria-expanded", String(isOpen));

        });

        navLinks.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", () => {

                navLinks.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");

            });

        });

    }


    // 開始載入網站
    loadWebsiteData();

});
