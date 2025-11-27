// Authentication handler
const auth = {
    // Set token in localStorage
    setToken(token) {
      localStorage.setItem('token', token);
    },
  
    // Get token from localStorage
    getToken() {
      return localStorage.getItem('token');
    },
  
    // Set user in localStorage
    setUser(user) {
      localStorage.setItem('user', JSON.stringify(user));
    },
  
    // Get user from localStorage
    getUser() {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    },
  
    // Check if user is logged in
    isLoggedIn() {
      return !!this.getToken();
    },
  
    // Check if user is admin
    isAdmin() {
      const user = this.getUser();
      return user && user.role === 'admin';
    },
  
    // Logout
    logout() {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = 'index.html';
    },
  
    // Require login (redirect if not logged in)
    requireLogin() {
      if (!this.isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
      }
      return true;
    },
  
    // Require admin (redirect if not admin)
    requireAdmin() {
      if (!this.isLoggedIn() || !this.isAdmin()) {
        window.location.href = 'index.html';
        return false;
      }
      return true;
    },
  
    // Update UI based on auth status
    updateUI() {
      const userMenu = document.getElementById('userMenu');
      if (!userMenu) return;
  
      const loginLink = document.getElementById('loginLink');
      const registerLink = document.getElementById('registerLink');
      const profileLink = document.getElementById('profileLink');
      const ordersLink = document.getElementById('ordersLink');
      const logoutLink = document.getElementById('logoutLink');
  
      if (this.isLoggedIn()) {
        // User is logged in
        if (loginLink) loginLink.style.display = 'none';
        if (registerLink) registerLink.style.display = 'none';
        if (profileLink) profileLink.style.display = 'inline';
        if (ordersLink) ordersLink.style.display = 'inline';
        if (logoutLink) {
          logoutLink.style.display = 'inline';
          logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
          });
        }
  
        // Show admin link if admin
        if (this.isAdmin()) {
          const adminLink = document.createElement('a');
          adminLink.href = 'admin/dashboard.html';
          adminLink.textContent = 'Admin';
          userMenu.appendChild(adminLink);
        }
      } else {
        // User is not logged in
        if (loginLink) loginLink.style.display = 'inline';
        if (registerLink) registerLink.style.display = 'inline';
        if (profileLink) profileLink.style.display = 'none';
        if (ordersLink) ordersLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'none';
      }
  
      // Update cart count
     this.updateCartCount();
    },
  
    // Update cart count badge
    async updateCartCount() {
      if (this._updating) return;
      this._updating = true;
    
      const badge = document.getElementById('cartCount');
    
      if (!this.isLoggedIn()) {
        if (badge) badge.textContent = '0';
        this._updating = false;
        return;
      }
    
      try {
        const data = await api.get('/cart');
        if (badge) {
          badge.textContent = data.summary.itemCount; //use backend count
        }
      } catch (error) {
        console.error('Error updating cart count:', error);
      } finally {
        this._updating = false;
      }
    }
    
  };