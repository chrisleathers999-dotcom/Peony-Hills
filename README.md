# Peony Hills, Waimate

[View the live website](https://peonyhillsnz.art/) · [Edit the homepage](https://github.com/chrisleathers999-dotcom/Peony-Hills/edit/main/website/index.html) · [Publish to Namecheap](https://github.com/chrisleathers999-dotcom/Peony-Hills/actions/workflows/publish.yml)

## Update the page from Android

1. Sign in to GitHub in Chrome and open **Edit the homepage** above. If you cannot see the controls, choose **Desktop site** in Chrome's menu.
2. Find the sentence you want to change. Edit only the words between the tags. For example, the main welcome sentence is inside `<p class="summary">` and `</p>`.
3. Tap **Commit changes**, describe your edit, then commit it to **main**. This saves the change on GitHub.
4. Open **Publish to Namecheap** above. Select **Run workflow**, leave **main** selected, and tap **Run workflow** to publish the saved version. This publishes all changes on main.
5. Wait for a green tick. Open **View the live website** and refresh the page.

The [slideshow and text message wording](https://github.com/chrisleathers999-dotcom/Peony-Hills/edit/main/website/site.js) are in a separate file. A phone number change needs to be reflected in both files.

## Publishing setup

The repository owner sets up a dedicated FTP account rooted at the site's public directory, then adds `FTP_HOST`, `FTP_USER` and `FTP_PASSWORD` as encrypted GitHub Actions repository secrets. Use the hosting server's hostname without a protocol or port, the full FTP username and its separate password. Keep these values out of files and commits.

The publishing task sends only the listed website files over encrypted FTP. To add a new asset, reference it in the site and include it in the publication list and Git exclusions as appropriate. Older versions are available in the repository history.
