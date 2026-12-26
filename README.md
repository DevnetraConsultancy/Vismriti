<div align="center">

<img src="icons/icon128.png" width="88" height="88" alt="Vismriti logo">

# Vismriti

**Make Chrome forget a website: just its cache, or every trace of it.**

<sub>विस्मृति · *“forgetting”*</sub>

<br>

<a href="https://github.com/DevnetraConsultancy/Vismriti/releases/latest"><img src="docs/button.svg" alt="Download Vismriti" height="48"></a>

[![Release](https://img.shields.io/github/v/release/DevnetraConsultancy/Vismriti?style=flat-square&color=000&labelColor=555&label=release)](https://github.com/DevnetraConsultancy/Vismriti/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-000?style=flat-square)](LICENSE.txt)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-000?style=flat-square&logo=googlechrome&logoColor=white)](manifest.json)
[![Chrome 111+](https://img.shields.io/badge/Chrome-111%2B-000?style=flat-square)](#-install)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-000?style=flat-square)](#-for-developers)
[![No tracking](https://img.shields.io/badge/tracking-none-000?style=flat-square)](#-privacy)
[![Stars](https://img.shields.io/github/stars/DevnetraConsultancy/Vismriti?style=flat-square&color=000)](https://github.com/DevnetraConsultancy/Vismriti/stargazers)

[**Download**](https://github.com/DevnetraConsultancy/Vismriti/releases/latest) &nbsp;·&nbsp;
[Three Buttons](#-three-buttons) &nbsp;·&nbsp;
[Gallery](#-gallery) &nbsp;·&nbsp;
[Install](#-install) &nbsp;·&nbsp;
[Privacy](#-privacy) &nbsp;·&nbsp;
[FAQ](#-faq) &nbsp;·&nbsp;
[Changelog](CHANGELOG.md)

<br>

<img src="docs/showcase/hero.jpg" alt="The Vismriti menu open over a shop that remembers its visitor" width="100%">

</div>

<br>

<table>
<tr>
<td width="33%" valign="top">

### <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/crosshair.svg"><img src="docs/icons/light/crosshair.svg" width="20" height="20" align="absmiddle" alt=""></picture> One Site Only
It cleans the site in your open tab. Every other site stays signed in.

</td>
<td width="33%" valign="top">

### <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/zap.svg"><img src="docs/icons/light/zap.svg" width="20" height="20" align="absmiddle" alt=""></picture> Two Clicks
Open the menu, press a button. The page comes back fresh.

</td>
<td width="33%" valign="top">

### <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/shield-check.svg"><img src="docs/icons/light/shield-check.svg" width="20" height="20" align="absmiddle" alt=""></picture> Private
No account, no tracking. All the work happens on your computer.

</td>
</tr>
</table>

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/mouse-pointer-click.svg"><img src="docs/icons/light/mouse-pointer-click.svg" width="20" height="20" align="absmiddle" alt=""></picture> Three Buttons

| | Button | What it deletes | Signed out? |
| --- | --- | --- | --- |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/rotate-cw.svg"><img src="docs/icons/light/rotate-cw.svg" width="20" height="20" align="absmiddle" alt=""></picture> | **This Page** | The cache of this address, then reloads | No |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/globe.svg"><img src="docs/icons/light/globe.svg" width="20" height="20" align="absmiddle" alt=""></picture> | **Whole Site** | The cache of the site and its sub-sites, then reloads | No |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/trash-2.svg"><img src="docs/icons/light/trash-2.svg" width="20" height="20" align="absmiddle" alt=""></picture> | **I Never Visited This Site** | Cookies, site data, cache, history and download-list entries. Its open tabs then reload as a first visit | Yes |

> **Example:** a site shows an old version of a page. Press **Whole Site** and it loads the new one, and you stay signed in.

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/columns-2.svg"><img src="docs/icons/light/columns-2.svg" width="20" height="20" align="absmiddle" alt=""></picture> Before and After

<img src="docs/showcase/clean.jpg" alt="A demo shop before: Welcome back, Asha, cart 3. After: Welcome to Northwind, cart 0, Sign in" width="100%">

<p align="center"><sub>The same page of a demo shop, before and after <b>I Never Visited This Site</b></sub></p>

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/images.svg"><img src="docs/icons/light/images.svg" width="20" height="20" align="absmiddle" alt=""></picture> Gallery

<table>
<tr>
<td width="50%"><img src="docs/showcase/popup.jpg" alt="The menu with three buttons"><p align="center"><sub><b>Menu</b> · the site, and three buttons</sub></p></td>
<td width="50%"><img src="docs/showcase/cache.jpg" alt="The menu after clearing a cache"><p align="center"><sub><b>Cache Cleared</b> · you stay signed in</sub></p></td>
</tr>
<tr>
<td width="50%"><img src="docs/showcase/confirm.jpg" alt="A question before erasing, with Cancel and Erase"><p align="center"><sub><b>Asks first</b> · erasing cannot be undone</sub></p></td>
<td width="50%"><img src="docs/showcase/done.jpg" alt="The result: 3 cookies and 3 history items erased"><p align="center"><sub><b>Tells you</b> · what was erased</sub></p></td>
</tr>
</table>

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/eraser.svg"><img src="docs/icons/light/eraser.svg" width="20" height="20" align="absmiddle" alt=""></picture> What It Erases

| | Trace | |
| --- | --- | --- |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/cookie.svg"><img src="docs/icons/light/cookie.svg" width="20" height="20" align="absmiddle" alt=""></picture> | **Cookies** | Of the site, its sub-sites, and those other services stored inside it |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/database.svg"><img src="docs/icons/light/database.svg" width="20" height="20" align="absmiddle" alt=""></picture> | **Site data** | Local and session storage, databases, offline files |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/layers.svg"><img src="docs/icons/light/layers.svg" width="20" height="20" align="absmiddle" alt=""></picture> | **Cache** | Saved pictures, scripts and pages |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/history.svg"><img src="docs/icons/light/history.svg" width="20" height="20" align="absmiddle" alt=""></picture> | **History** | Every visit to the site |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/download.svg"><img src="docs/icons/light/download.svg" width="20" height="20" align="absmiddle" alt=""></picture> | **Download list** | The entries only. Your files stay |

### <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/lock.svg"><img src="docs/icons/light/lock.svg" width="20" height="20" align="absmiddle" alt=""></picture> What Stays

- What the website keeps on its own servers, and your internet provider's records.
- Saved passwords, and copies on your other devices through Chrome Sync.
- Cookies of separate services the site used, such as a Google login, so you are not signed out everywhere.
- The page you reopen is a new visit, so it appears once in history. The tab's Back button also remembers until you close the tab.

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/download.svg"><img src="docs/icons/light/download.svg" width="20" height="20" align="absmiddle" alt=""></picture> Install

1. Download **`Vismriti-v1.2.1.zip`** from the [latest release](https://github.com/DevnetraConsultancy/Vismriti/releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the unzipped `Vismriti` folder, the one with `manifest.json` in it.
4. Pin **Vi** to the toolbar, open any website and click it.

> [!TIP]
> Keep the folder where it is after loading: Chrome runs the extension from it. Vismriti does not run in Incognito, which forgets by itself.

### <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/badge-check.svg"><img src="docs/icons/light/badge-check.svg" width="20" height="20" align="absmiddle" alt=""></picture> Verify Your Download

| File | SHA-256 |
| --- | --- |
| `Vismriti-v1.2.1.zip` | `68bc27e25a6b44b0dbcc6827a777cabcfe80f1086002d1281cefd4709c351d1b` |

```powershell
Get-FileHash .\Vismriti-v1.2.1.zip
```

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/shield-check.svg"><img src="docs/icons/light/shield-check.svg" width="20" height="20" align="absmiddle" alt=""></picture> Privacy

Vismriti sends nothing anywhere, and does nothing until you press a button. It needs wide permissions, because it has to find and delete the traces of whichever site you choose:

| Permission | Why |
| --- | --- |
| `browsingData`, `cookies` | Delete the site's cache, cookies and data |
| `history`, `downloads` | Delete its history and download-list entries |
| `tabs`, `scripting`, all sites | Know which site is open, clear its session data and reload its tabs |
| `storage` | Keep the last result in memory, so the menu can show it |

Full details in the [privacy policy](privacy-policy.html).

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/circle-question-mark.svg"><img src="docs/icons/light/circle-question-mark.svg" width="20" height="20" align="absmiddle" alt=""></picture> FAQ

<details>
<summary><b>Will I be signed out?</b></summary>
<br>Only by <b>I Never Visited This Site</b>, and only from that site. The two cache buttons keep you signed in.
</details>

<details>
<summary><b>Can I undo it?</b></summary>
<br>No. That is why it asks before erasing.
</details>

<details>
<summary><b>What is the difference between This Page and Whole Site?</b></summary>
<br>On <code>mail.example.com</code>, <b>This Page</b> clears only that address, because Chrome cannot clear a single page. <b>Whole Site</b> clears <code>example.com</code> and the sub-sites it finds in your cookies, history and open tabs.
</details>

<details>
<summary><b>I cleared the cache, but another tab still shows the old version. Why?</b></summary>
<br>A tab that is already open keeps its own copy in memory. Reload that tab.
</details>

<details>
<summary><b>Why does it say “Not supported on this page”?</b></summary>
<br>It works on websites only, not on Chrome's own pages or on files from your computer.
</details>

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/code.svg"><img src="docs/icons/light/code.svg" width="20" height="20" align="absmiddle" alt=""></picture> For Developers

No build step and no dependencies: plain HTML, CSS and JavaScript.

```
manifest.json     Manifest V3
background.js     Does the cleaning
domain.js         Works out which addresses belong to a site
suffixes.js       Endings shared by different owners, such as co.uk
popup.*           Toolbar menu
tests/run.cjs     End-to-end tests in Chrome (needs Playwright)
tools/            Icons, endings and packaging
```

```sh
npm test            # end-to-end tests, with an empty Chrome profile
npm run package     # folder and zip in dist/
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow, and [SECURITY.md](SECURITY.md) to report a vulnerability.

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/building-2.svg"><img src="docs/icons/light/building-2.svg" width="20" height="20" align="absmiddle" alt=""></picture> About

<table>
  <tr>
    <td width="270" align="center" valign="middle">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/brand/devnetra-main-white.svg">
        <img src="docs/brand/devnetra-main-black.svg" alt="Devnetra Consultancy" width="240">
      </picture>
    </td>
    <td valign="middle">
      <strong>Devnetra Consultancy</strong> designs and builds thoughtful, privacy-first software.<br>
      Vismriti answers a simple question: why should a website remember you when you do not want it to?
    </td>
  </tr>
</table>

### <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/dark/layout-grid.svg"><img src="docs/icons/light/layout-grid.svg" width="20" height="20" align="absmiddle" alt=""></picture> More from Devnetra

<table>
<tr><th colspan="3" align="left"><br>Web Apps</th></tr>
<tr>
<td width="64" align="center"><a href="https://devnetra.in/sentinel"><img src="docs/logos/sentinel.png" width="36" height="36" alt="Sentinel logo"></a></td>
<td width="190"><a href="https://devnetra.in/sentinel"><b>Sentinel</b></a></td>
<td width="584">Geography, polity, maths, reasoning and static GK in one app</td>
</tr>
<tr>
<td width="64" align="center"><a href="https://devnetra.in/products/neeline"><img src="docs/logos/neeline.png" width="36" height="36" alt="NeeLine logo"></a></td>
<td width="190"><a href="https://devnetra.in/products/neeline"><b>NeeLine</b></a></td>
<td width="584">All of history on one number line</td>
</tr>
<tr>
<td width="64" align="center"><a href="https://devnetra.in/products/godwatch"><img src="docs/logos/godwatch.png" width="36" height="36" alt="GodWatch logo"></a></td>
<td width="190"><a href="https://devnetra.in/products/godwatch"><b>GodWatch</b></a></td>
<td width="584">A daily habit tracker with streaks and analytics</td>
</tr>
<tr>
<td width="64" align="center"><a href="https://devnetra.in/products/familyvista"><img src="docs/logos/familyvista.png" width="36" height="36" alt="FamilyVista logo"></a></td>
<td width="190"><a href="https://devnetra.in/products/familyvista"><b>FamilyVista</b></a></td>
<td width="584">Private family photo albums, shared by email</td>
</tr>
<tr>
<td width="64" align="center"><a href="https://devnetra.in/products/gammagym"><img src="docs/logos/gammagym.png" width="36" height="36" alt="GammaGym logo"></a></td>
<td width="190"><a href="https://devnetra.in/products/gammagym"><b>GammaGym</b></a></td>
<td width="584">A gym plan on your phone, set by set</td>
</tr>
<tr><th colspan="3" align="left"><br>Windows Software</th></tr>
<tr>
<td width="64" align="center"><a href="https://github.com/DevnetraConsultancy/NDM-Nee-Download-Manager"><img src="docs/logos/ndm.png" width="36" height="36" alt="NDM logo"></a></td>
<td width="190"><a href="https://github.com/DevnetraConsultancy/NDM-Nee-Download-Manager"><b>NDM</b></a></td>
<td width="584">A download manager with parallel connections, video and torrents</td>
</tr>
<tr><th colspan="3" align="left"><br>Chrome Extensions</th></tr>
<tr>
<td width="64" align="center"><a href="https://github.com/DevnetraConsultancy/Sutra-Fast-Bookmark-Manager"><img src="docs/logos/sutra.png" width="36" height="36" alt="Sutra logo"></a></td>
<td width="190"><a href="https://github.com/DevnetraConsultancy/Sutra-Fast-Bookmark-Manager"><b>Sutra</b></a></td>
<td width="584">A fast, private new tab with your bookmarks in groups</td>
</tr>
<tr>
<td width="64" align="center"><a href="https://github.com/DevnetraConsultancy/Smriti-Auto-Fast-Browser-Form-Filler"><img src="docs/logos/smriti.png" width="36" height="36" alt="Smriti logo"></a></td>
<td width="190"><a href="https://github.com/DevnetraConsultancy/Smriti-Auto-Fast-Browser-Form-Filler"><b>Smriti</b></a></td>
<td width="584">A private form filler: one click fills the whole form</td>
</tr>
<tr>
<td width="64" align="center"><a href="https://github.com/DevnetraConsultancy/Kshan"><img src="docs/logos/kshan.png" width="36" height="36" alt="Kshan logo"></a></td>
<td width="190"><a href="https://github.com/DevnetraConsultancy/Kshan"><b>Kshan</b></a></td>
<td width="584">Screenshots of any area or a whole page, in one click</td>
</tr>
</table>

See them all at [devnetra.in/products](https://devnetra.in/products).

<div align="center">

<br>

If Vismriti helps you, star the repository and tell a friend who still clears everything to fix one site.

<a href="https://devnetra.in/connect?product=Vismriti"><img src="docs/connect.svg" alt="Connect with Us" height="52"></a>

<br><br>

<sub>Released under the <a href="LICENSE.txt">MIT License</a> · © 2026 Devnetra Consultancy · Icons by <a href="https://lucide.dev">Lucide</a>, under the <a href="docs/icons/LICENSE.txt">ISC License</a> · Site endings from the <a href="https://publicsuffix.org">Public Suffix List</a>, under the <a href="https://mozilla.org/MPL/2.0/">MPL 2.0</a></sub>

</div>
