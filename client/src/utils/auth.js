import decode from 'jwt-decode';

class AuthService {
  getProfile() {
    return decode(this.getToken());
  }

  loggedIn() {
    const token = this.getToken();
    // If there is a token and it's not expired, return `true`
    return token && !this.isTokenExpired(token) ? true : false;
  }

  isDemo() {
    return this.loggedIn() && Boolean(this.getProfile().data.readOnly);
  }

  isTokenExpired(token) {
    // Decode the token to get its expiration time that was set by the server
    let decoded;
    try {
      decoded = decode(token);
    } catch {
      localStorage.removeItem('id_token');
      return true;
    }
    // If the expiration time is less than the current time (in seconds), the token is expired and we return `true`
    if (decoded.exp < Date.now() / 1000) {
      localStorage.removeItem('id_token');
      return true;
    }
    // If token hasn't passed its expiration time, return `false`
    return false;
  }

  getToken() {
    return localStorage.getItem('id_token');
  }

  login(idToken, destination = '/') {
    localStorage.setItem('id_token', idToken);
    window.location.assign(destination);
  }

  // Leaves the demo for a real account.
  leaveDemo() {
    localStorage.removeItem('id_token');
    window.location.assign('/signup');
  }

  logout() {
    localStorage.removeItem('id_token');
    window.location.reload();
  }
}

const auth = new AuthService();

export default auth;
