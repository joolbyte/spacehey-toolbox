import { profileTargets, includeFieldTargets } from './targets.js'
import { interests } from './fields.js'
import styles from './profile.css?inline'

// Static sample data only. Keep SpaceHey's class names and nesting for layout selectors.
const actions = [
  [['add', 'Add to Friends'], ['award_star_add', 'Add to Favorites']],
  [['comment', 'Send Message'], ['arrow_right', 'Forward to Friend']],
  [['email', 'Instant Message'], ['exclamation', 'Block User']],
  [['group_add', 'Add to Group'], ['flag_red', 'Report User']],
]

function links(labels) {
  return `<ul class="links">${labels.map(label => `<li><a>${label}</a></li>`).join(' ')}</ul>`
}

function heading(title, more = '') {
  return `<div class="heading"><h4>${title}</h4>${more}</div>`
}

const navigation = `
<nav>
  <div class="top">
    <div class="left"><a><span class="logo">spacehey<small>a space for friends</small></span></a></div>
    <div class="center">
      <form><label for="q">Search Users:</label>
        <div class="search-wrapper"><input id="q" disabled></div>
        <button disabled>Search</button>
      </form>
    </div>
    <div class="right"><a>Help</a> | <a>LogIn</a> | <a>SignUp</a></div>
  </div>
  ${links('Home Browse Search Messages Blog Bulletins Forum Groups Layouts Favs Invite App Shop About'.split(' '))}
</nav>`

const avatar = '<img class="pfp-fallback" src="/assets/profile/avatar.svg" alt="">'
const left = `
<div class="col w-40 left">
  <span><h1>user</h1></span>
  <div class="general-about">
    <div class="profile-pic"><img class="pfp-fallback" alt=""></div>
    <div class="details"><p>Last active:<br><time class="ago">6 years ago</time></p></div>
  </div>
  <div class="mood">
    <p><b>Mood:</b></p>
    <p><b>View my: <a>Blog</a> | <a>Forum Topics</a></b></p>
  </div>
  <div class="contact">
    ${heading('Contacting user')}
    <div class="inner">
      ${actions.map(row => `<div class="f-row">${row.map(([icon, label]) =>
        `<div class="f-col"><a><img class="icon" src="/assets/profile/${icon}.png" alt=""> ${label}</a></div>`
      ).join('')}</div>`).join('')}
    </div>
  </div>
  <div class="url-info"><p><b>SpaceHey URL:</b></p><p>https://spacehey.com/profile?id=0000</p></div>
  <div class="table-section">
    ${heading("user's Interests")}
    <div class="inner"><table class="details-table"><tbody>
      ${Object.entries(interests).map(([key, label]) => `<tr><td><p>${label}</p></td><td><p data-field="${key}"></p></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`

const right = `
<div class="col right">
  <div class="blog-preview">
    <h4>user's Latest Blog Entries [<a>View Blog</a>]</h4>
    <p><i>There are no Blog Entries yet.</i></p>
  </div>
  <div class="blurbs">
    ${heading("user's Blurbs")}
    <div class="inner">
      <div class="section"><h4>About me:</h4><p data-field="about"></p></div>
      <div class="section"><h4>Who I'd like to meet:</h4><p data-field="meet"></p></div>
    </div>
  </div>
  <div class="friends">
    ${heading("user's Friend Space", '<a class="more">[view all]</a>')}
    <div class="inner">
      <p><b>user has <span class="count">2</span> friends.</b></p>
      <div class="friends-grid">
        ${['sam', 'casey'].map(name => `<div class="person"><a><p>${name}</p></a><a>${avatar}</a></div>`).join(' ')}
      </div>
    </div>
  </div>
  <div class="friends" id="comments">
    ${heading("user's Friends Comments")}
    <div class="inner">
      <p><b>Displaying <span class="count">0</span> of <span class="count">0</span> comments ( <a>View all</a> | <a>Add Comment</a> )</b></p>
      <table class="comments-table"><tbody></tbody></table>
    </div>
  </div>
</div>`

const footer = `
<footer>
  <p>brought to you by <a>tibush labs</a></p>
  <p><i>Disclaimer: This is a fan-based project and is not affiliated with MySpace® in any way.</i></p>
  ${links(['About', 'News', 'Rules', 'App', 'Brand', 'Credits', 'RSS', 'Terms', 'Privacy', 'Imprint', 'Contact', 'Report Abuse', 'Status', 'SpaceHey Shop'])}
  <p class="copyright"><a>©2020-2026 SpaceHey.com All Rights Reserved.</a></p>
</footer>`

// Measure only the default page. Imported viewport units must not resize their own frame.
const observer = new ResizeObserver(entries => {
  for (const { target } of entries) {
    const frame = target.ownerDocument.defaultView?.frameElement
    if (frame && target.offsetHeight) frame.style.height = target.offsetHeight + 'px'
  }
})

export function mountPreview(frame, layout, connect) {
  observer.disconnect()
  frame.style.height = layout ? '80svh' : ''
  frame.onload = () => {
    const doc = frame.contentDocument
    const targets = profileTargets(doc)
    if (!layout) observer.observe(doc.body)
    if (layout?.picture) doc.querySelector('.profile-pic img').src = layout.picture
    // Insert sanitized nodes directly, without reparsing user strings in the page shell.
    for (const [key, fragment] of layout?.fragments ?? []) {
      doc.querySelector(`[data-field="${key}"]`).replaceChildren(doc.importNode(fragment, true))
    }
    connect(doc, includeFieldTargets(targets))
  }
  const remote = layout?.remote ? 'https:' : ''
  frame.srcdoc = `<!doctype html><html lang="en"><head>
    <meta charset="utf-8">
    <meta name="referrer" content="no-referrer">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self' blob: data: ${remote}; font-src data: ${remote}; base-uri 'none'; form-action 'none'">
    <title>sample profile</title><style>${styles}</style>
  </head><body><div class="container">${navigation}
    <main><div class="row profile">${left}${right}</div><div id="code"></div></main>
    ${footer}</div></body></html>`
}
