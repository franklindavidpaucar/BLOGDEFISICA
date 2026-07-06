document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('post-content');

  // Get post ID from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const postId = urlParams.get('id');

  if (!postId) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--signal); padding: 5rem;">
        <h2>Error</h2>
        <p>No se especificó un artículo para leer.</p>
        <a href="index.html" class="btn" style="display: inline-block; margin-top: 1rem;">Volver al inicio</a>
      </div>
    `;
    return;
  }

  try {
    let postsData = window.POSTS_DATA;
    if (!postsData) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'data/posts.js';
        script.onload = resolve;
        script.onerror = () => reject(new Error('Failed to load posts.js'));
        document.head.appendChild(script);
      });
      postsData = window.POSTS_DATA;
    }

    let posts;
    if (postsData) {
      posts = postsData;
    } else {
      const response = await fetch('data/posts.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      posts = await response.json();
    }

    const post = posts.find(p => p.id === parseInt(postId));

    if (!post) {
      container.innerHTML = `
        <div style="text-align: center; color: var(--signal); padding: 5rem;">
          <h2>Artículo no encontrado</h2>
          <p>El artículo que intentas leer no existe o ha sido eliminado.</p>
          <a href="index.html" class="btn" style="display: inline-block; margin-top: 1rem;">Volver al inicio</a>
        </div>
      `;
      return;
    }

    // Update page title
    document.title = `${post.title} | Blog de Física II`;

    const tagsHtml = post.tags.map(tag => `<span class="tag">${tag}</span>`).join('');

    container.innerHTML = `
      <div class="post-header">
        <div class="container">
          <div class="post-tags" style="justify-content: center; margin-bottom: 1.5rem;">
            ${tagsHtml}
          </div>
          <h1 class="text-gradient">${post.title}</h1>
          <div class="post-meta" style="justify-content: center; font-size: 1rem;">
            <span>📅 ${new Date(post.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            <span>👤 ${post.author}</span>
          </div>
        </div>
      </div>
      
      <div class="container">
        <div class="post-cover">
          <img src="${post.image}" alt="${post.title}" style="margin: 0 auto; max-height: 400px; object-fit: contain;"
               onerror="this.style.display='none'; this.parentElement.innerHTML='<div style=&quot;display:flex;align-items:center;justify-content:center;height:250px;background:linear-gradient(135deg,var(--accent),var(--accent2,#6366f1));color:#fff;font-size:1.3rem;font-weight:600;padding:2rem;text-align:center;border-radius:var(--radius);&quot;>${post.tags[0] || 'Física II'}</div>';">
        </div>
        
        <div class="post-body">
          ${post.content}
        </div>
      </div>
    `;

    // Render MathJax formulas
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
      window.MathJax.typesetPromise();
    }

  } catch (error) {
    console.error('Error fetching post:', error);
    container.innerHTML = `
      <div style="text-align: center; color: var(--signal); padding: 5rem;">
        <h2>Error de conexión</h2>
        <p>No se pudo cargar el artículo. Por favor, verifica tu conexión e intenta de nuevo.</p>
      </div>
    `;
  }
});
