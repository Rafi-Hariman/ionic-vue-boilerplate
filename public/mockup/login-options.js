const google = () => '<button class="google-cta" type="button" data-action="google">Google</button>';
const switchLink = (signup, design) => {
  const href = signup
    ? `login-option-${design === 'one' ? '1' : design === 'two' ? '2' : '3'}.html`
    : `login-signup.html?design=${design}`;
  return `<p class="login-switch">${signup ? 'Already have an account?' : 'Don’t have an account?'} <a href="${href}">${signup ? 'Sign In here' : 'Sign Up here'}</a></p>`;
};
function copy(signup) {
  return signup
    ? {
        kicker: 'Your learning space',
        title: 'Create Account',
        description: 'Create your account with Google to begin your learning journey.',
      }
    : {
        kicker: 'Your learning space',
        title: 'Log in',
        description: 'Continue with your Google account to access your learning journey.',
      };
}
function render(design, signup = false) {
  const c = copy(signup);
  const heading = `<p class="login-kicker">${c.kicker}</p><h1 class="login-heading">${c.title}</h1><p class="login-description">${c.description}</p>`;
  if (design === 'two') {
    const accountHeading = heading
      .replace('<h1 class="login-heading">', '<h2 class="login-heading">')
      .replace('</h1>', '</h2>');
    return `<main class="login-stage"><div class="login-layout"><section class="login-story" aria-label="Welcome"><div class="story-rule"></div><p class="login-kicker story-kicker">${signup ? 'A fresh beginning' : 'A considered start'}</p><h1 class="login-heading">${signup ? 'Make space to learn.' : 'A calmer way to learn.'}</h1><p class="login-description">${signup ? 'Start a learning journey that is ready when you are.' : 'Your learning journey is ready when you are. Sign in once and return to your progress whenever you need it.'}</p></section><section class="login-panel" aria-label="Account access">${accountHeading}${google()}${switchLink(signup, design)}</section></div></main>`;
  }
  if (design === 'three') {
    return `<main class="login-stage"><section class="login-shell"><div class="login-panel"><div class="login-inner" aria-label="Account access">${heading}${google()}${switchLink(signup, design)}</div></div></section></main>`;
  }
  return `<main class="login-stage design-one"><section class="login-shell"><section class="login-panel" aria-label="Account access">${heading}${google()}${switchLink(signup, design)}</section></section></main>`;
}
const params = new URLSearchParams(window.location.search);
const design = params.get('design');
const page = ['one', 'two', 'three'].includes(design) ? design : document.body.dataset.design || 'one';
const signup = document.body.dataset.signup === 'true';
document.documentElement.lang = 'en';
document.title = signup ? 'Create Account' : 'Log in';
document.body.classList.add(`design-${page}`);
document.getElementById('app').innerHTML = render(page, signup);
