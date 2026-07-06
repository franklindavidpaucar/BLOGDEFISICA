let allPosts = [];

document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('post-container');
  const searchInput = document.getElementById('searchInput');
  const tagFilter = document.getElementById('tagFilter');
  
  try {
    let postsData = window.POSTS_DATA;
    if (!postsData) {
      // Bulletproof fallback: dynamically load the script and wait for its onload event
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'data/posts.js';
        script.onload = resolve;
        script.onerror = () => reject(new Error('Failed to load posts.js'));
        document.head.appendChild(script);
      });
      postsData = window.POSTS_DATA;
    }
    
    if (postsData) {
      allPosts = postsData;
    } else {
      const response = await fetch('data/posts.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      allPosts = await response.json();
    }
    
    // Sort posts by date (newest first)
    allPosts.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    renderPosts(allPosts);
    
    // Event listeners for search and filter
    if (searchInput) {
      searchInput.addEventListener('input', filterPosts);
    }
    if (tagFilter) {
      tagFilter.addEventListener('change', filterPosts);
    }
    
  } catch (error) {
    console.error('Error fetching posts:', error);
    container.innerHTML = `
      <div style="text-align: center; color: var(--signal); padding: 3rem;">
        No se pudieron cargar las publicaciones. Por favor, intenta de nuevo más tarde.
      </div>
    `;
  }
});

function filterPosts() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const selectedTag = document.getElementById('tagFilter').value;
  
  const filteredPosts = allPosts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm) || 
                          post.summary.toLowerCase().includes(searchTerm);
    
    const matchesTag = selectedTag === 'all' || post.tags.includes(selectedTag);
    
    return matchesSearch && matchesTag;
  });
  
  renderPosts(filteredPosts);
}

function renderPosts(posts) {
  const container = document.getElementById('post-container');
  container.innerHTML = ''; // Clear current posts
  
  if (posts.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--muted); padding: 3rem;">
        No se encontraron artículos que coincidan con tu búsqueda.
      </div>
    `;
    return;
  }
  
  posts.forEach((post, index) => {
    // Create tags HTML
    const tagsHtml = post.tags.map(tag => `<span class="tag">${tag}</span>`).join('');
    
    // Create article element
    const article = document.createElement('article');
    article.className = 'post-card animate-fade-up';
    article.style.animationDelay = `${(index % 5) * 0.1}s`;
    
    article.innerHTML = `
      <div class="post-card-img-wrap">
        <img src="${post.image}" alt="${post.title}" loading="lazy"
             onerror="this.style.display='none'; this.parentElement.innerHTML='<div style=&quot;display:flex;align-items:center;justify-content:center;height:100%;min-height:200px;background:linear-gradient(135deg,var(--accent),var(--accent2,#6366f1));color:#fff;font-size:1.1rem;font-weight:600;padding:2rem;text-align:center;border-radius:var(--radius);&quot;>${post.tags[0] || 'Física II'}</div>';">
      </div>
      <div class="post-card-content">
        <div class="post-meta">
          <span>📅 ${new Date(post.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          <span>👤 ${post.author}</span>
        </div>
        <div class="post-tags mb-2">
          ${tagsHtml}
        </div>
        <h2>${post.title}</h2>
        <p>${post.summary}</p>
        <a href="post.html?id=${post.id}" class="read-more">Leer artículo completo</a>
      </div>
    `;
    
    container.appendChild(article);
  });
  
  // Render MathJax formulas in the feed
  if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
    window.MathJax.typesetPromise();
  }
}
