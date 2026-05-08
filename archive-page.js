// DOM元素
const archiveContent = document.getElementById('archive-content');
const monthFilter = document.getElementById('month-filter');
const tagFilter = document.getElementById('tag-filter');

// 初始化页面
function initArchive() {
  renderArticles(articles);
  
  // 添加筛选事件监听
  monthFilter.addEventListener('input', applyFilters);
  tagFilter.addEventListener('input', applyFilters);
}

// 应用筛选条件
function applyFilters() {
  const monthVal = monthFilter.value.trim();
  const tagVal = tagFilter.value.trim();
  
  const filteredArticles = articles.filter(article => {
    // 月份匹配检查
    const monthMatch = !monthVal || article.date.slice(5, 7) === monthVal.padStart(2, '0');
    
    // 标签匹配检查
    const tagMatch = !tagVal || article.tags.some(tag => 
      tag.toLowerCase().includes(tagVal.toLowerCase())
    );
    
    return monthMatch && tagMatch;
  });
  
  renderArticles(filteredArticles);
}

// 渲染文章列表
function renderArticles(articles) {
  // 按日期排序
  const sortedArticles = [...articles].sort((a, b) => 
    new Date(b.date) - new Date(a.date)
  );
  
  // 按年份分组
  const articlesByYear = sortedArticles.reduce((acc, article) => {
    const year = new Date(article.date).getFullYear();
    if (!acc[year]) acc[year] = [];
    acc[year].push(article);
    return acc;
  }, {});
  
  // 构建HTML
  let html = '';
  
  for (const [year, yearArticles] of Object.entries(articlesByYear)) {
    html += `<div class="year-group">
      <div class="year-header">${year}年</div>
      <div class="card-grid">`;
    
    yearArticles.forEach(article => {
      html += `
      <a href="${article.link}" 
         class="archive-card" 
         data-date="${article.date}"
         data-tags="${article.tags.join(' ')}">
        <section class="card-body">
          <time datetime="${article.date}">${formatDate(article.date)}</time>
          <h2>${article.title}</h2>
          <p>${article.desc}</p>
          <div class="tag-cloud">
            ${article.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
          </div>
        </section>
      </a>`;
    });
    
    html += `</div></div>`;
  }
  
  // 显示空状态
  if (html === '') {
    html = `<div class="empty-state">没有找到匹配的文章</div>`;
  }
  
  archiveContent.innerHTML = html;
}

// 日期格式化
function formatDate(dateString) {
  const date = new Date(dateString);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

// 页面初始化
document.addEventListener('DOMContentLoaded', initArchive);